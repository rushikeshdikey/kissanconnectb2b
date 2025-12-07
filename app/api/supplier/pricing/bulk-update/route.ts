/**
 * Bulk Price Update API
 * Allows suppliers to quickly update multiple product prices
 */

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get supplier profile
    const supplier = await prisma.supplier.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });

    if (!supplier) {
      return NextResponse.json(
        { error: "Supplier profile not found" },
        { status: 404 }
      );
    }

    const body = await req.json();
    const { updates } = body;

    if (!Array.isArray(updates) || updates.length === 0) {
      return NextResponse.json(
        { error: "No updates provided" },
        { status: 400 }
      );
    }

    // Validate all updates belong to this supplier
    const productIds = updates.map((u: any) => u.productId);
    const products = await prisma.product.findMany({
      where: {
        id: { in: productIds },
        supplierId: supplier.id,
      },
      select: { id: true },
    });

    if (products.length !== productIds.length) {
      return NextResponse.json(
        { error: "Some products do not belong to you" },
        { status: 403 }
      );
    }

    // Perform bulk update in transaction
    const updatePromises = updates.map((update: any) =>
      prisma.product.update({
        where: { id: update.productId },
        data: {
          basePrice: update.newPrice,
          updatedAt: new Date(),
        },
      })
    );

    await prisma.$transaction(updatePromises);

    console.log(`Supplier ${supplier.id} updated ${updates.length} product prices`);

    return NextResponse.json({
      success: true,
      updated: updates.length,
      message: `Successfully updated ${updates.length} product prices`,
    });

  } catch (error: any) {
    console.error("Bulk price update error:", error);
    return NextResponse.json(
      { error: "Failed to update prices" },
      { status: 500 }
    );
  }
}
