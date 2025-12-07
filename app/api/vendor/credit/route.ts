import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Get vendor info
    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.user.id },
      select: {
        hasCredit: true,
        creditLimit: true,
        creditOutstanding: true,
      },
    });

    if (!vendor) {
      return NextResponse.json(
        { error: "Vendor not found" },
        { status: 404 }
      );
    }

    const credit = {
      hasCredit: vendor.hasCredit,
      creditLimit: vendor.creditLimit,
      creditOutstanding: vendor.creditOutstanding,
      availableCredit: vendor.creditLimit - vendor.creditOutstanding,
    };

    return NextResponse.json({ credit });
  } catch (error) {
    console.error("Error fetching vendor credit:", error);
    return NextResponse.json(
      { error: "Failed to fetch credit information" },
      { status: 500 }
    );
  }
}
