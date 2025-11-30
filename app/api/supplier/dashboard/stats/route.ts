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

    // Get current month date range
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

    // Get all products for this supplier
    const products = await prisma.product.findMany({
      where: { supplierId: supplier.id },
    });

    // Get all orders for this supplier (orders have supplierId field)
    const allOrders = await prisma.order.findMany({
      where: {
        supplierId: supplier.id,
      },
      include: {
        OrderItem: true,
      },
    });

    // Calculate total revenue (sum of all order items)
    const totalRevenue = allOrders.reduce((sum, order) => {
      const orderTotal = order.OrderItem.reduce((itemSum, item) => itemSum + item.total, 0);
      return sum + orderTotal;
    }, 0);

    // Get current month orders
    const currentMonthOrders = allOrders.filter(
      (order) => new Date(order.createdAt) >= startOfMonth
    );

    // Get last month orders
    const lastMonthOrders = allOrders.filter(
      (order) =>
        new Date(order.createdAt) >= startOfLastMonth &&
        new Date(order.createdAt) <= endOfLastMonth
    );

    // Calculate last month revenue
    const lastMonthRevenue = lastMonthOrders.reduce((sum, order) => {
      const orderTotal = order.OrderItem.reduce((itemSum, item) => itemSum + item.total, 0);
      return sum + orderTotal;
    }, 0);

    // Calculate current month revenue
    const currentMonthRevenue = currentMonthOrders.reduce((sum, order) => {
      const orderTotal = order.OrderItem.reduce((itemSum, item) => itemSum + item.total, 0);
      return sum + orderTotal;
    }, 0);

    // Calculate growth percentages
    const revenueGrowth =
      lastMonthRevenue > 0
        ? Math.round(((currentMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100)
        : 0;

    const ordersGrowth =
      lastMonthOrders.length > 0
        ? Math.round(
            ((currentMonthOrders.length - lastMonthOrders.length) / lastMonthOrders.length) * 100
          )
        : 0;

    // Count pending orders
    const pendingOrders = allOrders.filter(
      (order) => order.status === "PENDING" || order.status === "CONFIRMED"
    ).length;

    // Count active products
    const activeProducts = products.filter((p) => p.isActive && p.isInStock).length;

    const stats = {
      totalRevenue,
      totalOrders: allOrders.length,
      activeProducts,
      pendingOrders,
      revenueGrowth,
      ordersGrowth,
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error("Get dashboard stats error:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard stats" },
      { status: 500 }
    );
  }
}
