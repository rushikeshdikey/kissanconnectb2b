import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    // Test database connection
    await prisma.$connect();

    // Get basic stats
    const [userCount, productCount, orderCount] = await Promise.all([
      prisma.user.count(),
      prisma.product.count(),
      prisma.order.count(),
    ]);

    return NextResponse.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      database: {
        status: "connected",
        stats: {
          users: userCount,
          products: productCount,
          orders: orderCount,
        }
      },
      environment: {
        nodeEnv: process.env.NODE_ENV,
        hasGoogleOAuth: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
        hasNextAuth: !!process.env.NEXTAUTH_SECRET,
      }
    });
  } catch (error) {
    console.error("Health check failed:", error);
    return NextResponse.json({
      status: "error",
      timestamp: new Date().toISOString(),
      database: {
        status: "disconnected",
        error: error instanceof Error ? error.message : String(error)
      }
    }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
