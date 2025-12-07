/**
 * Seed script for Nagpur and Pune dummy data
 * Creates vendors and products for both cities
 */

import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting Nagpur & Pune data seed...");

  // Get FREE subscription plan
  const freePlan = await prisma.subscriptionPlan.findUnique({
    where: { code: "FREE" },
  });

  if (!freePlan) {
    throw new Error("FREE subscription plan not found. Please run seed-subscription-plans.ts first.");
  }

  // ============================================
  // NAGPUR DATA
  // ============================================
  console.log("\n📍 Creating Nagpur data...");

  // Create Nagpur vendor users
  const nagpurVendor1User = await prisma.user.upsert({
    where: { email: "vendor1.nagpur@kissanb2b.com" },
    update: {},
    create: {
      email: "vendor1.nagpur@kissanb2b.com",
      name: "Ravi Kumar",
      phone: "9876543210",
      phoneVerified: new Date(),
      role: "VENDOR",
    },
  });

  const nagpurVendor2User = await prisma.user.upsert({
    where: { email: "vendor2.nagpur@kissanb2b.com" },
    update: {},
    create: {
      email: "vendor2.nagpur@kissanb2b.com",
      name: "Priya Sharma",
      phone: "9876543211",
      phoneVerified: new Date(),
      role: "VENDOR",
    },
  });

  // Create Nagpur vendor profiles
  const nagpurVendor1 = await prisma.vendor.upsert({
    where: { userId: nagpurVendor1User.id },
    update: {},
    create: {
      userId: nagpurVendor1User.id,
      businessName: "Ravi Fruits & Vegetables (Nagpur)",
      businessType: "RETAIL_SHOP",
      address: {
        street: "Shop No. 5, Dharampeth",
        city: "Nagpur",
        state: "Maharashtra",
        pincode: "440010",
      },
      city: "Nagpur",
      state: "Maharashtra",
      pincode: "440010",
      latitude: 21.1458,
      longitude: 79.0882,
      gstNumber: "27ABCD1234E1Z1",
      subscriptionPlanId: freePlan.id,
      subscriptionValidTill: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
      subscriptionStartedAt: new Date(),
      isVerified: true,
      hasCredit: false,
    },
  });

  const nagpurVendor2 = await prisma.vendor.upsert({
    where: { userId: nagpurVendor2User.id },
    update: {},
    create: {
      userId: nagpurVendor2User.id,
      businessName: "Priya Fresh Mart (Nagpur)",
      businessType: "RESTAURANT",
      address: {
        street: "Near Kasturchand Park, Sitabuldi",
        city: "Nagpur",
        state: "Maharashtra",
        pincode: "440012",
      },
      city: "Nagpur",
      state: "Maharashtra",
      pincode: "440012",
      latitude: 21.1498,
      longitude: 79.0892,
      gstNumber: "27EFGH5678I1Z2",
      subscriptionPlanId: freePlan.id,
      subscriptionValidTill: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      subscriptionStartedAt: new Date(),
      isVerified: true,
      hasCredit: true,
      creditLimit: 5000000, // ₹50,000
      creditOutstanding: 0,
      creditApprovedAt: new Date(),
      creditTerms: "NET_7",
    },
  });

  console.log("✅ Created 2 Nagpur vendors");

  // Create Nagpur supplier user
  const nagpurSupplierUser = await prisma.user.upsert({
    where: { email: "supplier.nagpur@kissanb2b.com" },
    update: {},
    create: {
      email: "supplier.nagpur@kissanb2b.com",
      name: "Nagpur Mandi Trader",
      phone: "7777888899",
      phoneVerified: new Date(),
      role: "SUPPLIER",
    },
  });

  // Get Nagpur mandi
  const nagpurMandi = await prisma.mandi.findFirst({
    where: { city: "Nagpur" },
  });

  if (!nagpurMandi) {
    throw new Error("Nagpur mandi not found. Please run main seed.ts first.");
  }

  // Create Nagpur supplier
  const nagpurSupplier = await prisma.supplier.upsert({
    where: { userId: nagpurSupplierUser.id },
    update: {},
    create: {
      userId: nagpurSupplierUser.id,
      businessName: "Fresh Vegetables Hub Nagpur",
      type: "MANDI_TRADER",
      gstNumber: "27JKLM9012N1Z3",
      fssaiNumber: "12345678901234",
      mandiId: nagpurMandi.id,
      address: {
        street: "Shop No. 12, Kalamna Market",
        area: "Kalamna",
        city: "Nagpur",
        state: "Maharashtra",
        pincode: "440025",
      },
      city: "Nagpur",
      latitude: 21.1458,
      longitude: 79.0882,
      deliveryRadius: 20,
      minOrderValue: 50000, // ₹500
      isVerified: true,
      isActive: true,
    },
  });

  console.log("✅ Created Nagpur supplier");

  // ============================================
  // PUNE DATA
  // ============================================
  console.log("\n📍 Creating Pune data...");

  // Create Pune vendor users
  const puneVendor1User = await prisma.user.upsert({
    where: { email: "vendor1.pune@kissanb2b.com" },
    update: {},
    create: {
      email: "vendor1.pune@kissanb2b.com",
      name: "Amit Patil",
      phone: "9876543212",
      phoneVerified: new Date(),
      role: "VENDOR",
    },
  });

  const puneVendor2User = await prisma.user.upsert({
    where: { email: "vendor2.pune@kissanb2b.com" },
    update: {},
    create: {
      email: "vendor2.pune@kissanb2b.com",
      name: "Sneha Deshmukh",
      phone: "9876543213",
      phoneVerified: new Date(),
      role: "VENDOR",
    },
  });

  // Create Pune vendor profiles
  const puneVendor1 = await prisma.vendor.upsert({
    where: { userId: puneVendor1User.id },
    update: {},
    create: {
      userId: puneVendor1User.id,
      businessName: "Amit Fresh Vegetables (Pune)",
      businessType: "RETAIL_SHOP",
      address: {
        street: "Shop No. 10, Kothrud",
        city: "Pune",
        state: "Maharashtra",
        pincode: "411038",
      },
      city: "Pune",
      state: "Maharashtra",
      pincode: "411038",
      latitude: 18.5204,
      longitude: 73.8567,
      gstNumber: "27PQRS3456T1Z4",
      subscriptionPlanId: freePlan.id,
      subscriptionValidTill: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      subscriptionStartedAt: new Date(),
      isVerified: true,
      hasCredit: false,
    },
  });

  const puneVendor2 = await prisma.vendor.upsert({
    where: { userId: puneVendor2User.id },
    update: {},
    create: {
      userId: puneVendor2User.id,
      businessName: "Sneha Organic Store (Pune)",
      businessType: "HOTEL",
      address: {
        street: "FC Road, Deccan Gymkhana",
        city: "Pune",
        state: "Maharashtra",
        pincode: "411004",
      },
      city: "Pune",
      state: "Maharashtra",
      pincode: "411004",
      latitude: 18.5196,
      longitude: 73.8478,
      gstNumber: "27UVWX7890Y1Z5",
      subscriptionPlanId: freePlan.id,
      subscriptionValidTill: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      subscriptionStartedAt: new Date(),
      isVerified: true,
      hasCredit: true,
      creditLimit: 7500000, // ₹75,000
      creditOutstanding: 1500000, // ₹15,000 outstanding
      creditApprovedAt: new Date(),
      creditTerms: "NET_7",
    },
  });

  console.log("✅ Created 2 Pune vendors");

  // Create Pune supplier user
  const puneSupplierUser = await prisma.user.upsert({
    where: { email: "supplier.pune@kissanb2b.com" },
    update: {},
    create: {
      email: "supplier.pune@kissanb2b.com",
      name: "Pune Mandi Trader",
      phone: "8888999900",
      phoneVerified: new Date(),
      role: "SUPPLIER",
    },
  });

  // Get Pune mandi
  const puneMandi = await prisma.mandi.findFirst({
    where: { city: "Pune" },
  });

  if (!puneMandi) {
    throw new Error("Pune mandi not found. Please run main seed.ts first.");
  }

  // Create Pune supplier
  const puneSupplier = await prisma.supplier.upsert({
    where: { userId: puneSupplierUser.id },
    update: {},
    create: {
      userId: puneSupplierUser.id,
      businessName: "Market Yard Fresh Produce (Pune)",
      type: "MANDI_TRADER",
      gstNumber: "27ZABC4567D1Z6",
      fssaiNumber: "56789012345678",
      mandiId: puneMandi.id,
      address: {
        street: "Shop No. 25, Market Yard",
        area: "Gultekdi",
        city: "Pune",
        state: "Maharashtra",
        pincode: "411037",
      },
      city: "Pune",
      latitude: 18.5204,
      longitude: 73.8567,
      deliveryRadius: 25,
      minOrderValue: 50000, // ₹500
      isVerified: true,
      isActive: true,
    },
  });

  console.log("✅ Created Pune supplier");

  // ============================================
  // PRODUCTS FOR NAGPUR & PUNE
  // ============================================
  console.log("\n🥬 Creating products...");

  // Get categories
  const categories = await prisma.category.findMany();

  if (categories.length === 0) {
    throw new Error("No categories found. Please run main seed.ts first.");
  }

  // Common products for both cities
  const productData = [
    {
      name: "Tomato",
      nameHindi: "टमाटर",
      slug: "tomato",
      categoryId: categories[0].id,
      basePrice: 3000, // ₹30/kg in paise
      unit: "KG",
      minimumOrder: 5,
      image: "/images/products/tomato.jpg",
      origin: "Maharashtra",
      grade: "A",
    },
    {
      name: "Onion",
      nameHindi: "प्याज",
      slug: "onion",
      categoryId: categories[0].id,
      basePrice: 2500, // ₹25/kg
      unit: "KG",
      minimumOrder: 5,
      image: "/images/products/onion.jpg",
      origin: "Maharashtra",
      grade: "A",
    },
    {
      name: "Potato",
      nameHindi: "आलू",
      slug: "potato",
      categoryId: categories[1]?.id || categories[0].id,
      basePrice: 2000, // ₹20/kg
      unit: "KG",
      minimumOrder: 10,
      image: "/images/products/potato.jpg",
      origin: "Maharashtra",
      grade: "A",
    },
    {
      name: "Cabbage",
      nameHindi: "पत्ता गोभी",
      slug: "cabbage",
      categoryId: categories[0].id,
      basePrice: 1500, // ₹15/kg
      unit: "KG",
      minimumOrder: 5,
      image: "/images/products/cabbage.jpg",
      origin: "Maharashtra",
      grade: "B",
    },
    {
      name: "Cauliflower",
      nameHindi: "फूल गोभी",
      slug: "cauliflower",
      categoryId: categories[0].id,
      basePrice: 2500, // ₹25/kg
      unit: "KG",
      minimumOrder: 5,
      image: "/images/products/cauliflower.jpg",
      origin: "Maharashtra",
      grade: "A",
    },
  ];

  // Create products for Nagpur supplier
  for (const pd of productData) {
    await prisma.product.create({
      data: {
        ...pd,
        slug: `${pd.slug}-nagpur`,
        supplierId: nagpurSupplier.id,
        origin: "Nagpur", // Override with city name
        stockQuantity: 500,
        isActive: true,
        isInStock: true,
        searchTerms: [pd.name.toLowerCase(), pd.nameHindi],
      },
    });
  }

  console.log("✅ Created 5 products for Nagpur supplier");

  // Create products for Pune supplier
  for (const pd of productData) {
    await prisma.product.create({
      data: {
        ...pd,
        slug: `${pd.slug}-pune`,
        supplierId: puneSupplier.id,
        origin: "Pune", // Override with city name
        stockQuantity: 600,
        isActive: true,
        isInStock: true,
        searchTerms: [pd.name.toLowerCase(), pd.nameHindi],
      },
    });
  }

  console.log("✅ Created 5 products for Pune supplier");

  console.log("\n🎉 Nagpur & Pune data seeding completed!");
  console.log("\n📊 Summary:");
  console.log("  • Nagpur: 2 vendors + 1 supplier + 5 products");
  console.log("  • Pune: 2 vendors + 1 supplier + 5 products");
  console.log("\n🔐 Test Credentials:");
  console.log("\nNagpur Vendors:");
  console.log("  1. vendor1.nagpur@kissanb2b.com (Ravi Kumar - Retail Shop)");
  console.log("  2. vendor2.nagpur@kissanb2b.com (Priya Sharma - Restaurant, has credit)");
  console.log("\nPune Vendors:");
  console.log("  1. vendor1.pune@kissanb2b.com (Amit Patil - Retail Shop)");
  console.log("  2. vendor2.pune@kissanb2b.com (Sneha Deshmukh - Hotel, has credit)");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
