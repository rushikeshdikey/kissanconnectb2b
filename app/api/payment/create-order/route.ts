import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createRazorpayOrder } from "@/lib/razorpay";

/**
 * POST /api/payment/create-order
 * Create a Razorpay order for payment
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { orderId } = body;

    if (!orderId) {
      return NextResponse.json(
        { error: "Order ID is required" },
        { status: 400 }
      );
    }

    // Get vendor profile
    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });

    if (!vendor) {
      return NextResponse.json(
        { error: "Vendor profile not found" },
        { status: 404 }
      );
    }

    // Get order and verify ownership
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        orderNumber: true,
        total: true,
        vendorId: true,
        paymentMethod: true,
        status: true,
        razorpayOrderId: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.vendorId !== vendor.id) {
      return NextResponse.json(
        { error: "You do not have permission to access this order" },
        { status: 403 }
      );
    }

    // Check if payment method is UPI
    if (order.paymentMethod !== "UPI") {
      return NextResponse.json(
        { error: "Razorpay is only available for UPI payments" },
        { status: 400 }
      );
    }

    // Check if order is in valid status
    if (order.status !== "PENDING") {
      return NextResponse.json(
        { error: "Order is not in pending status" },
        { status: 400 }
      );
    }

    // Check if Razorpay order already exists
    if (order.razorpayOrderId) {
      return NextResponse.json({
        success: true,
        razorpayOrderId: order.razorpayOrderId,
        amount: order.total,
        currency: "INR",
        orderNumber: order.orderNumber,
      });
    }

    // Create Razorpay order
    const razorpayOrder = await createRazorpayOrder(
      order.total,
      order.orderNumber
    );

    // Update order with Razorpay order ID
    await prisma.order.update({
      where: { id: orderId },
      data: { razorpayOrderId: razorpayOrder.id },
    });

    console.log(`Razorpay order created for ${order.orderNumber}: ${razorpayOrder.id}`);

    return NextResponse.json({
      success: true,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      orderNumber: order.orderNumber,
    });
  } catch (error: any) {
    console.error("Create Razorpay order error:", error);
    return NextResponse.json(
      { error: "Failed to create payment order" },
      { status: 500 }
    );
  }
}
