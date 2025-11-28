import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function createAdmin() {
  try {
    // Admin credentials
    const adminEmail = "admin@kissanb2b.com";
    const adminName = "Admin";

    // Check if admin already exists
    const existingAdmin = await prisma.user.findUnique({
      where: { email: adminEmail },
    });

    if (existingAdmin) {
      console.log("✅ Admin user already exists!");
      console.log("Email:", adminEmail);
      console.log("\nYou can login with Google using this email.");
      return;
    }

    // Create admin user
    const admin = await prisma.user.create({
      data: {
        email: adminEmail,
        name: adminName,
        role: "ADMIN",
        emailVerified: new Date(),
      },
    });

    console.log("✅ Admin user created successfully!");
    console.log("\n📧 Email:", adminEmail);
    console.log("👤 Name:", adminName);
    console.log("🔑 Role: ADMIN");
    console.log("\n⚠️  IMPORTANT: You need to login with Google using this email address.");
    console.log("   Make sure you have a Google account with email:", adminEmail);
    console.log("\n🌐 Admin Portal: http://localhost:3000/admin/dashboard");
  } catch (error) {
    console.error("❌ Error creating admin user:", error);
  } finally {
    await prisma.$disconnect();
  }
}

createAdmin();
