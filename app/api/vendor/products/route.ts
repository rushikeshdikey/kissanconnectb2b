import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getSuppliersForLocation, extractCity, extractPincode } from "@/lib/geolocation";
import { getDailyProductPrice } from "@/lib/pricing";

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

    // Get location parameters from query string (user-selected location)
    const searchParams = req.nextUrl.searchParams;
    const selectedCity = searchParams.get("city");
    const selectedPincode = searchParams.get("pincode");
    const selectedLatitude = searchParams.get("latitude");
    const selectedLongitude = searchParams.get("longitude");

    // Use selected location if available, otherwise fall back to vendor profile location
    const locationCity = selectedCity || vendor.city;
    const locationPincode = selectedPincode || vendor.pincode;
    const locationLatitude = selectedLatitude ? parseFloat(selectedLatitude) : vendor.latitude;
    const locationLongitude = selectedLongitude ? parseFloat(selectedLongitude) : vendor.longitude;

    console.log("Fetching products for location:", {
      vendorId: vendor.id,
      city: locationCity,
      pincode: locationPincode,
      source: selectedCity ? "user-selected" : "vendor-profile",
    });

    // Get suppliers that can deliver to this location
    let serviceableSupplierIds: string[] = [];

    if (locationCity || locationPincode) {
      serviceableSupplierIds = await getSuppliersForLocation(
        locationLatitude,
        locationLongitude,
        locationCity,
        locationPincode
      );

      console.log(
        `Found ${serviceableSupplierIds.length} serviceable suppliers for location: ${locationCity}`
      );
    } else {
      console.warn("No location data - showing all products");

      // Fallback: show all active suppliers if no location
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

    // Get additional URL parameters for filtering (reusing searchParams from above)
    const categoryId = searchParams.get("categoryId");
    const search = searchParams.get("search");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const inStock = searchParams.get("inStock");

    // Pagination parameters
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = (page - 1) * limit;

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

    // Get total count for pagination
    const totalCount = await prisma.product.count({ where });

    // Fetch products with pagination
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
      skip,
      take: limit,
    });

    console.log(`Returning ${products.length} products for vendor`);

    // Enrich products with daily price information (indicative pricing with variance)
    const enrichedProducts = await Promise.all(
      products.map(async (product) => {
        try {
          const priceInfo = await getDailyProductPrice(product.id);
          return {
            ...product,
            category: product.Category,
            supplier: product.Supplier,
            // Add indicative pricing information
            indicativePrice: priceInfo.displayPrice,
            priceVariance: {
              min: priceInfo.varianceMin,
              max: priceInfo.varianceMax,
            },
            priceRange: {
              min: priceInfo.priceRange.min,
              max: priceInfo.priceRange.max,
            },
          };
        } catch (error) {
          console.error(`Error fetching price for product ${product.id}:`, error);
          // Fallback to base price if daily price fetch fails
          return {
            ...product,
            category: product.Category,
            supplier: product.Supplier,
            indicativePrice: product.basePrice,
            priceVariance: {
              min: -400, // Default ±₹4
              max: 400,
            },
            priceRange: {
              min: product.basePrice - 400,
              max: product.basePrice + 400,
            },
          };
        }
      })
    );

    return NextResponse.json({
      products: enrichedProducts,
      pagination: {
        page,
        limit,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit),
        hasMore: skip + products.length < totalCount,
      },
      serviceableSuppliers: serviceableSupplierIds.length,
      currentLocation: {
        city: locationCity,
        pincode: locationPincode,
        isUserSelected: !!selectedCity,
      },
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
