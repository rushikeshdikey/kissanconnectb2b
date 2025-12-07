import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

/**
 * POST /api/supplier/pricing/bulk-update
 * Bulk update product prices (for daily pricing at 3:30 AM)
 */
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

    if (!updates || !Array.isArray(updates) || updates.length === 0) {
      return NextResponse.json(
        { error: "No updates provided" },
        { status: 400 }
      );
    }

    // Validate all products belong to this supplier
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
        { error: "Some products not found or do not belong to you" },
        { status: 403 }
      );
    }

    // Perform bulk update in transaction
    const result = await prisma.$transaction(
      updates.map((update: any) =>
        prisma.product.update({
          where: { id: update.productId },
          data: {
            basePrice: update.newPrice,
            updatedAt: new Date(),
          },
        })
      )
    );

    // Optionally create price history records
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    await prisma.priceHistory.createMany({
      data: updates.map((update: any) => ({
        productId: update.productId,
        price: update.newPrice,
        date: today,
      })),
      skipDuplicates: true,
    });

    console.log(`Bulk price update: ${result.length} products updated by supplier ${supplier.id}`);

    return NextResponse.json({
      success: true,
      updated: result.length,
      message: `Successfully updated ${result.length} product prices`,
    });
  } catch (error: any) {
    console.error("Bulk price update error:", error);
    return NextResponse.json(
      { error: "Failed to update prices" },
      { status: 500 }
    );
  }
}
