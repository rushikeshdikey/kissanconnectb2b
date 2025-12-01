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

    // Get supplier profile
    const supplier = await prisma.supplier.findUnique({
      where: { userId: session.user.id },
    });

    if (!supplier) {
      return NextResponse.json({ error: "Supplier profile not found" }, { status: 404 });
    }

    // Get all products for this supplier
    const products = await prisma.product.findMany({
      where: { supplierId: supplier.id },
      include: {
        Category: true,
      },
      orderBy: { createdAt: "desc" },
    });

    // Format products with lowercase category for frontend
    const formattedProducts = products.map(product => ({
      ...product,
      category: product.Category, // Map Category to lowercase category
    }));

    return NextResponse.json({ products: formattedProducts });
  } catch (error) {
    console.error("Get supplier products error:", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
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
      return NextResponse.json({ error: "Supplier profile not found" }, { status: 404 });
    }

    const body = await req.json();
    const {
      name,
      nameHindi,
      nameLocal,
      description,
      categoryId,
      image,
      basePrice,
      unit,
      minimumOrder,
      stockQuantity,
      grade,
      origin,
      searchTerms,
    } = body;

    // Validate required fields
    if (!name || !nameHindi || !categoryId || !basePrice || !unit || !minimumOrder || !stockQuantity) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Generate slug from name
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    // Create product
    const product = await prisma.product.create({
      data: {
        name,
        nameHindi,
        nameLocal,
        slug: `${slug}-${Date.now()}`,
        description,
        categoryId,
        image: image || "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400",
        images: [],
        basePrice: parseInt(basePrice),
        unit,
        minimumOrder: parseInt(minimumOrder),
        stockQuantity: parseInt(stockQuantity),
        isInStock: parseInt(stockQuantity) > 0,
        grade,
        origin,
        supplierId: supplier.id,
        searchTerms: searchTerms || [],
        isActive: true,
      },
      include: {
        Category: true,
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("Create product error:", error);
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}
