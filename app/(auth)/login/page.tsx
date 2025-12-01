"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Chrome, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

export default function LoginPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      // Check if user has completed vendor profile
      if (!session.user.hasVendorProfile && !session.user.hasSupplierProfile) {
        // Redirect to registration
        router.push("/register");
      } else {
        // Redirect to dashboard based on role
        if (session.user.role === "VENDOR") {
          router.push("/");
        } else if (session.user.role === "SUPPLIER") {
          router.push("/supplier/dashboard");
        } else if (session.user.role === "ADMIN") {
          router.push("/admin/dashboard");
        }
      }
    }
  }, [session, status, router]);

  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      await signIn("google", {
        callbackUrl: "/",
        redirect: true,
      });
    } catch (error) {
      console.error("Sign in error:", error);
      toast.error("Failed to sign in. Please try again.");
      setIsLoading(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="p-6">
      <Card>
        <CardHeader className="space-y-3 text-center">
          <div className="mx-auto mb-4">
            <img src="/logo.svg" alt="VEEGIE" className="h-24 w-auto mx-auto" />
          </div>
          <CardTitle className="text-2xl font-bold text-green-800">
            Welcome to VEEGIE
          </CardTitle>
          <CardDescription className="text-base">
            Fresh Produce, Direct to Business
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <Button
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="w-full h-12 text-base"
              variant="outline"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <Chrome className="mr-2 h-5 w-5" />
                  Continue with Google
                </>
              )}
            </Button>
          </div>

          <div className="pt-4 border-t border-gray-200 space-y-4">
            <div className="text-sm text-gray-600 space-y-2">
              <p className="font-semibold text-green-700">For Vendors (Buyers):</p>
              <ul className="list-disc list-inside text-xs space-y-1 ml-2">
                <li>Order fresh vegetables with Net-7 credit</li>
                <li>Next morning delivery (5-8 AM)</li>
                <li>Mobile-optimized ordering</li>
              </ul>
            </div>

            <div className="text-sm text-gray-600 space-y-2">
              <p className="font-semibold text-blue-700">For Suppliers (Sellers):</p>
              <ul className="list-disc list-inside text-xs space-y-1 ml-2">
                <li>List your fresh produce from mandi</li>
                <li>Reach restaurants, hotels & retailers</li>
                <li>Manage orders and deliveries</li>
              </ul>
            </div>

            <div className="text-xs text-gray-500 bg-yellow-50 p-3 rounded-md">
              <p className="font-semibold mb-1">Note:</p>
              <p>After signing in with Google, you&apos;ll choose whether to register as a Vendor (buyer) or Supplier (seller).</p>
            </div>
          </div>

          <div className="text-xs text-center text-gray-500">
            By continuing, you agree to our Terms of Service and Privacy Policy
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
