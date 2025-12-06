import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supplier = await prisma.supplier.findUnique({
      where: { userId: session.user.id },
    });

    if (!supplier) {
      return NextResponse.json(
        { error: "Supplier profile not found" },
        { status: 404 }
      );
    }

    const order = await prisma.order.findFirst({
      where: {
        id: params.id,
        supplierId: supplier.id, // Verify order belongs to this supplier
      },
      include: {
        Vendor: {
          include: {
            User: {
              select: {
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        },
        OrderItem: {
          include: {
            Product: {
              select: {
                id: true,
                name: true,
                nameHindi: true,
                unit: true,
                image: true,
              },
            },
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Order not found or access denied" },
        { status: 404 }
      );
    }

    // Format order with calculated totalAmount and proper data
    const totalAmount = order.OrderItem.reduce((sum, item) => sum + item.total, 0);
    const deliveryAddress =
      typeof order.deliveryAddress === "string"
        ? order.deliveryAddress
        : JSON.stringify(order.deliveryAddress);
    const contactPhone = order.Vendor.User.phone || "";

    const formattedOrder = {
      ...order,
      totalAmount,
      deliveryAddress,
      contactPhone,
      supplier: {
        businessName: supplier.businessName,
        address: supplier.address,
        gstNumber: supplier.gstNumber,
        fssaiNumber: supplier.fssaiNumber,
      },
      vendor: {
        businessName: order.Vendor.businessName,
        address: order.Vendor.address,
        gstNumber: order.Vendor.gstNumber,
        user: order.Vendor.User,
      },
      items: order.OrderItem.map((item) => ({
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        pricePerUnit: item.pricePerUnit,
        totalPrice: item.total,
        product: {
          id: item.Product.id,
          name: item.Product.name,
          nameHindi: item.Product.nameHindi,
          unit: item.Product.unit,
          image: item.Product.image,
        },
      })),
    };

    return NextResponse.json({ order: formattedOrder });
  } catch (error) {
    console.error("Get order error:", error);
    return NextResponse.json(
      { error: "Failed to fetch order" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "SUPPLIER") {
      return NextResponse.json(
        { error: "Access denied. Supplier only." },
        { status: 403 }
      );
    }

    const supplier = await prisma.supplier.findUnique({
      where: { userId: session.user.id },
    });

    if (!supplier) {
      return NextResponse.json(
        { error: "Supplier profile not found" },
        { status: 404 }
      );
    }

    const order = await prisma.order.findFirst({
      where: {
        id: params.id,
        supplierId: supplier.id, // Verify order belongs to this supplier
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Order not found or access denied" },
        { status: 404 }
      );
    }

    const body = await req.json();
    const { status } = body;

    // Validate status transition
    const validStatuses = [
      "PENDING",
      "CONFIRMED",
      "PREPARING",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "CANCELLED",
    ];

    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    // Prevent invalid status transitions
    const currentStatus = order.status;

    // Cannot change status if order is already delivered or cancelled
    if (currentStatus === "DELIVERED" || currentStatus === "CANCELLED") {
      return NextResponse.json(
        {
          error: `Cannot change status of ${currentStatus.toLowerCase()} order`,
        },
        { status: 400 }
      );
    }

    const updatedOrder = await prisma.order.update({
      where: { id: params.id },
      data: { status },
      include: {
        Vendor: {
          include: {
            User: {
              select: {
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        },
        OrderItem: {
          include: {
            Product: {
              select: {
                id: true,
                name: true,
                nameHindi: true,
                unit: true,
                image: true,
              },
            },
          },
        },
      },
    });

    // Format order with calculated totalAmount and proper data
    const totalAmount = updatedOrder.OrderItem.reduce(
      (sum, item) => sum + item.total,
      0
    );
    const deliveryAddress =
      typeof updatedOrder.deliveryAddress === "string"
        ? updatedOrder.deliveryAddress
        : JSON.stringify(updatedOrder.deliveryAddress);
    const contactPhone = updatedOrder.Vendor.User.phone || "";

    const formattedOrder = {
      ...updatedOrder,
      totalAmount,
      deliveryAddress,
      contactPhone,
      supplier: {
        businessName: supplier.businessName,
        address: supplier.address,
        gstNumber: supplier.gstNumber,
        fssaiNumber: supplier.fssaiNumber,
      },
      vendor: {
        businessName: updatedOrder.Vendor.businessName,
        address: updatedOrder.Vendor.address,
        gstNumber: updatedOrder.Vendor.gstNumber,
        user: updatedOrder.Vendor.User,
      },
      items: updatedOrder.OrderItem.map((item) => ({
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        pricePerUnit: item.pricePerUnit,
        totalPrice: item.total,
        product: {
          id: item.Product.id,
          name: item.Product.name,
          nameHindi: item.Product.nameHindi,
          unit: item.Product.unit,
          image: item.Product.image,
        },
      })),
    };

    return NextResponse.json({ order: formattedOrder });
  } catch (error) {
    console.error("Update order status error:", error);
    return NextResponse.json(
      { error: "Failed to update order status" },
      { status: 500 }
    );
  }
}
