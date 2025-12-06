import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { sendNotification, NotificationTemplates } from "@/lib/notification-service";
import { emitDeliveryUpdate } from "@/lib/websocket/socket";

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
    });

    if (!supplier) {
      return NextResponse.json(
        { error: "Supplier profile not found" },
        { status: 404 }
      );
    }

    // Get existing order
    const existingOrder = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        Vendor: {
          include: {
            User: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!existingOrder) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Verify order belongs to supplier
    if (existingOrder.supplierId !== supplier.id) {
      return NextResponse.json(
        { error: "Not authorized to update this order" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      status,
      deliveryPersonName,
      deliveryPersonPhone,
      vehicleNumber,
      estimatedDeliveryTime,
      trackingNotes,
      deliveryProof,
    } = body;

    // Prepare update data
    const updateData: any = {};
    const now = new Date();

    // Update status and corresponding timestamps
    if (status) {
      updateData.status = status;

      switch (status) {
        case "CONFIRMED":
          if (!existingOrder.confirmedAt) {
            updateData.confirmedAt = now;
          }
          break;
        case "PREPARING":
          if (!existingOrder.packedAt) {
            updateData.packedAt = now;
          }
          break;
        case "OUT_FOR_DELIVERY":
          if (!existingOrder.dispatchedAt) {
            updateData.dispatchedAt = now;
          }
          break;
        case "DELIVERED":
          if (!existingOrder.deliveredAt) {
            updateData.deliveredAt = now;
            updateData.actualDeliveryTime = now;
          }
          break;
      }
    }

    // Update delivery details
    if (deliveryPersonName !== undefined) {
      updateData.deliveryPersonName = deliveryPersonName;
    }
    if (deliveryPersonPhone !== undefined) {
      updateData.deliveryPersonPhone = deliveryPersonPhone;
    }
    if (vehicleNumber !== undefined) {
      updateData.vehicleNumber = vehicleNumber;
    }
    if (estimatedDeliveryTime !== undefined) {
      updateData.estimatedDeliveryTime = estimatedDeliveryTime
        ? new Date(estimatedDeliveryTime)
        : null;
    }
    if (trackingNotes !== undefined) {
      updateData.trackingNotes = trackingNotes;
    }
    if (deliveryProof !== undefined) {
      updateData.deliveryProof = deliveryProof;
    }

    // Update order
    const updatedOrder = await prisma.order.update({
      where: { id: params.id },
      data: updateData,
      include: {
        OrderItem: {
          include: {
            Product: {
              select: {
                id: true,
                name: true,
                nameHindi: true,
                image: true,
                unit: true,
              },
            },
          },
        },
        Vendor: {
          include: {
            User: {
              select: {
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        },
      },
    });

    // Send notification to vendor based on status change
    if (status && existingOrder.Vendor.User.id) {
      let notification;
      switch (status) {
        case "CONFIRMED":
          notification = NotificationTemplates.ORDER_CONFIRMED(
            updatedOrder.orderNumber
          );
          break;
        case "OUT_FOR_DELIVERY":
          notification = {
            title: "Order Out for Delivery",
            message: `Your order ${updatedOrder.orderNumber} is out for delivery${
              deliveryPersonName ? ` by ${deliveryPersonName}` : ""
            }`,
            type: "ORDER_CONFIRMED" as const,
          };
          break;
        case "DELIVERED":
          notification = NotificationTemplates.ORDER_DELIVERED(
            updatedOrder.orderNumber
          );
          break;
      }

      if (notification) {
        await sendNotification({
          userId: existingOrder.Vendor.User.id,
          ...notification,
          data: { orderId: updatedOrder.id, orderNumber: updatedOrder.orderNumber },
          channels: ["database", "whatsapp"],
        });
      }
    }

    // Emit WebSocket event for real-time delivery update
    emitDeliveryUpdate({
      orderId: updatedOrder.id,
      vendorId: updatedOrder.vendorId,
      supplierId: updatedOrder.supplierId,
      status: updatedOrder.status,
      timestamp: now,
      deliveryData: {
        deliveryPersonName: updatedOrder.deliveryPersonName,
        deliveryPersonPhone: updatedOrder.deliveryPersonPhone,
        vehicleNumber: updatedOrder.vehicleNumber,
        estimatedDeliveryTime: updatedOrder.estimatedDeliveryTime,
        trackingNotes: updatedOrder.trackingNotes,
        confirmedAt: updatedOrder.confirmedAt,
        packedAt: updatedOrder.packedAt,
        dispatchedAt: updatedOrder.dispatchedAt,
        deliveredAt: updatedOrder.deliveredAt,
      },
    });

    // Format response
    const formattedOrder = {
      ...updatedOrder,
      items: updatedOrder.OrderItem.map((item) => ({
        ...item,
        totalPrice: item.total,
        product: item.Product,
      })),
      vendor: {
        ...updatedOrder.Vendor,
        user: updatedOrder.Vendor.User,
      },
    };

    return NextResponse.json({ order: formattedOrder });
  } catch (error) {
    console.error("Update delivery status error:", error);
    return NextResponse.json(
      { error: "Failed to update delivery status" },
      { status: 500 }
    );
  }
}
