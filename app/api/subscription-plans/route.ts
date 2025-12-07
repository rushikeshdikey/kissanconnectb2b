/**
 * Subscription Plans API
 *
 * GET: List all available subscription plans
 * Publicly accessible - no authentication required
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    // Fetch all subscription plans ordered by price
    const plans = await prisma.subscriptionPlan.findMany({
      orderBy: {
        monthlyPrice: 'asc',
      },
      select: {
        id: true,
        name: true,
        code: true,
        monthlyPrice: true,
        deliveryFee: true,
        features: true,
        isPriority: true,
        description: true,
      },
    });

    return NextResponse.json({
      plans,
      count: plans.length,
    });

  } catch (error: any) {
    console.error("Get subscription plans error:", error);
    return NextResponse.json(
      { error: "Failed to fetch subscription plans" },
      { status: 500 }
    );
  }
}
