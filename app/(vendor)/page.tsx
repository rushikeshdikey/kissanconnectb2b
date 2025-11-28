"use client";

import { useSession } from "next-auth/react";
import { useCart } from "@/lib/cart-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import Link from "next/link";
import {
  ShoppingCart,
  Package,
  ArrowRight,
  TrendingUp,
  Clock,
  User,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";

export default function VendorHomePage() {
  const { data: session } = useSession();
  const { items, getTotalPrice, getTotalItems } = useCart();

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 text-white">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Welcome back, {session?.user?.name?.split(" ")[0]}! 👋
          </h1>
          <p className="text-green-100 text-lg">
            Fresh vegetables and fruits, delivered to your doorstep
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Cart Preview */}
        {items.length > 0 && (
          <Card className="border-green-200 bg-green-50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-green-900">
                  <ShoppingCart className="h-5 w-5" />
                  Your Cart ({getTotalItems()} items)
                </CardTitle>
                <Button asChild size="sm">
                  <Link href="/cart">
                    View Cart
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {items.slice(0, 3).map((item) => (
                  <div key={item.product.id} className="flex items-center gap-3">
                    <div className="relative h-12 w-12 bg-white rounded flex-shrink-0">
                      <Image
                        src={item.product.image}
                        alt={item.product.name}
                        fill
                        className="object-cover rounded"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">
                        {item.product.name}
                      </p>
                      <p className="text-sm text-gray-600">
                        {item.quantity} {item.product.unit} × {formatPrice(item.product.basePrice)}
                      </p>
                    </div>
                    <div className="font-semibold text-gray-900">
                      {formatPrice(item.product.basePrice * item.quantity)}
                    </div>
                  </div>
                ))}
                {items.length > 3 && (
                  <p className="text-sm text-gray-600 text-center pt-2">
                    +{items.length - 3} more items
                  </p>
                )}
                <div className="border-t pt-3 flex items-center justify-between">
                  <span className="font-semibold text-gray-900">Total:</span>
                  <span className="text-xl font-bold text-green-700">
                    {formatPrice(getTotalPrice())}
                  </span>
                </div>
                <Button asChild className="w-full" size="lg">
                  <Link href="/checkout">
                    Proceed to Checkout
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/products">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-6 text-center">
                  <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Package className="h-6 w-6 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900">Browse Products</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Fresh vegetables & fruits
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link href="/cart">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-6 text-center">
                  <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <ShoppingCart className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900">My Cart</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {getTotalItems()} items
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link href="/orders">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-6 text-center">
                  <div className="h-12 w-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Clock className="h-6 w-6 text-purple-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900">My Orders</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Track your orders
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link href="/profile">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-6 text-center">
                  <div className="h-12 w-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <User className="h-6 w-6 text-orange-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900">My Profile</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Manage your account
                  </p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>

        {/* Featured Categories */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">Shop by Category</h2>
            <Link href="/products">
              <Button variant="ghost" size="sm">
                View All
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Link href="/products?category=leafy-vegetables">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-4 text-center">
                  <div className="text-4xl mb-2">🥬</div>
                  <h3 className="font-semibold text-gray-900">Leafy Vegetables</h3>
                  <p className="text-xs text-gray-600 mt-1">पत्तेदार सब्जियां</p>
                </CardContent>
              </Card>
            </Link>

            <Link href="/products?category=root-vegetables">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-4 text-center">
                  <div className="text-4xl mb-2">🥔</div>
                  <h3 className="font-semibold text-gray-900">Root Vegetables</h3>
                  <p className="text-xs text-gray-600 mt-1">जड़ वाली सब्जियां</p>
                </CardContent>
              </Card>
            </Link>

            <Link href="/products?category=fruits-berries">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-4 text-center">
                  <div className="text-4xl mb-2">🍎</div>
                  <h3 className="font-semibold text-gray-900">Fruits & Berries</h3>
                  <p className="text-xs text-gray-600 mt-1">फल और बेरीज</p>
                </CardContent>
              </Card>
            </Link>

            <Link href="/products?category=seasonal-vegetables">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-4 text-center">
                  <div className="text-4xl mb-2">🌽</div>
                  <h3 className="font-semibold text-gray-900">Seasonal</h3>
                  <p className="text-xs text-gray-600 mt-1">मौसमी सब्जियां</p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>

        {/* Empty Cart CTA */}
        {items.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <ShoppingCart className="h-16 w-16 mx-auto text-gray-300 mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Your cart is empty
              </h3>
              <p className="text-gray-600 mb-6">
                Start adding fresh vegetables and fruits to your cart
              </p>
              <Button asChild size="lg">
                <Link href="/products">
                  <Package className="h-5 w-5 mr-2" />
                  Browse Products
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
