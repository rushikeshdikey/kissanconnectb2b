import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

/**
 * GET /api/supplier/products/[id]
 * Get a specific product by ID for editing
 */
export async function GET(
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

    // Get product and verify ownership
    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: {
        Category: {
          select: {
            id: true,
            name: true,
            nameHindi: true,
          },
        },
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Verify that this product belongs to the supplier
    if (product.supplierId !== supplier.id) {
      return NextResponse.json(
        { error: "You do not have permission to access this product" },
        { status: 403 }
      );
    }

    return NextResponse.json({
      product,
    });
  } catch (error: any) {
    console.error("Get product error:", error);
    return NextResponse.json(
      { error: "Failed to fetch product" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/supplier/products/[id]
 * Update a product
 */
export async function PUT(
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

    // Verify product ownership
    const existingProduct = await prisma.product.findUnique({
      where: { id: params.id },
      select: { supplierId: true },
    });

    if (!existingProduct) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    if (existingProduct.supplierId !== supplier.id) {
      return NextResponse.json(
        { error: "You do not have permission to update this product" },
        { status: 403 }
      );
    }

    const body = await req.json();

    // Update product
    const updatedProduct = await prisma.product.update({
      where: { id: params.id },
      data: {
        name: body.name,
        nameHindi: body.nameHindi,
        nameLocal: body.nameLocal || null,
        description: body.description || null,
        categoryId: body.categoryId,
        image: body.image,
        basePrice: Math.round(parseFloat(body.basePrice) * 100), // Convert rupees to paise
        unit: body.unit,
        minimumOrder: parseInt(body.minimumOrder),
        stockQuantity: parseInt(body.stockQuantity),
        grade: body.grade || null,
        origin: body.origin || null,
        updatedAt: new Date(),
      },
      include: {
        Category: true,
      },
    });

    console.log(\`Product \${updatedProduct.id} updated by supplier \${supplier.id}\`);

    return NextResponse.json({
      success: true,
      product: updatedProduct,
    });
  } catch (error: any) {
    console.error("Update product error:", error);
    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/supplier/products/[id]
 * Delete/deactivate a product
 */
export async function DELETE(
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

    // Verify product ownership
    const existingProduct = await prisma.product.findUnique({
      where: { id: params.id },
      select: { supplierId: true },
    });

    if (!existingProduct) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    if (existingProduct.supplierId !== supplier.id) {
      return NextResponse.json(
        { error: "You do not have permission to delete this product" },
        { status: 403 }
      );
    }

    // Soft delete - just deactivate instead of actually deleting
    await prisma.product.update({
      where: { id: params.id },
      data: {
        isActive: false,
        updatedAt: new Date(),
      },
    });

    console.log(\`Product \${params.id} deactivated by supplier \${supplier.id}\`);

    return NextResponse.json({
      success: true,
      message: "Product deactivated successfully",
    });
  } catch (error: any) {
    console.error("Delete product error:", error);
    return NextResponse.json(
      { error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
