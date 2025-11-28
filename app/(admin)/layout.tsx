"use client";

import { useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingBag,
  BarChart3,
  LogOut,
  Settings,
  UserCog,
  TrendingUp,
} from "lucide-react";
import { signOut } from "next-auth/react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated" && session?.user?.role !== "ADMIN") {
      router.push("/");
    }
  }, [status, session, router]);

  if (status === "loading") {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!session || session.user.role !== "ADMIN") {
    return null;
  }

  const isActive = (path: string) => pathname === path;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <nav className="bg-white border-b sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <span className="text-2xl">⚙️</span>
              <div>
                <span className="font-bold text-gray-900">Kissan B2B</span>
                <span className="text-sm text-red-600 ml-2 font-semibold">Admin Panel</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600 hidden sm:block">
                {session.user.name}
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
          <nav className="p-4 space-y-1">
            <Link
              href="/admin/dashboard"
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive("/admin/dashboard")
                  ? "bg-red-50 text-red-700 font-medium"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <LayoutDashboard className="h-5 w-5" />
              <span>Dashboard</span>
            </Link>

            <Link
              href="/admin/vendors"
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive("/admin/vendors")
                  ? "bg-red-50 text-red-700 font-medium"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <Users className="h-5 w-5" />
              <span>Vendors</span>
            </Link>

            <Link
              href="/admin/suppliers"
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive("/admin/suppliers")
                  ? "bg-red-50 text-red-700 font-medium"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <UserCog className="h-5 w-5" />
              <span>Suppliers</span>
            </Link>

            <Link
              href="/admin/products"
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive("/admin/products")
                  ? "bg-red-50 text-red-700 font-medium"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <Package className="h-5 w-5" />
              <span>Products</span>
            </Link>

            <Link
              href="/admin/orders"
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive("/admin/orders")
                  ? "bg-red-50 text-red-700 font-medium"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <ShoppingBag className="h-5 w-5" />
              <span>Orders</span>
            </Link>

            <Link
              href="/admin/analytics"
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive("/admin/analytics")
                  ? "bg-red-50 text-red-700 font-medium"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <BarChart3 className="h-5 w-5" />
              <span>Analytics</span>
            </Link>

            <div className="pt-4 mt-4 border-t">
              <Link
                href="/admin/settings"
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive("/admin/settings")
                    ? "bg-red-50 text-red-700 font-medium"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <Settings className="h-5 w-5" />
                <span>Settings</span>
              </Link>
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>

      {/* Mobile Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t z-50">
        <div className="grid grid-cols-5 gap-1">
          <Link
            href="/admin/dashboard"
            className={`flex flex-col items-center justify-center py-3 ${
              isActive("/admin/dashboard")
                ? "text-red-700"
                : "text-gray-600"
            }`}
          >
            <LayoutDashboard className="h-5 w-5" />
            <span className="text-xs mt-1">Dashboard</span>
          </Link>

          <Link
            href="/admin/vendors"
            className={`flex flex-col items-center justify-center py-3 ${
              isActive("/admin/vendors")
                ? "text-red-700"
                : "text-gray-600"
            }`}
          >
            <Users className="h-5 w-5" />
            <span className="text-xs mt-1">Vendors</span>
          </Link>

          <Link
            href="/admin/suppliers"
            className={`flex flex-col items-center justify-center py-3 ${
              isActive("/admin/suppliers")
                ? "text-red-700"
                : "text-gray-600"
            }`}
          >
            <UserCog className="h-5 w-5" />
            <span className="text-xs mt-1">Suppliers</span>
          </Link>

          <Link
            href="/admin/products"
            className={`flex flex-col items-center justify-center py-3 ${
              isActive("/admin/products")
                ? "text-red-700"
                : "text-gray-600"
            }`}
          >
            <Package className="h-5 w-5" />
            <span className="text-xs mt-1">Products</span>
          </Link>

          <Link
            href="/admin/orders"
            className={`flex flex-col items-center justify-center py-3 ${
              isActive("/admin/orders")
                ? "text-red-700"
                : "text-gray-600"
            }`}
          >
            <ShoppingBag className="h-5 w-5" />
            <span className="text-xs mt-1">Orders</span>
          </Link>
        </div>
      </nav>

      {/* Add padding at bottom for mobile nav */}
      <div className="h-20 lg:hidden" />
    </div>
  );
}
