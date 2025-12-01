import { PrismaClient } from "@prisma/client";
import * as dotenv from "dotenv";
import * as path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const prisma = new PrismaClient();

async function checkImageUrls() {
  try {
    console.log("🔍 Checking Product Image URLs...\n");

    const products = await prisma.product.findMany({
      select: {
        id: true,
        name: true,
        image: true,
      },
    });

    console.log(`📊 Total products: ${products.length}\n`);

    products.forEach((p, i) => {
      console.log(`${i + 1}. ${p.name}`);
      console.log(`   Image: ${p.image}\n`);
    });

    // Check for common issues
    const invalidUrls = products.filter((p) => {
      const img = p.image || "";
      return (
        !img.startsWith("http://") &&
        !img.startsWith("https://") &&
        !img.startsWith("/")
      );
    });

    const emptyImages = products.filter((p) => !p.image);

    console.log(`\n📈 Summary:`);
    console.log(`   Total products: ${products.length}`);
    console.log(`   Products with empty images: ${emptyImages.length}`);
    console.log(`   Products with invalid URLs: ${invalidUrls.length}`);

    if (invalidUrls.length > 0) {
      console.log(`\n⚠️  Invalid Image URLs:`);
      invalidUrls.forEach((p) => {
        console.log(`   - ${p.name}: "${p.image}"`);
      });
    }
  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

checkImageUrls();
