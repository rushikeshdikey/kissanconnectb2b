/**
 * Admin Pricing Finalization API
 *
 * This endpoint should be called at 3:00-3:30 AM to finalize
 * prices for all pending orders based on mandi rates
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { finalizePricesForDate } from "@/lib/pricing";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    // Check if user is authenticated
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Check if user is admin
    if (session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden. Admin access required." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { date } = body;

    // Parse date or use today
    const targetDate = date ? new Date(date) : new Date();

    console.log(`Admin ${session.user.id} initiated price finalization for ${targetDate.toISOString()}`);

    // Finalize prices
    const result = await finalizePricesForDate(targetDate);

    console.log("Price finalization completed:", {
      ordersFinalized: result.ordersFinalized,
      totalAmount: result.totalAmountFinalized,
      errors: result.errors.length,
    });

    return NextResponse.json({
      success: true,
      result: {
        ordersFinalized: result.ordersFinalized,
        totalAmountFinalized: result.totalAmountFinalized / 100, // Convert to rupees
        errors: result.errors,
        date: targetDate.toISOString(),
      },
    });

  } catch (error: any) {
    console.error("Price finalization error:", error);
    return NextResponse.json(
      {
        error: "Failed to finalize prices",
        details: error.message,
      },
      { status: 500 }
    );
  }
}

/**
 * Get pending orders that need price finalization
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    if (session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden. Admin access required." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const dateParam = searchParams.get("date");

    const targetDate = dateParam ? new Date(dateParam) : new Date();
    const startOfDay = new Date(targetDate.toISOString().split('T')[0]);
    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    // Find pending orders
    const { prisma } = await import("@/lib/db");
    const pendingOrders = await prisma.order.findMany({
      where: {
        priceStatus: "PENDING",
        deliverySlot: {
          gte: startOfDay,
          lt: endOfDay,
        },
        status: {
          in: ["PENDING", "CONFIRMED"],
        },
      },
      include: {
        Vendor: {
          select: {
            businessName: true,
            User: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
        OrderItem: {
          include: {
            Product: {
              select: {
                name: true,
                unit: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      date: targetDate.toISOString(),
      count: pendingOrders.length,
      orders: pendingOrders.map(order => ({
        id: order.id,
        orderNumber: order.orderNumber,
        vendorName: order.Vendor.businessName,
        indicativeTotal: order.indicativeTotal ? order.indicativeTotal / 100 : null,
        itemCount: order.OrderItem.length,
        deliverySlot: order.deliverySlot,
        createdAt: order.createdAt,
      })),
    });

  } catch (error: any) {
    console.error("Get pending orders error:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch pending orders",
        details: error.message,
      },
      { status: 500 }
    );
  }
}
