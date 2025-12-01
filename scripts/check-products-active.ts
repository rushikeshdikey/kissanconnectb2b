import { PrismaClient } from "@prisma/client";
import * as dotenv from "dotenv";
import * as path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const prisma = new PrismaClient();

async function checkProductsActive() {
  try {
    console.log("🔍 Checking Product Active Status...\n");

    const allProducts = await prisma.product.findMany({
      select: {
        id: true,
        name: true,
        isActive: true,
        isInStock: true,
        supplierId: true,
      },
    });

    console.log(`📊 Total products: ${allProducts.length}\n`);

    allProducts.forEach((p, i) => {
      console.log(`${i + 1}. ${p.name}`);
      console.log(`   isActive: ${p.isActive}`);
      console.log(`   isInStock: ${p.isInStock}`);
      console.log(`   supplierId: ${p.supplierId}\n`);
    });

    const activeProducts = allProducts.filter((p) => p.isActive);
    const inStockProducts = allProducts.filter((p) => p.isInStock);
    const activeAndInStock = allProducts.filter((p) => p.isActive && p.isInStock);

    console.log(`\n📈 Summary:`);
    console.log(`   Active products: ${activeProducts.length}`);
    console.log(`   In stock products: ${inStockProducts.length}`);
    console.log(`   Active AND in stock: ${activeAndInStock.length}`);
  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

checkProductsActive();
