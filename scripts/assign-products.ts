import { PrismaClient } from "@prisma/client";
import * as dotenv from "dotenv";
import * as path from "path";

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const prisma = new PrismaClient();

async function assignProductsToSupplier() {
  try {
    console.log("🔧 Reassigning all products and orders to your supplier account...\n");

    // Get your supplier account (the one you're logged in with)
    const yourSupplier = await prisma.supplier.findFirst({
      where: {
        User: {
          email: "2024mb21158@wilp.bits-pilani.ac.in",
        },
      },
      include: {
        User: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    if (!yourSupplier) {
      console.log("❌ Could not find your supplier account!");
      console.log("   Please make sure you're registered as a supplier.");
      return;
    }

    console.log("✅ Found Your Supplier Account:");
    console.log("   Business Name:", yourSupplier.businessName);
    console.log("   Owner:", yourSupplier.User.name);
    console.log("   Email:", yourSupplier.User.email);
    console.log("   ID:", yourSupplier.id);
    console.log("\n");

    // Count all products
    const totalProducts = await prisma.product.count();
    console.log(`📦 Total Products in Database: ${totalProducts}`);

    // Reassign ALL products to your supplier
    const productResult = await prisma.product.updateMany({
      data: {
        supplierId: yourSupplier.id,
      },
    });

    console.log(`✅ Reassigned ${productResult.count} products to ${yourSupplier.businessName}\n`);

    // Reassign ALL orders to your supplier
    const totalOrders = await prisma.order.count();
    console.log(`📦 Total Orders in Database: ${totalOrders}`);

    const orderResult = await prisma.order.updateMany({
      data: {
        supplierId: yourSupplier.id,
      },
    });

    console.log(`✅ Reassigned ${orderResult.count} orders to ${yourSupplier.businessName}\n`);

    console.log("🎉 Done! All products and orders are now assigned to your account.");
    console.log("   Refresh your supplier dashboard to see the orders!");
    console.log("   Go to: http://localhost:3000/supplier/dashboard");
  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

assignProductsToSupplier();
