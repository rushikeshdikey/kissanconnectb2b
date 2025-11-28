import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...");

  // Create a test supplier user
  const supplierUser = await prisma.user.upsert({
    where: { email: "supplier@kissanb2b.com" },
    update: {},
    create: {
      email: "supplier@kissanb2b.com",
      name: "Mumbai Mandi Supplier",
      phone: "9876543210",
      phoneVerified: new Date(),
      role: "SUPPLIER",
    },
  });

  console.log("✅ Created supplier user");

  // Create Mandis
  const nagpurMandi = await prisma.mandi.upsert({
    where: { id: "mandi-nagpur" },
    update: {},
    create: {
      id: "mandi-nagpur",
      name: "Kalamna Market",
      city: "Nagpur",
      state: "Maharashtra",
      location: {
        lat: 21.1458,
        lng: 79.0882,
        address: "Kalamna Market, Nagpur, Maharashtra 440025",
      },
    },
  });

  const puneMandi = await prisma.mandi.upsert({
    where: { id: "mandi-pune" },
    update: {},
    create: {
      id: "mandi-pune",
      name: "Market Yard Mandi",
      city: "Pune",
      state: "Maharashtra",
      location: {
        lat: 18.5204,
        lng: 73.8567,
        address: "Market Yard, Pune, Maharashtra 411037",
      },
    },
  });

  console.log("✅ Created 2 mandis (Nagpur & Pune)");

  // Create Nagpur Supplier
  const nagpurSupplier = await prisma.supplier.upsert({
    where: { userId: supplierUser.id },
    update: {},
    create: {
      userId: supplierUser.id,
      businessName: "Fresh Vegetables Hub Nagpur",
      type: "MANDI_TRADER",
      gstNumber: "27ABCDE1234F1Z5",
      fssaiNumber: "12345678901234",
      mandiId: nagpurMandi.id,
      address: {
        street: "Shop No. 12, Kalamna Market",
        area: "Kalamna",
        city: "Nagpur",
        state: "Maharashtra",
        pincode: "440025",
      },
      deliveryRadius: 20,
      minOrderValue: 50000, // ₹500
      isVerified: true,
      isActive: true,
    },
  });

  console.log("✅ Created Nagpur supplier profile");

  // Create Categories
  const categories = [
    {
      id: "cat-1",
      name: "Leafy Vegetables",
      nameHindi: "पत्तेदार सब्जियां",
      slug: "leafy-vegetables",
      description: "Fresh leafy greens",
      sortOrder: 1,
    },
    {
      id: "cat-2",
      name: "Root Vegetables",
      nameHindi: "जड़ वाली सब्जियां",
      slug: "root-vegetables",
      description: "Root and tuber vegetables",
      sortOrder: 2,
    },
    {
      id: "cat-3",
      name: "Fruits & Berries",
      nameHindi: "फल और बेरीज",
      slug: "fruits-berries",
      description: "Fresh fruits and berries",
      sortOrder: 3,
    },
    {
      id: "cat-4",
      name: "Seasonal Vegetables",
      nameHindi: "मौसमी सब्जियां",
      slug: "seasonal-vegetables",
      description: "Fresh seasonal produce",
      sortOrder: 4,
    },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { id: cat.id },
      update: {},
      create: cat,
    });
  }

  console.log("✅ Created categories");

  // Create Products
  const products = [
    // Leafy Vegetables
    {
      name: "Spinach",
      nameHindi: "पालक",
      nameLocal: "Palak",
      slug: "spinach-palak",
      description: "Fresh green spinach leaves, rich in iron and vitamins",
      categoryId: "cat-1",
      image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400",
      images: [],
      basePrice: 4000, // ₹40/kg
      unit: "KG",
      minimumOrder: 1,
      stockQuantity: 100,
      isInStock: true,
      grade: "A",
      origin: "Nagpur",
      supplierId: nagpurSupplier.id,
      searchTerms: ["spinach", "palak", "पालक", "leafy", "green"],
      isActive: true,
    },
    {
      name: "Coriander Leaves",
      nameHindi: "धनिया पत्ती",
      nameLocal: "Dhania",
      slug: "coriander-leaves",
      description: "Fresh coriander leaves for garnishing and cooking",
      categoryId: "cat-1",
      image: "https://images.unsplash.com/photo-1598030486057-22ffc144a990?w=400",
      images: [],
      basePrice: 6000, // ₹60/kg
      unit: "KG",
      minimumOrder: 1,
      stockQuantity: 50,
      isInStock: true,
      grade: "A",
      origin: "Nashik",
      supplierId: nagpurSupplier.id,
      searchTerms: ["coriander", "dhania", "धनिया", "cilantro"],
      isActive: true,
    },
    {
      name: "Fenugreek Leaves",
      nameHindi: "मेथी",
      nameLocal: "Methi",
      slug: "fenugreek-leaves",
      description: "Fresh methi leaves with unique aroma",
      categoryId: "cat-1",
      image: "https://images.unsplash.com/photo-1598030486057-191e28faabd0?w=400",
      images: [],
      basePrice: 5000, // ₹50/kg
      unit: "KG",
      minimumOrder: 1,
      stockQuantity: 30,
      isInStock: true,
      grade: "B",
      origin: "Nagpur",
      supplierId: nagpurSupplier.id,
      searchTerms: ["fenugreek", "methi", "मेथी", "leaves"],
      isActive: true,
    },
    // Root Vegetables
    {
      name: "Potato",
      nameHindi: "आलू",
      nameLocal: "Aloo",
      slug: "potato-aloo",
      description: "Fresh potatoes, perfect for all types of cooking",
      categoryId: "cat-2",
      image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400",
      images: [],
      basePrice: 3000, // ₹30/kg
      unit: "KG",
      minimumOrder: 5,
      stockQuantity: 500,
      isInStock: true,
      grade: "A",
      origin: "Maharashtra",
      supplierId: nagpurSupplier.id,
      searchTerms: ["potato", "aloo", "आलू", "batata"],
      isActive: true,
    },
    {
      name: "Onion",
      nameHindi: "प्याज",
      nameLocal: "Pyaz",
      slug: "onion-pyaz",
      description: "Fresh red onions from Nashik",
      categoryId: "cat-2",
      image: "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=400",
      images: [],
      basePrice: 4500, // ₹45/kg
      unit: "KG",
      minimumOrder: 5,
      stockQuantity: 300,
      isInStock: true,
      grade: "A",
      origin: "Nashik",
      supplierId: nagpurSupplier.id,
      searchTerms: ["onion", "pyaz", "प्याज", "kanda"],
      isActive: true,
    },
    {
      name: "Carrot",
      nameHindi: "गाजर",
      nameLocal: "Gajar",
      slug: "carrot-gajar",
      description: "Fresh orange carrots, crunchy and sweet",
      categoryId: "cat-2",
      image: "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400",
      images: [],
      basePrice: 5500, // ₹55/kg
      unit: "KG",
      minimumOrder: 2,
      stockQuantity: 150,
      isInStock: true,
      grade: "A",
      origin: "Nagpur",
      supplierId: nagpurSupplier.id,
      searchTerms: ["carrot", "gajar", "गाजर"],
      isActive: true,
    },
    // Seasonal Vegetables
    {
      name: "Tomato",
      nameHindi: "टमाटर",
      nameLocal: "Tamatar",
      slug: "tomato-tamatar",
      description: "Fresh red tomatoes, perfect for cooking and salads",
      categoryId: "cat-4",
      image: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400",
      images: [],
      basePrice: 6000, // ₹60/kg
      unit: "KG",
      minimumOrder: 3,
      stockQuantity: 200,
      isInStock: true,
      grade: "A",
      origin: "Nagpur",
      supplierId: nagpurSupplier.id,
      searchTerms: ["tomato", "tamatar", "टमाटर"],
      isActive: true,
    },
    {
      name: "Capsicum (Bell Pepper)",
      nameHindi: "शिमला मिर्च",
      nameLocal: "Shimla Mirch",
      slug: "capsicum-bell-pepper",
      description: "Fresh green capsicum, crunchy and flavorful",
      categoryId: "cat-4",
      image: "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400",
      images: [],
      basePrice: 8000, // ₹80/kg
      unit: "KG",
      minimumOrder: 1,
      stockQuantity: 80,
      isInStock: true,
      grade: "A",
      origin: "Nashik",
      supplierId: nagpurSupplier.id,
      searchTerms: ["capsicum", "bell pepper", "shimla mirch", "शिमला मिर्च"],
      isActive: true,
    },
    {
      name: "Cauliflower",
      nameHindi: "फूलगोभी",
      nameLocal: "Phoolgobi",
      slug: "cauliflower",
      description: "Fresh white cauliflower heads",
      categoryId: "cat-4",
      image: "https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?w=400",
      images: [],
      basePrice: 7000, // ₹70/kg
      unit: "KG",
      minimumOrder: 1,
      stockQuantity: 60,
      isInStock: true,
      grade: "B",
      origin: "Nagpur",
      supplierId: nagpurSupplier.id,
      searchTerms: ["cauliflower", "phoolgobi", "फूलगोभी"],
      isActive: true,
    },
    {
      name: "Cabbage",
      nameHindi: "पत्तागोभी",
      nameLocal: "Pattagobi",
      slug: "cabbage",
      description: "Fresh green cabbage, perfect for salads and cooking",
      categoryId: "cat-4",
      image: "https://images.unsplash.com/photo-1594282696760-0b0a8b7e8af8?w=400",
      images: [],
      basePrice: 4000, // ₹40/kg
      unit: "KG",
      minimumOrder: 2,
      stockQuantity: 100,
      isInStock: true,
      grade: "A",
      origin: "Nagpur",
      supplierId: nagpurSupplier.id,
      searchTerms: ["cabbage", "pattagobi", "पत्तागोभी", "bandh gobi"],
      isActive: true,
    },
    {
      name: "Cucumber",
      nameHindi: "खीरा",
      nameLocal: "Kheera",
      slug: "cucumber",
      description: "Fresh green cucumbers, crispy and refreshing",
      categoryId: "cat-4",
      image: "https://images.unsplash.com/photo-1604977042946-1eecc30f269e?w=400",
      images: [],
      basePrice: 3500, // ₹35/kg
      unit: "KG",
      minimumOrder: 2,
      stockQuantity: 120,
      isInStock: true,
      grade: "A",
      origin: "Nagpur",
      supplierId: nagpurSupplier.id,
      searchTerms: ["cucumber", "kheera", "खीरा", "kakdi"],
      isActive: true,
    },
    {
      name: "Lady Finger (Okra)",
      nameHindi: "भिंडी",
      nameLocal: "Bhindi",
      slug: "lady-finger-okra",
      description: "Fresh tender bhindi, perfect for frying",
      categoryId: "cat-4",
      image: "https://images.unsplash.com/photo-1599806270844-7cfd3e7c0bf9?w=400",
      images: [],
      basePrice: 6500, // ₹65/kg
      unit: "KG",
      minimumOrder: 1,
      stockQuantity: 70,
      isInStock: true,
      grade: "A",
      origin: "Nagpur",
      supplierId: nagpurSupplier.id,
      searchTerms: ["lady finger", "okra", "bhindi", "भिंडी"],
      isActive: true,
    },
    // More Seasonal Vegetables
    {
      name: "Green Beans",
      nameHindi: "हरी फलियां",
      nameLocal: "Hari Phali",
      slug: "green-beans",
      description: "Fresh green beans, tender and crunchy",
      categoryId: "cat-4",
      image: "https://images.unsplash.com/photo-1599377671118-186c94ad5c1d?w=400",
      images: [],
      basePrice: 5500, // ₹55/kg
      unit: "KG",
      minimumOrder: 2,
      stockQuantity: 80,
      isInStock: true,
      grade: "A",
      origin: "Nagpur",
      supplierId: nagpurSupplier.id,
      searchTerms: ["green beans", "hari phali", "हरी फलियां", "beans"],
      isActive: true,
    },
    {
      name: "Brinjal (Eggplant)",
      nameHindi: "बैंगन",
      nameLocal: "Baingan",
      slug: "brinjal-eggplant",
      description: "Fresh purple brinjal, perfect for curries",
      categoryId: "cat-4",
      image: "https://images.unsplash.com/photo-1623238194661-02cf3b67a9d7?w=400",
      images: [],
      basePrice: 4500, // ₹45/kg
      unit: "KG",
      minimumOrder: 2,
      stockQuantity: 100,
      isInStock: true,
      grade: "A",
      origin: "Nagpur",
      supplierId: nagpurSupplier.id,
      searchTerms: ["brinjal", "eggplant", "baingan", "बैंगन"],
      isActive: true,
    },
    {
      name: "Bitter Gourd",
      nameHindi: "करेला",
      nameLocal: "Karela",
      slug: "bitter-gourd",
      description: "Fresh bitter gourd, rich in nutrients",
      categoryId: "cat-4",
      image: "https://images.unsplash.com/photo-1607531999848-91d8fa541781?w=400",
      images: [],
      basePrice: 6000, // ₹60/kg
      unit: "KG",
      minimumOrder: 1,
      stockQuantity: 50,
      isInStock: true,
      grade: "B",
      origin: "Nagpur",
      supplierId: nagpurSupplier.id,
      searchTerms: ["bitter gourd", "karela", "करेला", "bitter melon"],
      isActive: true,
    },
    {
      name: "Bottle Gourd",
      nameHindi: "लौकी",
      nameLocal: "Lauki",
      slug: "bottle-gourd",
      description: "Fresh bottle gourd, light green and tender",
      categoryId: "cat-4",
      image: "https://images.unsplash.com/photo-1625650122334-f15b06f88aa6?w=400",
      images: [],
      basePrice: 3500, // ₹35/kg
      unit: "KG",
      minimumOrder: 2,
      stockQuantity: 90,
      isInStock: true,
      grade: "A",
      origin: "Nagpur",
      supplierId: nagpurSupplier.id,
      searchTerms: ["bottle gourd", "lauki", "लौकी", "calabash"],
      isActive: true,
    },
    {
      name: "Ridge Gourd",
      nameHindi: "तोरी",
      nameLocal: "Tori",
      slug: "ridge-gourd",
      description: "Fresh ridge gourd with tender skin",
      categoryId: "cat-4",
      image: "https://images.unsplash.com/photo-1608512004756-0f67f98dd80c?w=400",
      images: [],
      basePrice: 4000, // ₹40/kg
      unit: "KG",
      minimumOrder: 2,
      stockQuantity: 60,
      isInStock: true,
      grade: "A",
      origin: "Nagpur",
      supplierId: nagpurSupplier.id,
      searchTerms: ["ridge gourd", "tori", "तोरी", "luffa"],
      isActive: true,
    },
    {
      name: "Pumpkin",
      nameHindi: "कद्दू",
      nameLocal: "Kaddu",
      slug: "pumpkin",
      description: "Fresh orange pumpkin, sweet and nutritious",
      categoryId: "cat-4",
      image: "https://images.unsplash.com/photo-1570586437263-ab629fccc818?w=400",
      images: [],
      basePrice: 3000, // ₹30/kg
      unit: "KG",
      minimumOrder: 5,
      stockQuantity: 150,
      isInStock: true,
      grade: "A",
      origin: "Nagpur",
      supplierId: nagpurSupplier.id,
      searchTerms: ["pumpkin", "kaddu", "कद्दू", "squash"],
      isActive: true,
    },
    // Fruits
    {
      name: "Orange (Nagpur Orange)",
      nameHindi: "संतरा",
      nameLocal: "Santra",
      slug: "nagpur-orange",
      description: "Famous Nagpur oranges, sweet and juicy",
      categoryId: "cat-3",
      image: "https://images.unsplash.com/photo-1580052614034-c55d20bfee3b?w=400",
      images: [],
      basePrice: 8000, // ₹80/kg
      unit: "KG",
      minimumOrder: 5,
      stockQuantity: 200,
      isInStock: true,
      grade: "A",
      origin: "Nagpur",
      supplierId: nagpurSupplier.id,
      searchTerms: ["orange", "santra", "संतरा", "nagpur orange"],
      isActive: true,
    },
    {
      name: "Banana",
      nameHindi: "केला",
      nameLocal: "Kela",
      slug: "banana",
      description: "Fresh ripe bananas, rich in potassium",
      categoryId: "cat-3",
      image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400",
      images: [],
      basePrice: 5000, // ₹50/dozen
      unit: "DOZEN",
      minimumOrder: 2,
      stockQuantity: 100,
      isInStock: true,
      grade: "A",
      origin: "Nagpur",
      supplierId: nagpurSupplier.id,
      searchTerms: ["banana", "kela", "केला"],
      isActive: true,
    },
    {
      name: "Pomegranate",
      nameHindi: "अनार",
      nameLocal: "Anar",
      slug: "pomegranate",
      description: "Fresh pomegranates with ruby red seeds",
      categoryId: "cat-3",
      image: "https://images.unsplash.com/photo-1590668619799-f3d76f34d8c7?w=400",
      images: [],
      basePrice: 12000, // ₹120/kg
      unit: "KG",
      minimumOrder: 2,
      stockQuantity: 80,
      isInStock: true,
      grade: "A",
      origin: "Nagpur",
      supplierId: nagpurSupplier.id,
      searchTerms: ["pomegranate", "anar", "अनार"],
      isActive: true,
    },
    {
      name: "Grapes",
      nameHindi: "अंगूर",
      nameLocal: "Angoor",
      slug: "grapes",
      description: "Fresh green grapes, sweet and seedless",
      categoryId: "cat-3",
      image: "https://images.unsplash.com/photo-1599819177686-c7f326f3fa5e?w=400",
      images: [],
      basePrice: 10000, // ₹100/kg
      unit: "KG",
      minimumOrder: 2,
      stockQuantity: 60,
      isInStock: true,
      grade: "A",
      origin: "Nashik",
      supplierId: nagpurSupplier.id,
      searchTerms: ["grapes", "angoor", "अंगूर"],
      isActive: true,
    },
  ];

  // @ts-ignore - Unit enum values are correctly typed as strings in seed data
  for (const product of products) {
    await prisma.product.create({
      data: product as any,
    });
  }

  console.log("✅ Created 22 sample products");

  console.log("🎉 Database seed completed successfully!");
  console.log("\n📊 Summary:");
  console.log("- 1 Supplier user");
  console.log("- 2 Mandis (Nagpur & Pune)");
  console.log("- 1 Supplier profile (Nagpur)");
  console.log("- 4 Categories");
  console.log("- 22 Products (Vegetables & Fruits)");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
