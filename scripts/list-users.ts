// scripts/list-users.ts
import { PrismaClient } from "@prisma/client";
import * as dotenv from "dotenv";
import * as path from "path";

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const prisma = new PrismaClient();

async function listUsers() {
  try {
    const users = await prisma.user.findMany({
      select: {
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    console.log(`\n📋 All Users (${users.length} total):\n`);

    users.forEach((user, index) => {
      const roleEmoji = user.role === "ADMIN" ? "👑" : user.role === "SUPPLIER" ? "🚚" : "🏪";
      console.log(`${index + 1}. ${roleEmoji} ${user.email || "No email"}`);
      console.log(`   Name: ${user.name || "Not set"}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Joined: ${user.createdAt.toLocaleDateString()}`);
      console.log("");
    });

    console.log(`\n💡 To make a user an admin, run:`);
    console.log(`   pnpm tsx scripts/make-admin.ts <email>\n`);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

listUsers();
