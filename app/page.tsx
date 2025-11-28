"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  ShoppingCart,
  Star,
  Phone,
  Store,
  MessageCircle,
} from "lucide-react";

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      if (session.user.role === "ADMIN") {
        router.push("/admin/dashboard");
        return;
      }
      if (session.user.role === "VENDOR" && session.user.hasVendorProfile) {
        router.push("/products");
        return;
      }
      if (session.user.role === "SUPPLIER" && session.user.hasSupplierProfile) {
        router.push("/supplier/dashboard");
        return;
      }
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
      {/* Emergency Contact Bar */}
      <div className="bg-green-600 text-white py-2">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-between gap-2 text-sm">
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4" />
            <span className="font-semibold">मदत केंद्र / Help:</span>
            <a href="tel:+919876543210" className="underline">+91 98765 43210</a>
          </div>
          <div className="flex items-center gap-2">
            <MessageCircle className="h-4 w-4" />
            <span>सकाळी 5 ते रात्री 10 वाजेपर्यंत उपलब्ध</span>
          </div>
        </div>
      </div>

      {/* Hero Section - Farmer Focused */}
      <section className="relative bg-gradient-to-br from-green-50 via-white to-green-50 overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-0 text-[200px]">🥬</div>
          <div className="absolute bottom-0 right-0 text-[200px]">🍅</div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 py-12 sm:py-20">
          <div className="text-center space-y-6 mb-12">
            {/* Main Value Proposition - Bilingual */}
            <div className="inline-flex flex-col gap-2 bg-orange-500 text-white px-6 py-3 rounded-full font-bold text-lg shadow-lg">
              <span className="text-2xl">⚡ आता मिळवा 20% जास्त किंमत</span>
              <span className="text-lg">Get 20% Better Prices - No Middleman</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
              <span className="text-green-600">सरळ विक्री करा</span>
              <br />
              हॉटेल आणि दुकानांना
            </h1>

            <p className="text-2xl sm:text-3xl text-gray-700 font-semibold">
              Sell Direct to Hotels & Shops
            </p>

            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              मध्यस्थ नाही • चांगली किंमत • रोज ऑर्डर • पक्की पेमेंट
              <br />
              <span className="text-lg">No Middleman • Better Prices • Daily Orders • Guaranteed Payment</span>
            </p>

            {/* Prominent CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button
                asChild
                size="lg"
                className="bg-green-600 hover:bg-green-700 h-16 px-10 text-xl font-bold shadow-xl"
              >
                <Link href="/login?register=supplier">
                  <Store className="mr-3 h-6 w-6" />
                  मी विक्रेता आहे / I'm a Supplier
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-3 border-green-600 text-green-700 hover:bg-green-50 h-16 px-10 text-xl font-bold"
              >
                <Link href="/login">
                  <ShoppingCart className="mr-3 h-6 w-6" />
                  मी खरेदी करतो / I Want to Buy
                </Link>
              </Button>
            </div>

            {/* Quick Stats with Icons */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8 max-w-4xl mx-auto">
              <div className="bg-white rounded-xl shadow-lg p-4 border-2 border-green-100">
                <div className="text-4xl font-bold text-green-600">2000+</div>
                <div className="text-gray-700 font-semibold">खरेदीदार</div>
                <div className="text-sm text-gray-600">Buyers</div>
              </div>
              <div className="bg-white rounded-xl shadow-lg p-4 border-2 border-orange-100">
                <div className="text-4xl font-bold text-orange-600">₹50L+</div>
                <div className="text-gray-700 font-semibold">मासिक व्यापार</div>
                <div className="text-sm text-gray-600">Monthly Sales</div>
              </div>
              <div className="bg-white rounded-xl shadow-lg p-4 border-2 border-blue-100">
                <div className="text-4xl font-bold text-blue-600">500+</div>
                <div className="text-gray-700 font-semibold">दररोज ऑर्डर</div>
                <div className="text-sm text-gray-600">Daily Orders</div>
              </div>
              <div className="bg-white rounded-xl shadow-lg p-4 border-2 border-purple-100">
                <div className="text-4xl font-bold text-purple-600">100%</div>
                <div className="text-gray-700 font-semibold">पक्की पेमेंट</div>
                <div className="text-sm text-gray-600">Guaranteed Pay</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem-Solution Visual */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-12">
            <span className="text-gray-900">कशी होते फायदा? </span>
            <span className="text-green-600">How You Benefit?</span>
          </h2>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Before - Problem */}
            <div className="bg-red-50 border-4 border-red-200 rounded-2xl p-8">
              <div className="text-center mb-6">
                <div className="text-6xl mb-4">❌</div>
                <h3 className="text-2xl font-bold text-red-700 mb-2">आधी (Before)</h3>
              </div>
              <div className="space-y-4">
                <div className="flex items-start gap-3 bg-white p-4 rounded-lg">
                  <div className="text-3xl">😞</div>
                  <div>
                    <div className="font-bold text-lg">मध्यस्थ खातात पैसे</div>
                    <div className="text-gray-600">Middleman takes profit</div>
                  </div>
                </div>
                <div className="flex items-start gap-3 bg-white p-4 rounded-lg">
                  <div className="text-3xl">📉</div>
                  <div>
                    <div className="font-bold text-lg">कमी किंमत मिळते</div>
                    <div className="text-gray-600">Low prices received</div>
                  </div>
                </div>
                <div className="flex items-start gap-3 bg-white p-4 rounded-lg">
                  <div className="text-3xl">⏰</div>
                  <div>
                    <div className="font-bold text-lg">पेमेंट उशीर</div>
                    <div className="text-gray-600">Delayed payments</div>
                  </div>
                </div>
                <div className="flex items-start gap-3 bg-white p-4 rounded-lg">
                  <div className="text-3xl">📝</div>
                  <div>
                    <div className="font-bold text-lg">हिशोब अस्पष्ट</div>
                    <div className="text-gray-600">Unclear records</div>
                  </div>
                </div>
              </div>
            </div>

            {/* After - Solution */}
            <div className="bg-green-50 border-4 border-green-300 rounded-2xl p-8">
              <div className="text-center mb-6">
                <div className="text-6xl mb-4">✅</div>
                <h3 className="text-2xl font-bold text-green-700 mb-2">आता (Now)</h3>
              </div>
              <div className="space-y-4">
                <div className="flex items-start gap-3 bg-white p-4 rounded-lg shadow-sm">
                  <div className="text-3xl">🤝</div>
                  <div>
                    <div className="font-bold text-lg">सरळ ग्राहकांना विक्री</div>
                    <div className="text-gray-600">Sell direct to customers</div>
                  </div>
                </div>
                <div className="flex items-start gap-3 bg-white p-4 rounded-lg shadow-sm">
                  <div className="text-3xl">💰</div>
                  <div>
                    <div className="font-bold text-lg">20% जास्त किंमत</div>
                    <div className="text-gray-600">20% better prices</div>
                  </div>
                </div>
                <div className="flex items-start gap-3 bg-white p-4 rounded-lg shadow-sm">
                  <div className="text-3xl">⚡</div>
                  <div>
                    <div className="font-bold text-lg">7 दिवसात पेमेंट</div>
                    <div className="text-gray-600">Payment in 7 days</div>
                  </div>
                </div>
                <div className="flex items-start gap-3 bg-white p-4 rounded-lg shadow-sm">
                  <div className="text-3xl">📱</div>
                  <div>
                    <div className="font-bold text-lg">मोबाईलवर सर्व हिशोब</div>
                    <div className="text-gray-600">All records on mobile</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works - Visual Steps */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">
              <span className="text-gray-900">कसे सुरू करावे? </span>
              <span className="text-green-600">How to Start?</span>
            </h2>
            <p className="text-xl text-gray-600">फक्त 3 सोप्या स्टेप्स / Just 3 Easy Steps</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Step 1 */}
            <div className="relative">
              <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-3xl p-8 shadow-xl">
                <div className="text-8xl mb-6 text-center">📱</div>
                <div className="bg-white text-green-600 rounded-full w-16 h-16 flex items-center justify-center text-3xl font-bold mb-4 mx-auto">
                  1
                </div>
                <h3 className="text-2xl font-bold mb-3 text-center">नाव नोंद करा</h3>
                <p className="text-green-100 text-center text-lg mb-4">Register Name</p>
                <div className="bg-white/20 rounded-xl p-4 text-center">
                  <p className="font-semibold">मोबाईल नंबर देऊन <br />5 मिनिटात</p>
                  <p className="text-sm mt-1">With mobile in 5 min</p>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="relative md:mt-8">
              <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-3xl p-8 shadow-xl">
                <div className="text-8xl mb-6 text-center">🥬</div>
                <div className="bg-white text-orange-600 rounded-full w-16 h-16 flex items-center justify-center text-3xl font-bold mb-4 mx-auto">
                  2
                </div>
                <h3 className="text-2xl font-bold mb-3 text-center">भाजी अपलोड करा</h3>
                <p className="text-orange-100 text-center text-lg mb-4">Upload Vegetables</p>
                <div className="bg-white/20 rounded-xl p-4 text-center">
                  <p className="font-semibold">फोटो काढा,<br />किंमत टाका</p>
                  <p className="text-sm mt-1">Take photo, set price</p>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="relative">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-3xl p-8 shadow-xl">
                <div className="text-8xl mb-6 text-center">💰</div>
                <div className="bg-white text-blue-600 rounded-full w-16 h-16 flex items-center justify-center text-3xl font-bold mb-4 mx-auto">
                  3
                </div>
                <h3 className="text-2xl font-bold mb-3 text-center">पैसे मिळवा</h3>
                <p className="text-blue-100 text-center text-lg mb-4">Get Paid</p>
                <div className="bg-white/20 rounded-xl p-4 text-center">
                  <p className="font-semibold">ऑर्डर मिळवा,<br />7 दिवसात पेमेंट</p>
                  <p className="text-sm mt-1">Get orders, pay in 7 days</p>
                </div>
              </div>
            </div>
          </div>

          {/* Big CTA */}
          <div className="text-center mt-12">
            <Button
              asChild
              size="lg"
              className="bg-green-600 hover:bg-green-700 h-20 px-12 text-2xl font-bold shadow-2xl"
            >
              <Link href="/login?register=supplier">
                <Phone className="mr-3 h-8 w-8" />
                आत्ताच सुरुवात करा / Start Now
              </Link>
            </Button>
            <p className="mt-4 text-gray-600">कोणतीही फी नाही! • No Fees • Free Forever</p>
          </div>
        </div>
      </section>

      {/* Who Can Join - Visual Icons */}
      <section className="py-16 bg-gradient-to-br from-green-600 to-green-700 text-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12">
            कोण सामील होऊ शकतो? Who Can Join?
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-white/10 backdrop-blur border-white/20">
              <CardContent className="p-6 text-center">
                <div className="text-6xl mb-4">🧑‍🌾</div>
                <h3 className="text-xl font-bold mb-2">शेतकरी</h3>
                <p className="text-green-100">Farmers</p>
              </CardContent>
            </Card>
            <Card className="bg-white/10 backdrop-blur border-white/20">
              <CardContent className="p-6 text-center">
                <div className="text-6xl mb-4">🏪</div>
                <h3 className="text-xl font-bold mb-2">मंडई व्यापारी</h3>
                <p className="text-green-100">Mandi Traders</p>
              </CardContent>
            </Card>
            <Card className="bg-white/10 backdrop-blur border-white/20">
              <CardContent className="p-6 text-center">
                <div className="text-6xl mb-4">🚚</div>
                <h3 className="text-xl font-bold mb-2">पुरवठादार</h3>
                <p className="text-green-100">Wholesalers</p>
              </CardContent>
            </Card>
            <Card className="bg-white/10 backdrop-blur border-white/20">
              <CardContent className="p-6 text-center">
                <div className="text-6xl mb-4">🥬</div>
                <h3 className="text-xl font-bold mb-2">भाजी विक्रेते</h3>
                <p className="text-green-100">Vegetable Sellers</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Real Success Stories */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-4">
            <span className="text-gray-900">यशोगाथा </span>
            <span className="text-green-600">Success Stories</span>
          </h2>
          <p className="text-xl text-center text-gray-600 mb-12">
            खरे लोक, खरे अनुभव / Real People, Real Experiences
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-green-200 shadow-lg">
              <CardContent className="p-6">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-6 w-6 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-700 mb-4 text-lg leading-relaxed">
                  &quot;मी आता रोज 20-25 हॉटेल्सना भाजी पुरवतो. मध्यस्थ नाही म्हणून
                  महिन्याला ₹15,000 जास्त कमवतो!&quot;
                </p>
                <p className="text-gray-600 mb-4 italic">
                  &quot;Now I supply to 20-25 hotels daily. Earning ₹15,000 more per month without middleman!&quot;
                </p>
                <div className="flex items-center gap-3">
                  <div className="h-14 w-14 bg-green-100 rounded-full flex items-center justify-center text-2xl">
                    🧑‍🌾
                  </div>
                  <div>
                    <div className="font-bold text-lg">सुरेश पाटील</div>
                    <div className="text-gray-600">कळमना मार्केट, नागपूर</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-orange-200 shadow-lg">
              <CardContent className="p-6">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-6 w-6 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-700 mb-4 text-lg leading-relaxed">
                  &quot;आता मोबाईलवरच ऑर्डर येतात. पेमेंट वेळेवर मिळते.
                  खूप सोपं झालंय!&quot;
                </p>
                <p className="text-gray-600 mb-4 italic">
                  &quot;Orders come on mobile now. Payment on time. Very easy!&quot;
                </p>
                <div className="flex items-center gap-3">
                  <div className="h-14 w-14 bg-orange-100 rounded-full flex items-center justify-center text-2xl">
                    🧑‍🌾
                  </div>
                  <div>
                    <div className="font-bold text-lg">रमेश देशमुख</div>
                    <div className="text-gray-600">सिताबर्डी मार्केट</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-blue-200 shadow-lg">
              <CardContent className="p-6">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-6 w-6 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-700 mb-4 text-lg leading-relaxed">
                  &quot;पहिल्याच महिन्यात 50 नवे ग्राहक मिळाले.
                  माझा व्यवसाय दुप्पट झाला!&quot;
                </p>
                <p className="text-gray-600 mb-4 italic">
                  &quot;Got 50 new customers in first month. Business doubled!&quot;
                </p>
                <div className="flex items-center gap-3">
                  <div className="h-14 w-14 bg-blue-100 rounded-full flex items-center justify-center text-2xl">
                    🧑‍🌾
                  </div>
                  <div>
                    <div className="font-bold text-lg">अनिता खंडारे</div>
                    <div className="text-gray-600">गंधीबाग मार्केट</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* For Buyers Section - Simplified */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-3xl p-8 sm:p-12">
            <div className="text-center mb-8">
              <Badge className="bg-blue-600 text-white text-lg px-4 py-2 mb-4">खरेदीदारांसाठी / For Buyers</Badge>
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                तुम्ही हॉटेल/दुकान चालवता?
              </h2>
              <p className="text-xl text-gray-700">Do You Run a Hotel/Shop?</p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-xl p-6 text-center shadow-md">
                <div className="text-5xl mb-3">🥬</div>
                <h3 className="font-bold mb-1">ताजी भाजी</h3>
                <p className="text-sm text-gray-600">Fresh Daily</p>
              </div>
              <div className="bg-white rounded-xl p-6 text-center shadow-md">
                <div className="text-5xl mb-3">💰</div>
                <h3 className="font-bold mb-1">कमी दर</h3>
                <p className="text-sm text-gray-600">Low Prices</p>
              </div>
              <div className="bg-white rounded-xl p-6 text-center shadow-md">
                <div className="text-5xl mb-3">🚚</div>
                <h3 className="font-bold mb-1">घरपोच</h3>
                <p className="text-sm text-gray-600">Home Delivery</p>
              </div>
              <div className="bg-white rounded-xl p-6 text-center shadow-md">
                <div className="text-5xl mb-3">📝</div>
                <h3 className="font-bold mb-1">उधारी 7 दिवस</h3>
                <p className="text-sm text-gray-600">7 Day Credit</p>
              </div>
            </div>

            <div className="text-center">
              <Button
                asChild
                size="lg"
                className="bg-blue-600 hover:bg-blue-700 h-16 px-10 text-xl font-bold"
              >
                <Link href="/login">
                  <ShoppingCart className="mr-3 h-6 w-6" />
                  ऑर्डर सुरू करा / Start Ordering
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA - Urgent */}
      <section className="py-20 bg-gradient-to-r from-orange-500 to-orange-600 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="text-6xl mb-6">⚡</div>
          <h2 className="text-4xl sm:text-5xl font-bold mb-6">
            आजच सुरुवात करा!
          </h2>
          <p className="text-2xl mb-8">Start Today - It&apos;s FREE!</p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center mb-8">
            <Button
              asChild
              size="lg"
              className="bg-white text-orange-600 hover:bg-gray-100 h-20 px-12 text-2xl font-bold shadow-2xl"
            >
              <Link href="/login?register=supplier">
                <Store className="mr-3 h-8 w-8" />
                विक्रेता Supplier
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              className="bg-green-600 hover:bg-green-700 h-20 px-12 text-2xl font-bold shadow-2xl border-4 border-white"
            >
              <Link href="/login">
                <ShoppingCart className="mr-3 h-8 w-8" />
                खरेदीदार Buyer
              </Link>
            </Button>
          </div>

          <div className="bg-white/20 backdrop-blur rounded-2xl p-6 max-w-xl mx-auto">
            <p className="text-xl font-semibold mb-2">मदत हवी आहे का?</p>
            <p className="text-lg mb-3">Need Help?</p>
            <a href="tel:+919876543210" className="text-3xl font-bold underline flex items-center justify-center gap-2">
              <Phone className="h-8 w-8" />
              +91 98765 43210
            </a>
            <p className="mt-2">सकाळी 5 ते रात्री 10 • 5 AM to 10 PM</p>
          </div>
        </div>
      </section>

      {/* Footer - Simplified */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="text-white font-bold text-2xl mb-4">किसान B2B Connect</h3>
              <p className="text-lg mb-4">
                नागपूरचा विश्वासू भाजी बाजार
              </p>
              <p>Nagpur&apos;s Trusted Vegetable Market</p>
            </div>
            <div>
              <h4 className="text-white font-semibold text-xl mb-4">संपर्क / Contact</h4>
              <div className="space-y-2 text-lg">
                <div className="flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  <a href="tel:+919876543210" className="hover:text-white">+91 98765 43210</a>
                </div>
                <div>कळमना मार्केट, नागपूर</div>
                <div>Kalamna Market, Nagpur</div>
              </div>
            </div>
            <div>
              <h4 className="text-white font-semibold text-xl mb-4">महत्वाचे / Important</h4>
              <ul className="space-y-2 text-lg">
                <li><Link href="/login" className="hover:text-white">लॉगिन / Login</Link></li>
                <li><Link href="/login?register=supplier" className="hover:text-white">नोंदणी / Register</Link></li>
                <li><Link href="/products" className="hover:text-white">भाजी / Products</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center">
            <p className="text-lg">&copy; 2025 Kissan B2B Connect • सर्व हक्क राखीव</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
