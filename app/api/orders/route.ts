import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { sendNotification, NotificationTemplates } from "@/lib/notification-service";
import { validateOrderPlacement } from "@/lib/validation";
import {
  calculateIndicativePrices,
  calculateDeliveryFee,
  validateCreditOrder,
} from "@/lib/pricing";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      console.error("Order creation failed: No session");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { items, deliveryAddress, contactPhone, deliveryNotes, paymentMethod } = body;

    console.log("Creating order for user:", session.user.id, "with items:", items.length);

    if (!items || items.length === 0) {
      console.error("Order creation failed: No items");
      return NextResponse.json({ error: "No items in order" }, { status: 400 });
    }

    if (!deliveryAddress || !contactPhone) {
      console.error("Order creation failed: Missing delivery info");
      return NextResponse.json(
        { error: "Delivery address and contact phone are required" },
        { status: 400 }
      );
    }

    // Get vendor profile
    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.user.id },
    });

    if (!vendor) {
      console.error("Vendor profile not found for user:", session.user.id);
      return NextResponse.json({
        error: "Vendor profile not found. Please complete your profile setup first."
      }, { status: 404 });
    }

    console.log("Vendor found:", vendor.id);

    // Get products to find supplierId and unit
    const productIds = items.map((item: any) => item.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, supplierId: true, unit: true },
    });

    console.log("Found products:", products.length, "for", productIds.length, "items");

    // Group items by supplier
    const itemsBySupplier = items.reduce((acc: any, item: any) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) {
        console.warn("Product not found for item:", item.productId);
        return acc;
      }

      if (!acc[product.supplierId]) {
        acc[product.supplierId] = [];
      }
      acc[product.supplierId].push({ ...item, unit: product.unit });
      return acc;
    }, {});

    // For now, we'll take the first supplier (in future, we can create multiple orders)
    const supplierIds = Object.keys(itemsBySupplier);
    if (supplierIds.length === 0) {
      console.error("No valid products found in order");
      return NextResponse.json({ error: "No valid products found" }, { status: 400 });
    }

    console.log("Grouped items by supplier:", supplierIds.length, "suppliers");

    const supplierId = supplierIds[0];
    const orderItems = itemsBySupplier[supplierId];

    // CRITICAL VALIDATION: Validate order placement with comprehensive checks
    const validation = await validateOrderPlacement({
      vendorId: vendor.id,
      supplierId: supplierId,
      items: orderItems.map((item: any) => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
      deliveryAddress,
      contactPhone,
    });

    if (!validation.isValid) {
      console.error("Order validation failed:", validation.errors);
      return NextResponse.json(
        {
          error: "Order validation failed",
          details: validation.errors,
        },
        { status: 400 }
      );
    }

    // Log warnings if any
    if (validation.warnings && validation.warnings.length > 0) {
      console.warn("Order warnings:", validation.warnings);
    }

    // NEW: Calculate indicative pricing with subscription-based delivery fee
    const pricingResult = await calculateIndicativePrices(
      orderItems.map((item: any) => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
      vendor.id
    );

    console.log("Indicative pricing calculated:", {
      subtotal: pricingResult.indicativeSubtotal,
      deliveryFee: pricingResult.deliveryFee,
      total: pricingResult.indicativeTotal,
    });

    // NEW: If payment method is CREDIT, validate credit limits
    if (paymentMethod === "CREDIT") {
      const creditValidation = await validateCreditOrder(
        vendor.id,
        pricingResult.indicativeTotal
      );

      if (!creditValidation.isValid) {
        console.error("Credit validation failed:", creditValidation.reason);
        return NextResponse.json(
          {
            error: "Credit validation failed",
            details: [creditValidation.reason || "Credit not available"],
          },
          { status: 400 }
        );
      }

      console.log("Credit validation passed. Available credit:", creditValidation.availableCredit);
    }

    // Backward compatibility: keep old fields for existing code
    const subtotal = pricingResult.indicativeSubtotal;
    const deliveryFee = pricingResult.deliveryFee;
    const tax = 0; // No tax for now
    const discount = 0;
    const total = pricingResult.indicativeTotal;

    // Generate order number
    const today = new Date();
    const year = today.getFullYear().toString().slice(-2);
    const orderCount = await prisma.order.count();
    const orderNumber = `VGE${year}${String(orderCount + 1).padStart(5, "0")}`;

    // Default delivery slot to next day 6 AM
    const deliverySlot = new Date();
    deliverySlot.setDate(deliverySlot.getDate() + 1);
    deliverySlot.setHours(6, 0, 0, 0);

    // Parse delivery address to JSON if it's a string
    let addressJson;
    try {
      addressJson = typeof deliveryAddress === 'string'
        ? JSON.parse(deliveryAddress)
        : deliveryAddress;
    } catch {
      // If parsing fails, create a simple address object
      addressJson = { full: deliveryAddress };
    }

    // Create order with items in a transaction with extended timeout
    const order = await prisma.$transaction(async (tx) => {
      // Create the order with NEW indicative pricing fields
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          vendorId: vendor.id,
          supplierId,
          status: "PENDING",

          // Backward compatibility fields
          subtotal,
          deliveryFee,
          tax,
          discount,
          total,

          // NEW: Indicative pricing fields
          priceStatus: "PENDING",
          indicativeSubtotal: pricingResult.indicativeSubtotal,
          indicativeTotal: pricingResult.indicativeTotal,
          deliveryFeeApplied: pricingResult.deliveryFee,

          deliveryAddress: addressJson,
          deliverySlot,
          deliveryNotes: deliveryNotes || null,
          paymentMethod: paymentMethod || "CREDIT",
          paymentStatus: "PENDING",
          OrderItem: {
            create: orderItems.map((item: any, index: number) => {
              const pricedItem = pricingResult.items[index];
              return {
                productId: item.productId,
                quantity: item.quantity,
                unit: item.unit,

                // Backward compatibility
                pricePerUnit: pricedItem.indicativePricePerUnit,
                discount: 0,
                total: pricedItem.indicativeSubtotal,

                // NEW: Indicative pricing
                indicativePricePerUnit: pricedItem.indicativePricePerUnit,
                indicativeSubtotal: pricedItem.indicativeSubtotal,
              };
            }),
          },
        },
        include: {
          OrderItem: {
            include: {
              Product: {
                include: {
                  Category: true,
                  Supplier: true,
                },
              },
            },
          },
          Vendor: {
            include: {
              User: {
                select: {
                  name: true,
                  email: true,
                },
              },
            },
          },
          Supplier: {
            include: {
              User: {
                select: {
                  name: true,
                  email: true,
                },
              },
            },
          },
        },
      });

      // Update product stock quantities
      for (const item of orderItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stockQuantity: {
              decrement: item.quantity,
            },
          },
        });
      }

      return newOrder;
    }, {
      maxWait: 10000, // 10 seconds max wait
      timeout: 20000, // 20 seconds timeout
    });

    console.log("Order created successfully:", order.id);

    // Send notifications to vendor
    try {
      const notification = NotificationTemplates.ORDER_PLACED(order.orderNumber, order.total);
      await sendNotification({
        userId: session.user.id,
        ...notification,
        data: { orderId: order.id, orderNumber: order.orderNumber },
        channels: ["database", "whatsapp"], // Send via database and WhatsApp
      });
    } catch (notifError) {
      console.error("Notification failed (non-critical):", notifError);
    }

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("Create order error:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to create order";
    return NextResponse.json(
      { error: errorMessage, details: process.env.NODE_ENV === "development" ? String(error) : undefined },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      console.error("Fetch orders failed: No session");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get vendor profile
    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.user.id },
    });

    if (!vendor) {
      console.error("Vendor profile not found for user:", session.user.id);
      return NextResponse.json({
        error: "Vendor profile not found. Please complete your profile setup first."
      }, { status: 404 });
    }

    console.log("Fetching orders for vendor:", vendor.id);

    // Get all orders for this vendor
    const rawOrders = await prisma.order.findMany({
      where: { vendorId: vendor.id },
      include: {
        OrderItem: {
          include: {
            Product: {
              include: {
                Category: true,
                Supplier: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    console.log("Found orders:", rawOrders.length);

    // Map capitalized relations to lowercase for frontend
    const orders = rawOrders.map(order => ({
      ...order,
      items: order.OrderItem.map(item => ({
        ...item,
        product: {
          ...item.Product,
          category: item.Product.Category,
          supplier: item.Product.Supplier,
        },
      })),
    }));

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Get orders error:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to fetch orders";
    return NextResponse.json({
      error: errorMessage,
      details: process.env.NODE_ENV === "development" ? String(error) : undefined
    }, { status: 500 });
  }
}
