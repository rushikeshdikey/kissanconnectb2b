import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import * as z from "zod";

const vendorRegistrationSchema = z.object({
  name: z.string().min(2),
  phone: z.string().regex(/^[6-9]\d{9}$/),
  businessName: z.string().min(2),
  businessType: z.enum([
    "RESTAURANT",
    "RETAIL_SHOP",
    "HOTEL",
    "CATERER",
    "MESS",
    "OTHER",
  ]),
  gstNumber: z.string().optional(),
  street: z.string().min(5),
  area: z.string().min(2),
  city: z.string().min(2),
  state: z.string().min(2),
  pincode: z.string().regex(/^\d{6}$/),
  language: z.enum(["en", "hi"]).default("hi"),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const validatedData = vendorRegistrationSchema.parse(body);

    // Check if user already has a vendor profile
    const existingVendor = await prisma.vendor.findUnique({
      where: { userId: session.user.id },
    });

    if (existingVendor) {
      return NextResponse.json(
        { error: "Vendor profile already exists" },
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

    // Create vendor profile in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Update user information
      const updatedUser = await tx.user.update({
        where: { id: session.user.id },
        data: {
          name: validatedData.name,
          phone: validatedData.phone,
          phoneVerified: new Date(),
        },
      });

      // Create vendor profile
      const vendor = await tx.vendor.create({
        data: {
          userId: session.user.id,
          businessName: validatedData.businessName,
          businessType: validatedData.businessType,
          gstNumber: validatedData.gstNumber || null,
          address: {
            street: validatedData.street,
            area: validatedData.area,
            city: validatedData.city,
            state: validatedData.state,
            pincode: validatedData.pincode,
          },
          language: validatedData.language,
          isVerified: false,
          isActive: true,
        },
      });

      return { user: updatedUser, vendor };
    });

    return NextResponse.json({
      success: true,
      message: "Vendor profile created successfully",
      data: result,
    });
  } catch (error) {
    console.error("Vendor registration error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid data", details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to create vendor profile" },
      { status: 500 }
    );
  }
}
