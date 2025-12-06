/**
 * Seed script for Subscription Plans
 *
 * Run with: npx tsx prisma/seed-subscription-plans.ts
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const subscriptionPlans = [
  {
    name: "Free Plan",
    code: "FREE",
    monthlyPrice: 0, // Free
    deliveryFee: 2900, // ₹29 per delivery in paise
    isPriority: false,
    isDefault: true,
    description: "Basic plan with standard delivery fees",
    features: [
      "Standard delivery",
      "₹29 per delivery",
      "Access to all products",
      "Basic support",
    ],
  },
  {
    name: "Standard Plan",
    code: "STANDARD",
    monthlyPrice: 99900, // ₹999/month in paise
    deliveryFee: 1200, // ₹12 per delivery in paise
    isPriority: false,
    isDefault: false,
    description: "Great value for regular orders",
    features: [
      "Reduced delivery fee: ₹12",
      "Save on frequent orders",
      "Priority customer support",
      "Monthly billing",
    ],
  },
  {
    name: "Pro Plan",
    code: "PRO",
    monthlyPrice: 249900, // ₹2,499/month in paise
    deliveryFee: 300, // ₹3 per delivery in paise
    isPriority: false,
    isDefault: false,
    description: "Best for high-volume businesses",
    features: [
      "Minimal delivery fee: ₹3",
      "Maximum savings",
      "Dedicated account manager",
      "Priority order processing",
      "Bulk order discounts",
    ],
  },
  {
    name: "Business Plan",
    code: "BUSINESS",
    monthlyPrice: 499900, // ₹4,999/month in paise
    deliveryFee: 0, // Free delivery
    isPriority: true,
    isDefault: false,
    description: "Premium plan for enterprise clients",
    features: [
      "FREE delivery",
      "Priority fulfillment",
      "Dedicated account manager",
      "Custom pricing options",
      "Advanced analytics",
      "24/7 support",
      "Credit facility eligibility",
    ],
  },
];

async function main() {
  console.log("🌱 Seeding subscription plans...\\n");

  try {
    for (const plan of subscriptionPlans) {
      // Upsert to avoid duplicates
      const result = await prisma.subscriptionPlan.upsert({
        where: { code: plan.code },
        update: plan,
        create: plan,
      });

      console.log(`✅ ${result.name} (${result.code})`);
      console.log(`   Monthly: ₹${result.monthlyPrice / 100}`);
      console.log(`   Delivery fee: ₹${result.deliveryFee / 100}`);
      console.log(`   Features: ${result.features.length}`);
      console.log();
    }

    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("✨ Subscription plans seeded successfully!");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\\n");

    // Display summary
    const totalPlans = await prisma.subscriptionPlan.count();
    console.log(`📊 Total plans in database: ${totalPlans}`);

    const defaultPlan = await prisma.subscriptionPlan.findFirst({
      where: { isDefault: true },
    });
    console.log(`🎯 Default plan: ${defaultPlan?.name} (${defaultPlan?.code})`);

  } catch (error) {
    console.error("❌ Error seeding subscription plans:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .then(() => {
    console.log("\\n✅ Script completed successfully!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\\n❌ Script failed:", error);
    process.exit(1);
  });
