import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.user.id },
      include: {
        user: {
          select: {
            phone: true,
          },
        },
      },
    });

    if (!vendor) {
      return NextResponse.json({ error: "Vendor profile not found" }, { status: 404 });
    }

    // Include contactPhone from user for backwards compatibility with frontend
    const vendorWithPhone = {
      ...vendor,
      contactPhone: vendor.user.phone || "",
    };

    return NextResponse.json({ vendor: vendorWithPhone });
  } catch (error) {
    console.error("Get vendor profile error:", error);
    return NextResponse.json(
      { error: "Failed to fetch profile" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.user.id },
    });

    if (!vendor) {
      return NextResponse.json({ error: "Vendor profile not found" }, { status: 404 });
    }

    const body = await req.json();
    const { businessName, contactPhone, address } = body;

    // Update vendor and user in a transaction
    const updatedVendor = await prisma.$transaction(async (tx) => {
      // Update vendor profile
      const vendor = await tx.vendor.update({
        where: { userId: session.user.id },
        data: {
          ...(businessName && { businessName }),
          ...(address && { address }),
        },
      });

      // Update user phone if provided
      if (contactPhone) {
        await tx.user.update({
          where: { id: session.user.id },
          data: { phone: contactPhone },
        });
      }

      return vendor;
    });

    return NextResponse.json({ vendor: updatedVendor });
  } catch (error) {
    console.error("Update vendor profile error:", error);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
