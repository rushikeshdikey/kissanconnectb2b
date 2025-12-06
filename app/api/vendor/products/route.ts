import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getSuppliersForLocation, extractCity, extractPincode } from "@/lib/geolocation";

// Mark this route as dynamic to prevent static rendering
export const dynamic = 'force-dynamic';

/**
 * GET /api/vendor/products
 *
 * Returns products filtered by vendor's location
 * Only shows products from suppliers that can deliver to the vendor's location
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get vendor profile with location
    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.user.id },
    });

    if (!vendor) {
      return NextResponse.json(
        { error: "Vendor profile not found" },
        { status: 404 }
      );
    }

    console.log("Fetching products for vendor:", {
      vendorId: vendor.id,
      city: vendor.city,
      pincode: vendor.pincode,
    });

    // Get suppliers that can deliver to this vendor's location
    let serviceableSupplierIds: string[] = [];

    if (vendor.city || vendor.pincode) {
      serviceableSupplierIds = await getSuppliersForLocation(
        vendor.latitude,
        vendor.longitude,
        vendor.city,
        vendor.pincode
      );

      console.log(
        `Found ${serviceableSupplierIds.length} serviceable suppliers for vendor location`
      );
    } else {
      console.warn("Vendor has no location data - showing all products");

      // Fallback: show all active suppliers if vendor has no location
      const allSuppliers = await prisma.supplier.findMany({
        where: { isActive: true, isVerified: true },
        select: { id: true },
      });

      serviceableSupplierIds = allSuppliers.map(s => s.id);
    }

    if (serviceableSupplierIds.length === 0) {
      console.log("No serviceable suppliers found for vendor location");
      return NextResponse.json({
        products: [],
        message: "No products available for your location. Please update your delivery address.",
      });
    }

    // Get URL parameters for filtering
    const searchParams = req.nextUrl.searchParams;
    const categoryId = searchParams.get("categoryId");
    const search = searchParams.get("search");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const inStock = searchParams.get("inStock");

    // Build query filters
    const where: any = {
      supplierId: { in: serviceableSupplierIds },
      isActive: true,
    };

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { nameHindi: { contains: search } },
        { searchTerms: { has: search.toLowerCase() } },
      ];
    }

    if (minPrice || maxPrice) {
      where.basePrice = {};
      if (minPrice) where.basePrice.gte = parseInt(minPrice);
      if (maxPrice) where.basePrice.lte = parseInt(maxPrice);
    }

    if (inStock === "true") {
      where.isInStock = true;
      where.stockQuantity = { gt: 0 };
    }

    // Fetch products
    const products = await prisma.product.findMany({
      where,
      include: {
        Category: {
          select: {
            id: true,
            name: true,
            nameHindi: true,
            slug: true,
          },
        },
        Supplier: {
          select: {
            id: true,
            businessName: true,
            city: true,
            deliveryRadius: true,
            minOrderValue: true,
            isVerified: true,
          },
        },
      },
      orderBy: [
        { isInStock: "desc" },
        { createdAt: "desc" },
      ],
      take: 100, // Limit for performance
    });

    console.log(`Returning ${products.length} products for vendor`);

    return NextResponse.json({
      products: products.map(product => ({
        ...product,
        category: product.Category,
        supplier: product.Supplier,
      })),
      serviceableSuppliers: serviceableSupplierIds.length,
      vendorLocation: {
        city: vendor.city,
        pincode: vendor.pincode,
      },
    });
  } catch (error) {
    console.error("Get vendor products error:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}
