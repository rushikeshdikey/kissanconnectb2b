"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LogOut, ShoppingCart, Heart, ListOrdered, User, TrendingUp } from "lucide-react";
import { signOut } from "next-auth/react";
import { CartProvider, useCart } from "@/lib/cart-context";
import { FavoriteProvider } from "@/lib/favorites-context";
import { VendorBottomNav } from "@/components/layout/vendor-nav";
import { Badge } from "@/components/ui/badge";
import { LocationSelector } from "@/components/location-selector";

function TopNavigation({ userName }: { userName: string }) {
  const { getTotalItems } = useCart();
  const itemCount = getTotalItems();

  return (
    <nav className="bg-white border-b">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <img src="/logo.svg" alt="VEEGIE" className="h-20 w-auto" />
          </Link>

          <div className="flex items-center gap-4">
            {/* Location Selector */}
            <LocationSelector showInHeader={true} />

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center gap-2">
              <Link href="/favorites">
                <Button variant="ghost" size="sm">
                  <Heart className="h-4 w-4 mr-2" />
                  <span>Favorites</span>
                </Button>
              </Link>
              <Link href="/price-tracking">
                <Button variant="ghost" size="sm">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  <span>Prices</span>
                </Button>
              </Link>
              <Link href="/orders">
                <Button variant="ghost" size="sm">
                  <ListOrdered className="h-4 w-4 mr-2" />
                  <span>Orders</span>
                </Button>
              </Link>
              <Link href="/cart">
                <Button variant="ghost" size="sm" className="relative">
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  <span>Cart</span>
                  {itemCount > 0 && (
                    <Badge className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs bg-green-600">
                      {itemCount}
                    </Badge>
                  )}
                </Button>
              </Link>
              <Link href="/profile">
                <Button variant="ghost" size="sm">
                  <User className="h-4 w-4 mr-2" />
                  <span>Profile</span>
                </Button>
              </Link>
            </div>

            <span className="text-sm text-gray-600 hidden sm:block">
              Welcome, {userName}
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
  );
}

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  if (status === "loading") {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!session) {
    return null;
  }

  return (
    <CartProvider>
      <FavoriteProvider>
        <div className="min-h-screen bg-gray-50">
          {/* Top Navigation */}
          <TopNavigation userName={session.user.name || "User"} />

          {/* Main Content */}
          <main>{children}</main>

          {/* Bottom Navigation (Mobile) */}
          <VendorBottomNav />

          {/* Add padding at bottom for mobile nav */}
          <div className="h-20 md:hidden" />
        </div>
      </FavoriteProvider>
    </CartProvider>
  );
}
