/**
 * Vendor Subscription API
 *
 * GET: Get vendor's current subscription plan and credit information
 * POST: Change subscription plan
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

/**
 * POST: Change subscription plan
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { planCode } = body;

    if (!planCode) {
      return NextResponse.json(
        { error: "Plan code is required" },
        { status: 400 }
      );
    }

    // Get vendor profile
    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.user.id },
      select: {
        id: true,
        businessName: true,
        subscriptionPlanId: true,
        subscriptionValidTill: true,
      },
    });

    if (!vendor) {
      return NextResponse.json(
        { error: "Vendor profile not found" },
        { status: 404 }
      );
    }

    // Get the new subscription plan
    const newPlan = await prisma.subscriptionPlan.findUnique({
      where: { code: planCode },
    });

    if (!newPlan) {
      return NextResponse.json(
        { error: "Invalid subscription plan" },
        { status: 400 }
      );
    }

    // Calculate new validity (1 month from now)
    const newValidTill = new Date();
    newValidTill.setMonth(newValidTill.getMonth() + 1);

    // Update vendor subscription
    const updatedVendor = await prisma.vendor.update({
      where: { id: vendor.id },
      data: {
        subscriptionPlanId: newPlan.id,
        subscriptionValidTill: newValidTill,
        subscriptionStartedAt: new Date(),
      },
      include: {
        SubscriptionPlan: true,
      },
    });

    console.log(`Vendor ${vendor.businessName} changed subscription to ${newPlan.name}`);

    return NextResponse.json({
      success: true,
      subscription: {
        plan: updatedVendor.SubscriptionPlan,
        validTill: updatedVendor.subscriptionValidTill,
        startedAt: updatedVendor.subscriptionStartedAt,
      },
      message: `Successfully subscribed to ${newPlan.name}`,
    });

  } catch (error: any) {
    console.error("Change subscription error:", error);
    return NextResponse.json(
      { error: "Failed to change subscription plan" },
      { status: 500 }
    );
  }
}
