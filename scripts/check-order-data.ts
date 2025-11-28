import { PrismaClient } from "@prisma/client";
import * as dotenv from "dotenv";
import * as path from "path";

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const prisma = new PrismaClient();

async function checkOrderData() {
  try {
    console.log("🔍 Checking Order and Product Data...\n");

    // Check the latest order
    const latestOrder = await prisma.order.findFirst({
      orderBy: { createdAt: "desc" },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                supplierId: true,
              },
            },
          },
        },
        supplier: {
          select: {
            id: true,
            businessName: true,
            user: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!latestOrder) {
      console.log("❌ No orders found in database");
      return;
    }

    console.log("📦 Latest Order Details:");
    console.log("Order Number:", latestOrder.orderNumber);
    console.log("Order ID:", latestOrder.id);
    console.log("Supplier ID:", latestOrder.supplierId);
    console.log("Status:", latestOrder.status);
    console.log("\n");

    if (latestOrder.supplier) {
      console.log("✅ Order IS assigned to supplier:");
      console.log("  Supplier Name:", latestOrder.supplier.businessName);
      console.log("  Supplier Owner:", latestOrder.supplier.user.name);
      console.log("  Supplier Email:", latestOrder.supplier.user.email);
    } else {
      console.log("❌ Order is NOT assigned to any supplier!");
    }

    console.log("\n📦 Order Items:");
    latestOrder.items.forEach((item, index) => {
      console.log(`\n  ${index + 1}. ${item.product.name}`);
      console.log(`     Product ID: ${item.product.id}`);
      console.log(`     Supplier ID: ${item.product.supplierId || "❌ NOT ASSIGNED"}`);
    });

    // Check all suppliers
    console.log("\n\n👥 All Suppliers in Database:");
    const suppliers = await prisma.supplier.findMany({
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        _count: {
          select: {
            products: true,
            orders: true,
          },
        },
      },
    });

    if (suppliers.length === 0) {
      console.log("❌ No suppliers found! You need to register as a supplier first.");
    } else {
      suppliers.forEach((supplier, index) => {
        console.log(`\n  ${index + 1}. ${supplier.businessName}`);
        console.log(`     Owner: ${supplier.user.name}`);
        console.log(`     Email: ${supplier.user.email}`);
        console.log(`     Products: ${supplier._count.products}`);
        console.log(`     Orders: ${supplier._count.orders}`);
        console.log(`     Supplier ID: ${supplier.id}`);
      });
    }

    // Check products without supplier
    const productsWithoutSupplier = await prisma.product.count({
      where: {
        supplierId: null,
      },
    });

    console.log("\n\n📊 Summary:");
    console.log(`Total Products without Supplier: ${productsWithoutSupplier}`);

    if (productsWithoutSupplier > 0) {
      console.log("\n⚠️  ISSUE FOUND: Products exist without suppliers!");
      console.log("   These products need to be assigned to a supplier.");
      console.log("   Run: pnpm assign-products-to-supplier");
    }
  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

checkOrderData();
