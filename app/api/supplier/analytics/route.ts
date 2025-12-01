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

    // Get or create supplier analytics
    let analytics = await prisma.supplierAnalytics.findUnique({
      where: { supplierId: supplier.id },
    });

    if (!analytics) {
      // Create analytics if it doesn't exist
      analytics = await prisma.supplierAnalytics.create({
        data: {
          supplierId: supplier.id,
        },
      });
    }

    // Get product analytics for this supplier
    const products = await prisma.product.findMany({
      where: { supplierId: supplier.id },
      include: {
        ProductAnalytics: true,
      },
    });

    // Calculate top products by revenue
    const topProducts = products
      .filter(p => p.ProductAnalytics)
      .sort((a, b) =>
        (b.ProductAnalytics?.totalRevenue || 0) - (a.ProductAnalytics?.totalRevenue || 0)
      )
      .slice(0, 5)
      .map(p => ({
        id: p.id,
        name: p.name,
        nameHindi: p.nameHindi,
        image: p.image,
        totalRevenue: p.ProductAnalytics?.totalRevenue || 0,
        totalOrders: p.ProductAnalytics?.totalOrders || 0,
        totalQuantitySold: p.ProductAnalytics?.totalQuantitySold || 0,
        unit: p.unit,
      }));

    // Get recent orders for trends
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentOrders = await prisma.order.findMany({
      where: {
        supplierId: supplier.id,
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
      select: {
        createdAt: true,
        total: true,
        status: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    // Group orders by date for chart data
    const revenueByDate: Record<string, number> = {};
    const ordersByDate: Record<string, number> = {};

    recentOrders.forEach(order => {
      const dateKey = order.createdAt.toISOString().split('T')[0];
      revenueByDate[dateKey] = (revenueByDate[dateKey] || 0) + order.total;
      ordersByDate[dateKey] = (ordersByDate[dateKey] || 0) + 1;
    });

    const chartData = Object.keys(revenueByDate).map(date => ({
      date,
      revenue: revenueByDate[date],
      orders: ordersByDate[date],
    }));

    // Get order status breakdown
    const statusBreakdown = await prisma.order.groupBy({
      by: ['status'],
      where: {
        supplierId: supplier.id,
      },
      _count: {
        id: true,
      },
    });

    // Get customer insights
    const uniqueVendors = await prisma.order.findMany({
      where: {
        supplierId: supplier.id,
      },
      select: {
        vendorId: true,
      },
      distinct: ['vendorId'],
    });

    // Get repeat customers (vendors who ordered more than once)
    const vendorOrderCounts = await prisma.order.groupBy({
      by: ['vendorId'],
      where: {
        supplierId: supplier.id,
      },
      _count: {
        id: true,
      },
    });

    const repeatCustomers = vendorOrderCounts.filter(v => v._count.id > 1).length;

    return NextResponse.json({
      analytics: {
        totalRevenue: analytics.totalRevenue,
        monthlyRevenue: analytics.monthlyRevenue,
        totalCustomers: uniqueVendors.length,
        repeatCustomers,
        repeatCustomerRate: uniqueVendors.length > 0
          ? (repeatCustomers / uniqueVendors.length) * 100
          : 0,
        averageOrderValue: analytics.averageOrderValue,
        onTimeDeliveryRate: analytics.onTimeDeliveryRate,
      },
      topProducts,
      chartData,
      statusBreakdown: statusBreakdown.map(s => ({
        status: s.status,
        count: s._count.id,
      })),
    });
  } catch (error) {
    console.error("Get supplier analytics error:", error);
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 });
  }
}
