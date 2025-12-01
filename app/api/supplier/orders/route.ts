import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get supplier profile
    const supplier = await prisma.supplier.findUnique({
      where: { userId: session.user.id },
    });

    if (!supplier) {
      return NextResponse.json({ error: "Supplier profile not found" }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const limit = parseInt(searchParams.get("limit") || "20");

    // Build where clause - orders have supplierId field
    const where: any = {
      supplierId: supplier.id,
    };

    if (status) {
      where.status = status;
    }

    // Get orders for this supplier
    const orders = await prisma.order.findMany({
      where,
      include: {
        OrderItem: {
          include: {
            Product: {
              select: {
                id: true,
                name: true,
                nameHindi: true,
                image: true,
                unit: true,
                slug: true,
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
      take: limit,
    });

    // Format orders with calculated totalAmount and proper address/phone
    const formattedOrders = orders.map((order) => {
      // Calculate total amount from items
      const totalAmount = order.OrderItem.reduce(
        (sum, item) => sum + item.total,
        0
      );

      // Format delivery address (it's stored as JSON)
      const deliveryAddress =
        typeof order.deliveryAddress === "string"
          ? order.deliveryAddress
          : JSON.stringify(order.deliveryAddress);

      // Get contact phone from vendor user
      const contactPhone = order.Vendor.User.phone || "";

      return {
        ...order,
        totalAmount,
        deliveryAddress,
        contactPhone,
        vendor: {
          ...order.Vendor,
          user: order.Vendor.User, // Map User to lowercase user for frontend
        },
        items: order.OrderItem.map((item) => ({
          ...item,
          totalPrice: item.total, // Map 'total' to 'totalPrice' for frontend
          product: item.Product, // Map Product to lowercase product for frontend
        })),
      };
    });

    return NextResponse.json({ orders: formattedOrders });
  } catch (error) {
    console.error("Get supplier orders error:", error);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}
