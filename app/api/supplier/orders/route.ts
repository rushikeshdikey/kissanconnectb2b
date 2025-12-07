import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

/**
 * GET /api/supplier/orders
 * Get all orders for the logged-in supplier
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get supplier profile
    const supplier = await prisma.supplier.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });

    if (!supplier) {
      return NextResponse.json(
        { error: "Supplier profile not found" },
        { status: 404 }
      );
    }

    // Get all orders for this supplier
    const rawOrders = await prisma.order.findMany({
      where: { supplierId: supplier.id },
      include: {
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
      },
      orderBy: { createdAt: "desc" },
    });

    // Transform data for frontend
    const orders = rawOrders.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      totalAmount: order.total,
      deliveryAddress: order.deliveryAddress,
      contactPhone: typeof order.deliveryAddress === 'object' && order.deliveryAddress !== null
        ? (order.deliveryAddress as any).phone || 'N/A'
        : 'N/A',
      paymentMethod: order.paymentMethod,
      createdAt: order.createdAt.toISOString(),
      items: order.OrderItem.map((item) => ({
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        pricePerUnit: item.pricePerUnit,
        totalPrice: item.total,
        product: item.Product,
      })),
      vendor: {
        businessName: order.Vendor.businessName,
        user: order.Vendor.User,
      },
    }));

    return NextResponse.json({ orders });
  } catch (error: any) {
    console.error("Get supplier orders error:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
