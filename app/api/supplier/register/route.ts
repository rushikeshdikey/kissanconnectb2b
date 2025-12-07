import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import * as z from "zod";

const supplierRegistrationSchema = z.object({
  name: z.string().min(2),
  phone: z.string().regex(/^[6-9]\d{9}$/),
  businessName: z.string().min(2),
  type: z.enum(["FARMER", "MANDI_TRADER", "WHOLESALER"]),
  gstNumber: z.string().optional(),
  fssaiNumber: z.string().optional(),
  mandiId: z.string().optional(),
  street: z.string().min(5),
  area: z.string().min(2),
  city: z.string().min(2),
  state: z.string().min(2),
  pincode: z.string().regex(/^\d{6}$/),
  deliveryRadius: z.number().min(1).max(100).default(10),
  minOrderValue: z.number().min(0).default(500),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const validatedData = supplierRegistrationSchema.parse(body);

    // Check if user already has a supplier profile
    const existingSupplier = await prisma.supplier.findUnique({
      where: { userId: session.user.id },
    });

    if (existingSupplier) {
      return NextResponse.json(
        { error: "Supplier profile already exists" },
        { status: 400 }
      );
    }

    // Check if phone number is already in use
    const existingPhone = await prisma.user.findFirst({
      where: {
        phone: validatedData.phone,
        id: { not: session.user.id },
      },
    });

    if (existingPhone) {
      return NextResponse.json(
        { error: "Phone number already registered" },
        { status: 400 }
      );
    }

    // Create supplier profile in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Update user information and role
      const updatedUser = await tx.user.update({
        where: { id: session.user.id },
        data: {
          name: validatedData.name,
          phone: validatedData.phone,
          phoneVerified: new Date(),
          role: "SUPPLIER",
        },
      });

      // Create supplier profile
      const supplier = await tx.supplier.create({
        data: {
          userId: session.user.id,
          businessName: validatedData.businessName,
          type: validatedData.type,
          gstNumber: validatedData.gstNumber || null,
          fssaiNumber: validatedData.fssaiNumber || null,
          mandiId: validatedData.mandiId || null,
          address: {
            street: validatedData.street,
            area: validatedData.area,
            city: validatedData.city,
            state: validatedData.state,
            pincode: validatedData.pincode,
          },
          // Also set top-level location fields for filtering
          city: validatedData.city,
          state: validatedData.state,
          pincode: validatedData.pincode,
          deliveryRadius: validatedData.deliveryRadius,
          minOrderValue: validatedData.minOrderValue,
          isVerified: false,
          isActive: true,
        },
      });

      return { user: updatedUser, supplier };
    });

    return NextResponse.json({
      success: true,
      message: "Supplier profile created successfully",
      data: result,
    });
  } catch (error) {
    console.error("Supplier registration error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid data", details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to create supplier profile" },
      { status: 500 }
    );
  }
}
