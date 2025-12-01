import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rawProducts = await prisma.product.findMany({
      include: {
        Supplier: {
          include: {
            User: {
              select: {
                email: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Map Supplier to lowercase supplier for frontend
    const products = rawProducts.map(product => ({
      ...product,
      supplier: {
        ...product.Supplier,
        user: product.Supplier.User,
      },
    }));

    return NextResponse.json({ products });
  } catch (error) {
    console.error("Get admin products error:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}
