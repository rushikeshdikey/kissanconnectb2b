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
        OrderItem: {
          include: {
            Product: {
              select: {
                id: true,
                name: true,
                supplierId: true,
              },
            },
          },
        },
        Supplier: {
          select: {
            id: true,
            businessName: true,
            User: {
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

    if (latestOrder.Supplier) {
      console.log("✅ Order IS assigned to supplier:");
      console.log("  Supplier Name:", latestOrder.Supplier.businessName);
      console.log("  Supplier Owner:", latestOrder.Supplier.User.name);
      console.log("  Supplier Email:", latestOrder.Supplier.User.email);
    } else {
      console.log("❌ Order is NOT assigned to any supplier!");
    }

    console.log("\n📦 Order Items:");
    latestOrder.OrderItem.forEach((item, index) => {
      console.log(`\n  ${index + 1}. ${item.Product.name}`);
      console.log(`     Product ID: ${item.Product.id}`);
      console.log(`     Supplier ID: ${item.Product.supplierId || "❌ NOT ASSIGNED"}`);
    });

    // Check all suppliers
    console.log("\n\n👥 All Suppliers in Database:");
    const suppliers = await prisma.supplier.findMany({
      include: {
        User: {
          select: {
            name: true,
            email: true,
          },
        },
        _count: {
          select: {
            Product: true,
            Order: true,
          },
        },
      },
    });

    if (suppliers.length === 0) {
      console.log("❌ No suppliers found! You need to register as a supplier first.");
    } else {
      suppliers.forEach((supplier, index) => {
        console.log(`\n  ${index + 1}. ${supplier.businessName}`);
        console.log(`     Owner: ${supplier.User.name}`);
        console.log(`     Email: ${supplier.User.email}`);
        console.log(`     Products: ${supplier._count.Product}`);
        console.log(`     Orders: ${supplier._count.Order}`);
        console.log(`     Supplier ID: ${supplier.id}`);
      });
    }

    // Check products count
    const totalProducts = await prisma.product.count();

    console.log("\n\n📊 Summary:");
    console.log(`Total Products: ${totalProducts}`);

    if (totalProducts === 0) {
      console.log("\n⚠️  ISSUE FOUND: No products exist in the database!");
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
