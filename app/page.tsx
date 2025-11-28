"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight,
  Loader2,
  ShoppingCart,
  TrendingUp,
  Clock,
  Shield,
  CheckCircle,
  Star,
  Users,
  Package,
  Truck,
} from "lucide-react";

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      // Admin role
      if (session.user.role === "ADMIN") {
        router.push("/admin/dashboard");
        return;
      }

      // Vendor with completed profile
      if (session.user.role === "VENDOR" && session.user.hasVendorProfile) {
        router.push("/products");
        return;
      }

      // Supplier with completed profile
      if (session.user.role === "SUPPLIER" && session.user.hasSupplierProfile) {
        router.push("/supplier/dashboard");
        return;
      }

      // User without completed profile (vendor or supplier)
      if (!session.user.hasVendorProfile && !session.user.hasSupplierProfile) {
        router.push("/register");
        return;
      }
    }
  }, [status, session, router]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-green-600 via-green-700 to-green-800 text-white overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
        <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-green-500/20 to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 h-96 bg-gradient-to-t from-green-900/30 to-transparent"></div>

        {/* Floating vegetables decoration */}
        <div className="absolute top-20 left-10 opacity-10 animate-bounce">
          <div className="text-9xl">🥬</div>
        </div>
        <div className="absolute bottom-20 right-10 opacity-10 animate-bounce delay-75">
          <div className="text-9xl">🍊</div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 py-20 sm:py-28">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <Badge className="bg-green-500 text-white border-0 text-sm px-4 py-2 shadow-lg animate-pulse">
                🌾 Connecting Nagpur&apos;s Fresh Produce Market
              </Badge>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight animate-fade-in">
                Fresh Vegetables, <br />
                <span className="text-green-200 bg-gradient-to-r from-green-200 to-green-100 bg-clip-text text-transparent">Delivered Every Morning</span>
              </h1>
              <p className="text-xl text-green-100 max-w-xl">
                India&apos;s first B2B marketplace connecting restaurants, hotels, and retailers
                with mandi suppliers. Get farm-fresh produce at wholesale prices with Net-7 credit.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  asChild
                  size="lg"
                  className="bg-white text-green-700 hover:bg-green-50 h-14 px-8 text-lg font-semibold"
                >
                  <Link href="/login">
                    Start Ordering
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-2 border-white text-white hover:bg-white hover:text-green-700 h-14 px-8 text-lg font-semibold"
                >
                  <Link href="/login?register=supplier">
                    Become a Supplier
                  </Link>
                </Button>
              </div>
              <div className="flex items-center gap-8 pt-4">
                <div>
                  <div className="text-3xl font-bold">2000+</div>
                  <div className="text-green-200 text-sm">Active Vendors</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">50+</div>
                  <div className="text-green-200 text-sm">Suppliers</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">500+</div>
                  <div className="text-green-200 text-sm">Daily Orders</div>
                </div>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="relative">
                <div className="absolute inset-0 bg-green-400 rounded-3xl blur-3xl opacity-20"></div>
                <div className="relative grid grid-cols-2 gap-4">
                  <Card className="bg-white/10 backdrop-blur border-white/20">
                    <CardContent className="p-6">
                      <div className="text-4xl mb-2">🥬</div>
                      <div className="text-white font-semibold">Fresh Vegetables</div>
                      <div className="text-green-200 text-sm">50+ varieties</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-white/10 backdrop-blur border-white/20 mt-8">
                    <CardContent className="p-6">
                      <div className="text-4xl mb-2">🍊</div>
                      <div className="text-white font-semibold">Nagpur Oranges</div>
                      <div className="text-green-200 text-sm">Premium quality</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-white/10 backdrop-blur border-white/20">
                    <CardContent className="p-6">
                      <div className="text-4xl mb-2">🥔</div>
                      <div className="text-white font-semibold">Root Vegetables</div>
                      <div className="text-green-200 text-sm">Farm fresh</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-white/10 backdrop-blur border-white/20 mt-8">
                    <CardContent className="p-6">
                      <div className="text-4xl mb-2">🍎</div>
                      <div className="text-white font-semibold">Fresh Fruits</div>
                      <div className="text-green-200 text-sm">Daily arrivals</div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Badges Section */}
      <section className="py-12 bg-white border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap items-center justify-center gap-12 opacity-70">
            <div className="flex items-center gap-2">
              <Shield className="h-6 w-6 text-green-600" />
              <span className="text-sm font-semibold text-gray-700">100% Secure</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-6 w-6 text-green-600" />
              <span className="text-sm font-semibold text-gray-700">Quality Assured</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="h-6 w-6 text-green-600" />
              <span className="text-sm font-semibold text-gray-700">Daily Delivery</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-6 w-6 text-green-600" />
              <span className="text-sm font-semibold text-gray-700">2000+ Happy Vendors</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="h-6 w-6 text-yellow-500 fill-yellow-500" />
              <span className="text-sm font-semibold text-gray-700">4.8/5 Rating</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features for Vendors */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="bg-green-100 text-green-700 mb-4">For Vendors</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Why Restaurants & Hotels Choose Us
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Everything you need to source fresh vegetables for your business
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-green-100 hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Early Morning Delivery</h3>
                <p className="text-gray-600 text-sm">
                  Get fresh produce delivered between 5-8 AM, perfect for daily operations
                </p>
              </CardContent>
            </Card>

            <Card className="border-green-100 hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Best Wholesale Prices</h3>
                <p className="text-gray-600 text-sm">
                  Buy directly from mandi suppliers at competitive wholesale rates
                </p>
              </CardContent>
            </Card>

            <Card className="border-green-100 hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Quality Guarantee</h3>
                <p className="text-gray-600 text-sm">
                  Grade A, B, C options with freshness and quality assurance
                </p>
              </CardContent>
            </Card>

            <Card className="border-green-100 hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Net-7 Credit</h3>
                <p className="text-gray-600 text-sm">
                  Flexible payment terms with 7-day credit for verified vendors
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600">
              Start ordering fresh produce in 4 simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="h-20 w-20 bg-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                1
              </div>
              <h3 className="font-semibold text-lg mb-2">Sign Up</h3>
              <p className="text-gray-600">
                Register with Google and complete your business profile
              </p>
            </div>

            <div className="text-center">
              <div className="h-20 w-20 bg-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                2
              </div>
              <h3 className="font-semibold text-lg mb-2">Browse Products</h3>
              <p className="text-gray-600">
                Explore 50+ vegetables and fruits with real-time pricing
              </p>
            </div>

            <div className="text-center">
              <div className="h-20 w-20 bg-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                3
              </div>
              <h3 className="font-semibold text-lg mb-2">Place Order</h3>
              <p className="text-gray-600">
                Add to cart and checkout with delivery details
              </p>
            </div>

            <div className="text-center">
              <div className="h-20 w-20 bg-green-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                4
              </div>
              <h3 className="font-semibold text-lg mb-2">Receive Fresh</h3>
              <p className="text-gray-600">
                Get your order delivered fresh next morning (5-8 AM)
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* For Suppliers */}
      <section className="py-20 bg-gradient-to-br from-blue-600 to-blue-700 text-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="bg-blue-500 text-white border-0 mb-4">For Suppliers</Badge>
              <h2 className="text-3xl sm:text-4xl font-bold mb-6">
                Grow Your Mandi Business Online
              </h2>
              <p className="text-xl text-blue-100 mb-8">
                Join Nagpur&apos;s leading digital marketplace for fresh produce suppliers
              </p>

              <div className="space-y-4 mb-8">
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-6 w-6 text-blue-300 flex-shrink-0 mt-1" />
                  <div>
                    <div className="font-semibold text-lg">Reach 2000+ Vendors</div>
                    <div className="text-blue-200">Connect with restaurants, hotels, and retailers</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-6 w-6 text-blue-300 flex-shrink-0 mt-1" />
                  <div>
                    <div className="font-semibold text-lg">Digital Inventory Management</div>
                    <div className="text-blue-200">Track stock, prices, and orders in real-time</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-6 w-6 text-blue-300 flex-shrink-0 mt-1" />
                  <div>
                    <div className="font-semibold text-lg">Analytics & Insights</div>
                    <div className="text-blue-200">Make data-driven decisions with business analytics</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-6 w-6 text-blue-300 flex-shrink-0 mt-1" />
                  <div>
                    <div className="font-semibold text-lg">Guaranteed Payments</div>
                    <div className="text-blue-200">Secure, on-time payments with digital records</div>
                  </div>
                </div>
              </div>

              <Button
                asChild
                size="lg"
                className="bg-white text-blue-700 hover:bg-blue-50 h-14 px-8 text-lg font-semibold"
              >
                <Link href="/login?register=supplier">
                  Register as Supplier
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-white/10 backdrop-blur border-white/20">
                <CardContent className="p-6">
                  <Users className="h-10 w-10 text-white mb-3" />
                  <div className="text-3xl font-bold text-white mb-1">2000+</div>
                  <div className="text-blue-200">Active Buyers</div>
                </CardContent>
              </Card>
              <Card className="bg-white/10 backdrop-blur border-white/20 mt-8">
                <CardContent className="p-6">
                  <Package className="h-10 w-10 text-white mb-3" />
                  <div className="text-3xl font-bold text-white mb-1">500+</div>
                  <div className="text-blue-200">Daily Orders</div>
                </CardContent>
              </Card>
              <Card className="bg-white/10 backdrop-blur border-white/20">
                <CardContent className="p-6">
                  <TrendingUp className="h-10 w-10 text-white mb-3" />
                  <div className="text-3xl font-bold text-white mb-1">₹50L+</div>
                  <div className="text-blue-200">Monthly Volume</div>
                </CardContent>
              </Card>
              <Card className="bg-white/10 backdrop-blur border-white/20 mt-8">
                <CardContent className="p-6">
                  <Truck className="h-10 w-10 text-white mb-3" />
                  <div className="text-3xl font-bold text-white mb-1">5+</div>
                  <div className="text-blue-200">Cities</div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Trusted by Nagpur&apos;s Best
            </h2>
            <p className="text-xl text-gray-600">
              See what our vendors and suppliers say about us
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-green-100">
              <CardContent className="p-6">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-700 mb-4">
                  Kissan Connect has transformed how we source vegetables. The early morning delivery
                  ensures we always have fresh produce for our restaurant.
                </p>
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-green-700 font-semibold">RK</span>
                  </div>
                  <div>
                    <div className="font-semibold">Rajesh Kumar</div>
                    <div className="text-sm text-gray-600">Hotel Green Park, Nagpur</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-green-100">
              <CardContent className="p-6">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-700 mb-4">
                  As a supplier, this platform has helped me reach hundreds of new customers.
                  The digital inventory system makes managing my business so much easier.
                </p>
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-green-700 font-semibold">SP</span>
                  </div>
                  <div>
                    <div className="font-semibold">Suresh Patil</div>
                    <div className="text-sm text-gray-600">Kalamna Market Supplier</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-green-100">
              <CardContent className="p-6">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-700 mb-4">
                  The Net-7 credit facility is a game-changer for our retail business.
                  Quality is consistent and pricing is very competitive.
                </p>
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-green-700 font-semibold">PT</span>
                  </div>
                  <div>
                    <div className="font-semibold">Priya Thakur</div>
                    <div className="text-sm text-gray-600">Fresh Mart, Sadar</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-green-600 to-green-700 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            Ready to Transform Your Fresh Produce Business?
          </h2>
          <p className="text-xl text-green-100 mb-8">
            Join 2000+ vendors and 50+ suppliers already using Kissan B2B Connect
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              asChild
              size="lg"
              className="bg-white text-green-700 hover:bg-green-50 h-14 px-8 text-lg font-semibold"
            >
              <Link href="/login">
                Start Ordering Now
                <ShoppingCart className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-2 border-white text-white hover:bg-white hover:text-green-700 h-14 px-8 text-lg font-semibold"
            >
              <Link href="/login?register=supplier">
                Become a Supplier
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-white font-bold text-xl mb-4">Kissan B2B Connect</h3>
              <p className="text-sm">
                India&apos;s first B2B marketplace for fresh produce, connecting vendors with mandi suppliers.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">For Vendors</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/products" className="hover:text-white">Browse Products</Link></li>
                <li><Link href="/login" className="hover:text-white">Sign Up</Link></li>
                <li><Link href="/about" className="hover:text-white">How It Works</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">For Suppliers</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/login?register=supplier" className="hover:text-white">Register</Link></li>
                <li><Link href="/supplier/dashboard" className="hover:text-white">Dashboard</Link></li>
                <li><Link href="/about" className="hover:text-white">Benefits</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-sm">
                <li>Kalamna Market, Nagpur</li>
                <li>Maharashtra 440025</li>
                <li>support@kissanconnect.in</li>
                <li>+91 98765 43210</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
            <p>&copy; 2025 Kissan B2B Connect. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
