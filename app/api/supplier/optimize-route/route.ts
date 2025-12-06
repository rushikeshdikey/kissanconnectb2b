import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  optimizeRoute,
  getEstimatedArrivalTimes,
  type Location,
} from "@/lib/route-optimization/optimizer";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get supplier profile
    const supplier = await prisma.supplier.findUnique({
      where: { userId: session.user.id },
      include: {
        User: true,
      },
    });

    if (!supplier) {
      return NextResponse.json(
        { error: "Supplier profile not found" },
        { status: 404 }
      );
    }

    const body = await req.json();
    const {
      orderIds,
      startLocation,
      returnToStart = false,
    } = body as {
      orderIds: string[];
      startLocation?: { latitude: number; longitude: number; address: string };
      returnToStart?: boolean;
    };

    if (!orderIds || orderIds.length === 0) {
      return NextResponse.json(
        { error: "No order IDs provided" },
        { status: 400 }
      );
    }

    // Fetch orders with delivery addresses
    const orders = await prisma.order.findMany({
      where: {
        id: { in: orderIds },
        supplierId: supplier.id,
        status: {
          in: ["CONFIRMED", "PREPARING", "OUT_FOR_DELIVERY"],
        },
      },
      include: {
        Vendor: {
          include: {
            User: true,
          },
        },
      },
    });

    if (orders.length === 0) {
      return NextResponse.json(
        { error: "No valid orders found" },
        { status: 404 }
      );
    }

    // Default start location (supplier's address)
    const supplierAddress = supplier.address as any;
    const start: Location = startLocation || {
      id: "start",
      latitude: supplierAddress.latitude || 0,
      longitude: supplierAddress.longitude || 0,
      address: supplierAddress.fullAddress || "Supplier Location",
    };

    // Convert orders to delivery locations
    const deliveries: Location[] = orders.map((order) => {
      const address = order.deliveryAddress as any;
      return {
        id: order.id,
        latitude: address.latitude || 0,
        longitude: address.longitude || 0,
        address: address.fullAddress || "Unknown Address",
        priority: getPriorityFromOrder(order),
        estimatedServiceTime: 10, // 10 minutes per delivery
      };
    });

    // Optimize route
    const optimizedRoute = optimizeRoute(start, deliveries, returnToStart);

    // Get estimated arrival times
    const arrivalTimes = getEstimatedArrivalTimes(optimizedRoute);

    // Format response with order details
    const routeWithOrders = optimizedRoute.stops.map((stop, index) => {
      const order = orders.find((o) => o.id === stop.id);
      const arrival = arrivalTimes.find((a) => a.location.id === stop.id);

      if (!order) {
        return {
          stop,
          order: null,
          estimatedArrival: arrival?.estimatedArrival,
          sequence: index,
        };
      }

      return {
        stop,
        order: {
          id: order.id,
          orderNumber: order.orderNumber,
          status: order.status,
          total: order.total,
          vendorName: order.Vendor.businessName,
          vendorPhone: order.Vendor.User.phone,
        },
        estimatedArrival: arrival?.estimatedArrival,
        sequence: index,
      };
    });

    return NextResponse.json({
      success: true,
      route: {
        totalDistance: optimizedRoute.totalDistance,
        totalTime: optimizedRoute.totalTime,
        stops: routeWithOrders,
        segments: optimizedRoute.segments.map((segment, index) => ({
          from: segment.from.address,
          to: segment.to.address,
          distance: segment.distance,
          duration: segment.duration,
          sequence: index,
        })),
      },
      summary: {
        totalOrders: orders.length,
        totalDistance: `${optimizedRoute.totalDistance} km`,
        totalTime: `${Math.floor(optimizedRoute.totalTime / 60)}h ${
          optimizedRoute.totalTime % 60
        }m`,
        estimatedCompletion: arrivalTimes[arrivalTimes.length - 1]
          ?.estimatedArrival,
      },
    });
  } catch (error) {
    console.error("Route optimization error:", error);
    return NextResponse.json(
      { error: "Failed to optimize route" },
      { status: 500 }
    );
  }
}

/**
 * Determine priority based on order characteristics
 */
function getPriorityFromOrder(order: any): number {
  // Higher priority for:
  // 1. Orders with earlier delivery slots
  // 2. Paid orders
  // 3. Larger orders

  let priority = 3; // Default medium priority

  // Increase priority if payment is done
  if (order.paymentStatus === "PAID") {
    priority += 1;
  }

  // Increase priority for orders > 5000 rupees
  if (order.total > 500000) {
    // 5000 rupees in paise
    priority += 1;
  }

  // Cap at 5
  return Math.min(priority, 5);
}
