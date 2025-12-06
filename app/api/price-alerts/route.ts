import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = 'force-dynamic';

// GET /api/price-alerts - Get all price alerts for current vendor
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get vendor profile
    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.user.id },
    });

    if (!vendor) {
      return NextResponse.json({ error: "Vendor profile not found" }, { status: 404 });
    }

    // Get all active price alerts for this vendor
    const alerts = await prisma.priceAlert.findMany({
      where: {
        vendorId: vendor.id,
      },
      include: {
        Product: {
          select: {
            id: true,
            name: true,
            nameHindi: true,
            basePrice: true,
            unit: true,
            image: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Format response
    const formattedAlerts = alerts.map((alert) => ({
      id: alert.id,
      productId: alert.productId,
      targetPrice: alert.targetPrice,
      isActive: alert.isActive,
      notifiedAt: alert.notifiedAt,
      createdAt: alert.createdAt,
      product: alert.Product,
    }));

    return NextResponse.json({ alerts: formattedAlerts });
  } catch (error) {
    console.error("Get price alerts error:", error);
    return NextResponse.json(
      { error: "Failed to fetch price alerts" },
      { status: 500 }
    );
  }
}

// POST /api/price-alerts - Create a new price alert
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get vendor profile
    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.user.id },
    });

    if (!vendor) {
      return NextResponse.json({ error: "Vendor profile not found" }, { status: 404 });
    }

    const body = await req.json();
    const { productId, targetPrice } = body;

    if (!productId || !targetPrice) {
      return NextResponse.json(
        { error: "Product ID and target price are required" },
        { status: 400 }
      );
    }

    // Verify product exists
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Create or update price alert
    const alert = await prisma.priceAlert.upsert({
      where: {
        vendorId_productId: {
          vendorId: vendor.id,
          productId,
        },
      },
      create: {
        vendorId: vendor.id,
        productId,
        targetPrice: parseInt(targetPrice),
        isActive: true,
      },
      update: {
        targetPrice: parseInt(targetPrice),
        isActive: true,
        notifiedAt: null, // Reset notification when alert is updated
      },
      include: {
        Product: {
          select: {
            id: true,
            name: true,
            nameHindi: true,
            basePrice: true,
            unit: true,
            image: true,
          },
        },
      },
    });

    return NextResponse.json({
      alert: {
        id: alert.id,
        productId: alert.productId,
        targetPrice: alert.targetPrice,
        isActive: alert.isActive,
        notifiedAt: alert.notifiedAt,
        createdAt: alert.createdAt,
        product: alert.Product,
      },
    }, { status: 201 });
  } catch (error) {
    console.error("Create price alert error:", error);
    return NextResponse.json(
      { error: "Failed to create price alert" },
      { status: 500 }
    );
  }
}

// DELETE /api/price-alerts?id=xxx - Delete a price alert
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get vendor profile
    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.user.id },
    });

    if (!vendor) {
      return NextResponse.json({ error: "Vendor profile not found" }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const alertId = searchParams.get("id");

    if (!alertId) {
      return NextResponse.json({ error: "Alert ID is required" }, { status: 400 });
    }

    // Verify alert belongs to vendor
    const alert = await prisma.priceAlert.findUnique({
      where: { id: alertId },
    });

    if (!alert || alert.vendorId !== vendor.id) {
      return NextResponse.json({ error: "Price alert not found" }, { status: 404 });
    }

    // Delete the alert
    await prisma.priceAlert.delete({
      where: { id: alertId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete price alert error:", error);
    return NextResponse.json(
      { error: "Failed to delete price alert" },
      { status: 500 }
    );
  }
}
