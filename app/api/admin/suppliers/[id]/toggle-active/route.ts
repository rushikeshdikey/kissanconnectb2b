import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { isActive } = await req.json();

    const supplier = await prisma.supplier.update({
      where: { id: params.id },
      data: { isActive },
    });

    return NextResponse.json({
      success: true,
      message: `Supplier ${isActive ? "activated" : "deactivated"} successfully`,
      supplier,
    });
  } catch (error) {
    console.error("Toggle supplier active status error:", error);
    return NextResponse.json(
      { error: "Failed to update supplier status" },
      { status: 500 }
    );
  }
}
