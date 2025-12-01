import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { sendNotification, NotificationTemplates } from "@/lib/notification-service";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { items, deliveryAddress, contactPhone, deliveryNotes, paymentMethod } = body;

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "No items in order" }, { status: 400 });
    }

    if (!deliveryAddress || !contactPhone) {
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
      return NextResponse.json({ error: "Vendor profile not found" }, { status: 404 });
    }

    // Get products to find supplierId and unit
    const productIds = items.map((item: any) => item.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, supplierId: true, unit: true },
    });

    // Group items by supplier
    const itemsBySupplier = items.reduce((acc: any, item: any) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return acc;

      if (!acc[product.supplierId]) {
        acc[product.supplierId] = [];
      }
      acc[product.supplierId].push({ ...item, unit: product.unit });
      return acc;
    }, {});

    // For now, we'll take the first supplier (in future, we can create multiple orders)
    const supplierIds = Object.keys(itemsBySupplier);
    if (supplierIds.length === 0) {
      return NextResponse.json({ error: "No valid products found" }, { status: 400 });
    }

    const supplierId = supplierIds[0];
    const orderItems = itemsBySupplier[supplierId];

    // Calculate totals
    const subtotal = orderItems.reduce(
      (sum: number, item: any) => sum + item.pricePerUnit * item.quantity,
      0
    );
    const deliveryFee = 0; // Free delivery as per requirements
    const tax = 0; // No tax for now
    const discount = 0;
    const total = subtotal + deliveryFee + tax - discount;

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

    // Create order with items in a transaction
    const order = await prisma.$transaction(async (tx) => {
      // Create the order
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          vendorId: vendor.id,
          supplierId,
          status: "PENDING",
          subtotal,
          deliveryFee,
          tax,
          discount,
          total,
          deliveryAddress: addressJson,
          deliverySlot,
          deliveryNotes: deliveryNotes || null,
          paymentMethod: paymentMethod || "COD",
          paymentStatus: "PENDING",
          OrderItem: {
            create: orderItems.map((item: any) => ({
              productId: item.productId,
              quantity: item.quantity,
              unit: item.unit,
              pricePerUnit: item.pricePerUnit,
              discount: 0,
              total: item.pricePerUnit * item.quantity,
            })),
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
    });

    // Send notifications to vendor
    const notification = NotificationTemplates.ORDER_PLACED(order.orderNumber, order.total);
    await sendNotification({
      userId: session.user.id,
      ...notification,
      data: { orderId: order.id, orderNumber: order.orderNumber },
      channels: ["database", "whatsapp"], // Send via database and WhatsApp
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("Create order error:", error);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get vendor profile
    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.user.id },
    });

    if (!vendor) {
      return NextResponse.json({ error: "Vendor profile not found" }, { status: 404 });
    }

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
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}
