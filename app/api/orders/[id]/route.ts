import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Get order
    const order = await prisma.order.findFirst({
      where: {
        id: params.id,
        vendorId: vendor.id,
      },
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
                slug: true,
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
        Supplier: {
          select: {
            id: true,
            businessName: true,
            address: true,
            gstNumber: true,
            fssaiNumber: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Format order with supplier and vendor details for invoice
    const formattedOrder = {
      ...order,
      items: order.OrderItem.map((item) => ({
        id: item.id,
        quantity: item.quantity,
        pricePerUnit: item.pricePerUnit,
        total: item.total,
        product: item.Product,
      })),
      vendor: {
        businessName: vendor.businessName,
        address: vendor.address,
        gstNumber: vendor.gstNumber,
        user: order.Vendor.User,
      },
      supplier: order.Supplier ? {
        businessName: order.Supplier.businessName,
        address: order.Supplier.address,
        gstNumber: order.Supplier.gstNumber,
        fssaiNumber: order.Supplier.fssaiNumber,
      } : null,
    };

    return NextResponse.json({ order: formattedOrder });
  } catch (error) {
    console.error("Get order error:", error);
    return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 });
  }
}
