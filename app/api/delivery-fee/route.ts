import { NextRequest, NextResponse } from "next/server";
import { calculateDeliveryFee, calculateDistance } from "@/lib/delivery-fee-calculator";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { cartValue, supplierId, deliveryLat, deliveryLng } = body;

    if (!cartValue || !supplierId) {
      return NextResponse.json(
        { error: "Cart value and supplier ID are required" },
        { status: 400 }
      );
    }

    // Get supplier coordinates
    const supplier = await prisma.supplier.findUnique({
      where: { id: supplierId },
      select: {
        latitude: true,
        longitude: true,
        businessName: true,
      },
    });

    if (!supplier) {
      return NextResponse.json(
        { error: "Supplier not found" },
        { status: 404 }
      );
    }

    // Calculate distance if coordinates are available
    let distance = 10; // Default 10km if coordinates not available

    if (
      supplier.latitude &&
      supplier.longitude &&
      deliveryLat &&
      deliveryLng
    ) {
      distance = calculateDistance(
        supplier.latitude,
        supplier.longitude,
        deliveryLat,
        deliveryLng
      );
    }

    // Calculate delivery fee
    const feeBreakdown = calculateDeliveryFee(cartValue, distance);

    return NextResponse.json({
      success: true,
      breakdown: feeBreakdown,
      supplierName: supplier.businessName,
    });
  } catch (error) {
    console.error("Delivery fee calculation error:", error);
    return NextResponse.json(
      { error: "Failed to calculate delivery fee" },
      { status: 500 }
    );
  }
}
