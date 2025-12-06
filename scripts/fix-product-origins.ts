/**
 * Script to update product origins to match supplier city
 *
 * Run with: npx tsx scripts/fix-product-origins.ts
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🔧 Fixing product origins to match supplier cities...\n");

  try {
    // Get all products with their suppliers
    const products = await prisma.product.findMany({
      include: {
        Supplier: {
          select: {
            id: true,
            businessName: true,
            city: true,
          },
        },
      },
    });

    console.log(`Found ${products.length} products\n`);

    let updatedCount = 0;

    for (const product of products) {
      if (!product.Supplier.city) {
        console.log(`⚠️  Skipping ${product.name} - Supplier has no city`);
        continue;
      }

      if (product.origin === product.Supplier.city) {
        console.log(`✓ ${product.name} - Already correct (${product.origin})`);
        continue;
      }

      console.log(`📝 Updating ${product.name}:`);
      console.log(`   From: ${product.origin || "null"} → To: ${product.Supplier.city}`);

      await prisma.product.update({
        where: { id: product.id },
        data: { origin: product.Supplier.city },
      });

      updatedCount++;
    }

    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("✅ Product origins updated!");
    console.log(`   Total products: ${products.length}`);
    console.log(`   Updated: ${updatedCount}`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    // Show current distribution
    const distribution = await prisma.product.groupBy({
      by: ["origin"],
      _count: {
        origin: true,
      },
    });

    console.log("📊 Product Origin Distribution:");
    distribution.forEach((item) => {
      console.log(`   ${item.origin}: ${item._count.origin} product(s)`);
    });

  } catch (error) {
    console.error("❌ Error fixing product origins:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .then(() => {
    console.log("\n✨ Script completed successfully!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Script failed:", error);
    process.exit(1);
  });
