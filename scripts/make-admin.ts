// scripts/make-admin.ts
// Run with: pnpm tsx scripts/make-admin.ts <email>
import { PrismaClient } from "@prisma/client";
import * as dotenv from "dotenv";
import * as path from "path";

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const prisma = new PrismaClient();

async function makeAdmin(email: string) {
  try {
    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      console.error(`❌ User not found with email: ${email}`);
      console.log("\n💡 Available users:");
      const allUsers = await prisma.user.findMany({
        select: { email: true, role: true },
      });
      allUsers.forEach((u) => {
        console.log(`   - ${u.email} (${u.role})`);
      });
      process.exit(1);
    }

    if (user.role === "ADMIN") {
      console.log(`✅ User ${email} is already an admin!`);
      process.exit(0);
    }

    // Update user role to ADMIN
    await prisma.user.update({
      where: { email },
      data: { role: "ADMIN" },
    });

    console.log(`✅ Successfully promoted ${email} to ADMIN!`);
    console.log(`\n🎯 You can now access the admin portal at:`);
    console.log(`   http://localhost:3000/admin/dashboard`);
    console.log(`\n⚠️  Important: Log out and log back in for changes to take effect!`);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Get email from command line
const email = process.argv[2];

if (!email) {
  console.error("❌ Please provide an email address");
  console.log("\nUsage: pnpm tsx scripts/make-admin.ts <email>");
  console.log("Example: pnpm tsx scripts/make-admin.ts user@example.com");
  process.exit(1);
}

makeAdmin(email);
