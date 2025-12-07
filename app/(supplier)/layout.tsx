"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  BarChart3,
  DollarSign,
  LogOut,
  Menu
} from "lucide-react";
import { signOut } from "next-auth/react";

export default function SupplierLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated" && session?.user?.role !== "SUPPLIER") {
      router.push("/");
    }
  }, [status, session, router]);

  if (status === "loading") {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!session || session.user.role !== "SUPPLIER") {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <nav className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <img src="/logo.svg" alt="VEEGIE" className="h-20 w-auto" />
              <span className="text-sm text-gray-500 ml-2">Supplier Portal</span>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600 hidden sm:block">
                Welcome, {session.user.name}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => signOut({ callbackUrl: "/login" })}
              >
                <LogOut className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex">
        {/* Sidebar Navigation - Desktop */}
        <aside className="hidden lg:block w-64 bg-white border-r min-h-[calc(100vh-64px)] sticky top-16">
          <nav className="p-4 space-y-2">
            <Link
              href="/supplier/dashboard"
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700 hover:text-green-700 transition-colors"
            >
              <LayoutDashboard className="h-5 w-5" />
              <span>Dashboard</span>
            </Link>

            <Link
              href="/supplier/products"
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700 hover:text-green-700 transition-colors"
            >
              <Package className="h-5 w-5" />
              <span>Products</span>
            </Link>

            <Link
              href="/supplier/orders"
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700 hover:text-green-700 transition-colors"
            >
              <ShoppingBag className="h-5 w-5" />
              <span>Orders</span>
            </Link>

            <Link
              href="/supplier/analytics"
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700 hover:text-green-700 transition-colors"
            >
              <BarChart3 className="h-5 w-5" />
              <span>Analytics</span>
            </Link>

            <Link
              href="/supplier/pricing"
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700 hover:text-green-700 transition-colors"
            >
              <DollarSign className="h-5 w-5" />
              <span>Pricing</span>
            </Link>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>

      {/* Mobile Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t z-50">
        <div className="grid grid-cols-5 gap-1">
          <Link
            href="/supplier/dashboard"
            className="flex flex-col items-center justify-center py-3 text-gray-600 hover:text-green-700"
          >
            <LayoutDashboard className="h-5 w-5" />
            <span className="text-xs mt-1">Dashboard</span>
          </Link>

          <Link
            href="/supplier/products"
            className="flex flex-col items-center justify-center py-3 text-gray-600 hover:text-green-700"
          >
            <Package className="h-5 w-5" />
            <span className="text-xs mt-1">Products</span>
          </Link>

          <Link
            href="/supplier/orders"
            className="flex flex-col items-center justify-center py-3 text-gray-600 hover:text-green-700"
          >
            <ShoppingBag className="h-5 w-5" />
            <span className="text-xs mt-1">Orders</span>
          </Link>

          <Link
            href="/supplier/analytics"
            className="flex flex-col items-center justify-center py-3 text-gray-600 hover:text-green-700"
          >
            <BarChart3 className="h-5 w-5" />
            <span className="text-xs mt-1">Analytics</span>
          </Link>

          <Link
            href="/supplier/pricing"
            className="flex flex-col items-center justify-center py-3 text-gray-600 hover:text-green-700"
          >
            <DollarSign className="h-5 w-5" />
            <span className="text-xs mt-1">Pricing</span>
          </Link>
        </div>
      </nav>

      {/* Add padding at bottom for mobile nav */}
      <div className="h-20 lg:hidden" />
    </div>
  );
}
