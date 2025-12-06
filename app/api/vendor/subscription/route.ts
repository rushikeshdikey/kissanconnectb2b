/**
 * Vendor Subscription API
 *
 * GET: Get vendor's current subscription plan and credit information
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getVendorSubscription } from "@/lib/pricing";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get vendor profile
    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.user.id },
      select: {
        id: true,
        hasCredit: true,
        creditLimit: true,
        creditOutstanding: true,
        creditSuspended: true,
        creditApprovedAt: true,
      },
    });

    if (!vendor) {
      return NextResponse.json(
        { error: "Vendor profile not found" },
        { status: 404 }
      );
    }

    // Get subscription information
    const subscription = await getVendorSubscription(vendor.id);

    // Calculate available credit
    const availableCredit = vendor.hasCredit
      ? vendor.creditLimit - vendor.creditOutstanding
      : 0;

    return NextResponse.json({
      subscription: {
        plan: subscription?.plan || null,
        isExpired: subscription?.isExpired || false,
        validTill: subscription?.validTill || null,
      },
      credit: {
        hasCredit: vendor.hasCredit,
        creditLimit: vendor.creditLimit,
        creditOutstanding: vendor.creditOutstanding,
        availableCredit,
        creditSuspended: vendor.creditSuspended,
        creditApprovedAt: vendor.creditApprovedAt,
      },
    });

  } catch (error: any) {
    console.error("Get vendor subscription error:", error);
    return NextResponse.json(
      { error: "Failed to fetch subscription information" },
      { status: 500 }
    );
  }
}
