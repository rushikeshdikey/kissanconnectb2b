import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

/**
 * PATCH /api/supplier/orders/[id]
 * Update order status
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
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
    const { status } = body;

    if (!status) {
      return NextResponse.json(
        { error: "Status is required" },
        { status: 400 }
      );
    }

    // Verify order belongs to this supplier
    const existingOrder = await prisma.order.findUnique({
      where: { id: params.id },
      select: { supplierId: true, status: true },
    });

    if (!existingOrder) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (existingOrder.supplierId !== supplier.id) {
      return NextResponse.json(
        { error: "You do not have permission to update this order" },
        { status: 403 }
      );
    }

    // Update order status with timestamps
    const updateData: any = {
      status,
      updatedAt: new Date(),
    };

    if (status === "CONFIRMED") {
      updateData.confirmedAt = new Date();
    } else if (status === "PREPARING") {
      updateData.packedAt = new Date();
    } else if (status === "OUT_FOR_DELIVERY") {
      updateData.dispatchedAt = new Date();
    } else if (status === "DELIVERED") {
      updateData.deliveredAt = new Date();
      updateData.paymentStatus = "COMPLETED";
    }

    const updatedOrder = await prisma.order.update({
      where: { id: params.id },
      data: updateData,
    });

    console.log(`Order ${updatedOrder.orderNumber} status updated to ${status} by supplier ${supplier.id}`);

    return NextResponse.json({
      success: true,
      order: updatedOrder,
    });
  } catch (error: any) {
    console.error("Update order status error:", error);
    return NextResponse.json(
      { error: "Failed to update order status" },
      { status: 500 }
    );
  }
}
