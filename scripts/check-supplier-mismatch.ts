import { PrismaClient } from "@prisma/client";
import * as dotenv from "dotenv";
import * as path from "path";

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const prisma = new PrismaClient();

async function checkSupplierMismatch() {
  try {
    console.log("🔍 Checking Supplier and Order Data...\n");

    // Get all suppliers
    const suppliers = await prisma.supplier.findMany({
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    console.log(`📊 Total Suppliers: ${suppliers.length}\n`);
    suppliers.forEach((supplier, index) => {
      console.log(`${index + 1}. ${supplier.businessName}`);
      console.log(`   Owner: ${supplier.user.name}`);
      console.log(`   Email: ${supplier.user.email}`);
      console.log(`   ID: ${supplier.id}\n`);
    });

    // Get the latest order
    const latestOrder = await prisma.order.findFirst({
      orderBy: { createdAt: "desc" },
      include: {
        supplier: {
          include: {
            user: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
        items: {
          include: {
            product: {
              select: {
                name: true,
                supplierId: true,
              },
            },
          },
        },
      },
    });

    if (!latestOrder) {
      console.log("❌ No orders found");
      return;
    }

    console.log("📦 Latest Order:");
    console.log(`   Order Number: ${latestOrder.orderNumber}`);
    console.log(`   Status: ${latestOrder.status}`);
    console.log(`   Assigned to Supplier: ${latestOrder.supplier.businessName}`);
    console.log(`   Supplier Email: ${latestOrder.supplier.user.email}`);
    console.log(`   Supplier ID: ${latestOrder.supplierId}\n`);

    console.log("📦 Order Items:");
    latestOrder.items.forEach((item) => {
      console.log(`   - ${item.product.name} (Supplier: ${item.product.supplierId})`);
    });

    console.log("\n\n💡 SOLUTION:");
    console.log("   To see this order, you need to login with:");
    console.log(`   ✅ Email: ${latestOrder.supplier.user.email}`);
    console.log(`   (Login with Google using this email)\n`);

    console.log("   OR reassign all products to your current supplier account.");
  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

checkSupplierMismatch();
