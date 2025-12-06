"use client";

import Link from "next/link";
import { ShoppingCart, Home, Heart, ListOrdered, TrendingUp } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { Badge } from "@/components/ui/badge";

export function VendorBottomNav() {
  const { getTotalItems } = useCart();
  const itemCount = getTotalItems();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t z-50">
      <div className="grid grid-cols-5 gap-1">
        <Link
          href="/"
          className="flex flex-col items-center justify-center py-3 text-gray-600 hover:text-green-700"
        >
          <Home className="h-5 w-5" />
          <span className="text-xs mt-1">Home</span>
        </Link>
        <Link
          href="/favorites"
          className="flex flex-col items-center justify-center py-3 text-gray-600 hover:text-green-700"
        >
          <Heart className="h-5 w-5" />
          <span className="text-xs mt-1">Favorites</span>
        </Link>
        <Link
          href="/price-tracking"
          className="flex flex-col items-center justify-center py-3 text-gray-600 hover:text-green-700"
        >
          <TrendingUp className="h-5 w-5" />
          <span className="text-xs mt-1">Prices</span>
        </Link>
        <Link
          href="/cart"
          className="flex flex-col items-center justify-center py-3 text-gray-600 hover:text-green-700 relative"
        >
          <ShoppingCart className="h-5 w-5" />
          {itemCount > 0 && (
            <Badge className="absolute top-1 right-6 h-5 w-5 flex items-center justify-center p-0 text-xs bg-green-600">
              {itemCount}
            </Badge>
          )}
          <span className="text-xs mt-1">Cart</span>
        </Link>
        <Link
          href="/orders"
          className="flex flex-col items-center justify-center py-3 text-gray-600 hover:text-green-700"
        >
          <ListOrdered className="h-5 w-5" />
          <span className="text-xs mt-1">Orders</span>
        </Link>
      </div>
    </nav>
  );
}
