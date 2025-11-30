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

    if (session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Get date ranges for growth calculations
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

    // Get all vendors
    const vendors = await prisma.vendor.findMany();
    const totalVendors = vendors.length;
    const pendingVendors = vendors.filter((v) => !v.isVerified).length;

    // Get all suppliers
    const suppliers = await prisma.supplier.findMany();
    const totalSuppliers = suppliers.length;
    const pendingSuppliers = suppliers.filter((s) => !s.isVerified).length;

    // Get all products
    const products = await prisma.product.findMany();
    const totalProducts = products.length;
    const activeProducts = products.filter((p) => p.isActive && p.isInStock).length;

    // Get all orders
    const allOrders = await prisma.order.findMany({
      include: {
        OrderItem: true,
      },
    });

    const totalOrders = allOrders.length;
    const pendingOrders = allOrders.filter(
      (o) => o.status === "PENDING" || o.status === "CONFIRMED"
    ).length;

    // Calculate total revenue
    const totalRevenue = allOrders.reduce((sum, order) => sum + order.total, 0);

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

    // Calculate monthly revenue
    const currentMonthRevenue = currentMonthOrders.reduce((sum, order) => sum + order.total, 0);
    const lastMonthRevenue = lastMonthOrders.reduce((sum, order) => sum + order.total, 0);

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

    const stats = {
      totalVendors,
      totalSuppliers,
      totalProducts,
      totalOrders,
      totalRevenue,
      pendingVendors,
      pendingSuppliers,
      pendingOrders,
      activeProducts,
      revenueGrowth,
      ordersGrowth,
    };

    return NextResponse.json({ stats });
  } catch (error) {
    console.error("Admin dashboard stats error:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard stats" },
      { status: 500 }
    );
  }
}
