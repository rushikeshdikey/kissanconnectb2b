import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const limit = parseInt(searchParams.get("limit") || "50");

    const where: any = {};

    if (status) {
      where.status = status;
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        OrderItem: true,
        Vendor: {
          include: {
            User: {
              select: {
                email: true,
                phone: true,
              },
            },
          },
        },
        Supplier: {
          include: {
            User: {
              select: {
                email: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    // Format orders with calculated totalAmount
    const formattedOrders = orders.map((order) => {
      const totalAmount = order.OrderItem.reduce((sum, item) => sum + item.total, 0);
      const itemsCount = order.OrderItem.length;

      return {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        totalAmount,
        createdAt: order.createdAt,
        vendor: {
          businessName: order.Vendor.businessName,
          user: {
            email: order.Vendor.User.email,
            phone: order.Vendor.User.phone,
          },
        },
        supplier: {
          businessName: order.Supplier.businessName,
          user: {
            email: order.Supplier.User.email,
          },
        },
        itemsCount,
      };
    });

    return NextResponse.json({ orders: formattedOrders });
  } catch (error) {
    console.error("Get admin orders error:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
