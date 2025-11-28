"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";

const vendorRegistrationSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Invalid Indian mobile number"),
  businessName: z.string().min(2, "Business name is required"),
  businessType: z.enum([
    "RESTAURANT",
    "RETAIL_SHOP",
    "HOTEL",
    "CATERER",
    "MESS",
    "OTHER",
  ]),
  gstNumber: z.string().optional(),
  street: z.string().min(5, "Street address is required"),
  area: z.string().min(2, "Area is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  pincode: z.string().regex(/^\d{6}$/, "Invalid pincode"),
  language: z.enum(["en", "hi"]).default("hi"),
});

const supplierRegistrationSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Invalid Indian mobile number"),
  businessName: z.string().min(2, "Business name is required"),
  type: z.enum(["FARMER", "MANDI_TRADER", "WHOLESALER"]),
  gstNumber: z.string().optional(),
  fssaiNumber: z.string().optional(),
  street: z.string().min(5, "Street address is required"),
  area: z.string().min(2, "Area is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  pincode: z.string().regex(/^\d{6}$/, "Invalid pincode"),
  deliveryRadius: z.number().min(1).max(100).default(10),
  minOrderValue: z.number().min(0).default(500),
});

type VendorRegistrationData = z.infer<typeof vendorRegistrationSchema>;
type SupplierRegistrationData = z.infer<typeof supplierRegistrationSchema>;

export default function RegisterPage() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userType, setUserType] = useState<"vendor" | "supplier">("vendor");

  // Vendor form
  const {
    register: registerVendor,
    handleSubmit: handleSubmitVendor,
    setValue: setValueVendor,
    watch: watchVendor,
    formState: { errors: errorsVendor },
  } = useForm<VendorRegistrationData>({
    resolver: zodResolver(vendorRegistrationSchema),
    defaultValues: {
      language: "hi",
    },
  });

  // Supplier form
  const {
    register: registerSupplier,
    handleSubmit: handleSubmitSupplier,
    setValue: setValueSupplier,
    watch: watchSupplier,
    formState: { errors: errorsSupplier },
  } = useForm<SupplierRegistrationData>({
    resolver: zodResolver(supplierRegistrationSchema),
    defaultValues: {
      deliveryRadius: 10,
      minOrderValue: 500,
    },
  });

  const businessType = watchVendor("businessType");
  const language = watchVendor("language");
  const supplierType = watchSupplier("type");
  const deliveryRadius = watchSupplier("deliveryRadius");
  const minOrderValue = watchSupplier("minOrderValue");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated" && session?.user) {
      // Pre-fill user data
      if (session.user.name) {
        setValueVendor("name", session.user.name);
        setValueSupplier("name", session.user.name);
      }

      // If user already has vendor profile, redirect to home
      if (session.user.hasVendorProfile) {
        router.push("/");
      }
    }
  }, [status, session, router, setValueVendor, setValueSupplier]);

  const onVendorSubmit = async (data: VendorRegistrationData) => {
    try {
      setIsSubmitting(true);

      const response = await fetch("/api/vendor/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Registration failed");
      }

      toast.success("Registration successful! Welcome to Kissan B2B Connect");

      // Update session to reflect vendor profile completion
      await update({
        hasVendorProfile: true,
      });

      // Redirect to home page
      router.push("/");
    } catch (error) {
      console.error("Registration error:", error);
      toast.error(error instanceof Error ? error.message : "Registration failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const onSupplierSubmit = async (data: SupplierRegistrationData) => {
    try {
      setIsSubmitting(true);

      const response = await fetch("/api/supplier/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Registration failed");
      }

      toast.success("Supplier registration successful! Welcome to Kissan B2B Connect");

      // Update session to reflect supplier profile completion
      await update({
        role: "SUPPLIER",
        hasSupplierProfile: true,
      });

      // Redirect to supplier dashboard
      router.push("/supplier/dashboard");
    } catch (error) {
      console.error("Supplier registration error:", error);
      toast.error(error instanceof Error ? error.message : "Supplier registration failed");
    } finally {
      setIsSubmitting(false);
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
    <div className="p-6 max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-green-800">
            Complete Your Profile
          </CardTitle>
          <CardDescription>
            {userType === "vendor"
              ? "Tell us about your business to start ordering fresh produce"
              : "Register as a supplier to sell your fresh produce"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* User Type Selection */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <Label className="text-base font-semibold mb-3 block">I want to register as:</Label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setUserType("vendor")}
                className={`p-4 border-2 rounded-lg text-left transition-all ${
                  userType === "vendor"
                    ? "border-green-600 bg-green-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="font-semibold text-green-700">🛒 Vendor (Buyer)</div>
                <div className="text-xs text-gray-600 mt-1">
                  Order fresh produce for my business
                </div>
              </button>
              <button
                type="button"
                onClick={() => setUserType("supplier")}
                className={`p-4 border-2 rounded-lg text-left transition-all ${
                  userType === "supplier"
                    ? "border-blue-600 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="font-semibold text-blue-700">🌾 Supplier (Seller)</div>
                <div className="text-xs text-gray-600 mt-1">
                  Sell fresh produce from mandi
                </div>
              </button>
            </div>
          </div>

          {userType === "supplier" ? (
          <form onSubmit={handleSubmitSupplier(onSupplierSubmit)} className="space-y-6">
            {/* Personal Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Personal Information</h3>

              <div className="space-y-2">
                <Label htmlFor="supplier-name">Full Name *</Label>
                <Input id="supplier-name" {...registerSupplier("name")} placeholder="Enter your full name" />
                {errorsSupplier.name && (
                  <p className="text-sm text-red-600">{errorsSupplier.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="supplier-phone">Mobile Number *</Label>
                <Input
                  id="supplier-phone"
                  {...registerSupplier("phone")}
                  placeholder="9876543210"
                  maxLength={10}
                />
                {errorsSupplier.phone && (
                  <p className="text-sm text-red-600">{errorsSupplier.phone.message}</p>
                )}
              </div>
            </div>

            {/* Business Information */}
            <div className="space-y-4 pt-4 border-t">
              <h3 className="font-semibold text-lg">Business Information</h3>

              <div className="space-y-2">
                <Label htmlFor="supplier-businessName">Business Name *</Label>
                <Input
                  id="supplier-businessName"
                  {...registerSupplier("businessName")}
                  placeholder="Enter your business/shop name"
                />
                {errorsSupplier.businessName && (
                  <p className="text-sm text-red-600">{errorsSupplier.businessName.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="supplier-type">Supplier Type *</Label>
                <Select
                  value={supplierType}
                  onValueChange={(value) => setValueSupplier("type", value as any)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select supplier type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FARMER">Farmer (किसान)</SelectItem>
                    <SelectItem value="MANDI_TRADER">Mandi Trader (मंडी व्यापारी)</SelectItem>
                    <SelectItem value="WHOLESALER">Wholesaler (थोक विक्रेता)</SelectItem>
                  </SelectContent>
                </Select>
                {errorsSupplier.type && (
                  <p className="text-sm text-red-600">{errorsSupplier.type.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="supplier-gstNumber">GST Number (Optional)</Label>
                <Input
                  id="supplier-gstNumber"
                  {...registerSupplier("gstNumber")}
                  placeholder="22AAAAA0000A1Z5"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="supplier-fssaiNumber">FSSAI Number (Optional)</Label>
                <Input
                  id="supplier-fssaiNumber"
                  {...registerSupplier("fssaiNumber")}
                  placeholder="12345678901234"
                />
                <p className="text-xs text-gray-500">Food safety license number if available</p>
              </div>
            </div>

            {/* Address Information */}
            <div className="space-y-4 pt-4 border-t">
              <h3 className="font-semibold text-lg">Business Address</h3>

              <div className="space-y-2">
                <Label htmlFor="supplier-street">Street Address *</Label>
                <Input
                  id="supplier-street"
                  {...registerSupplier("street")}
                  placeholder="Shop/Godown No., Street Name"
                />
                {errorsSupplier.street && (
                  <p className="text-sm text-red-600">{errorsSupplier.street.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="supplier-area">Area *</Label>
                  <Input id="supplier-area" {...registerSupplier("area")} placeholder="Area/Mandi" />
                  {errorsSupplier.area && (
                    <p className="text-sm text-red-600">{errorsSupplier.area.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="supplier-city">City *</Label>
                  <Input id="supplier-city" {...registerSupplier("city")} placeholder="Nagpur" />
                  {errorsSupplier.city && (
                    <p className="text-sm text-red-600">{errorsSupplier.city.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="supplier-state">State *</Label>
                  <Input id="supplier-state" {...registerSupplier("state")} placeholder="Maharashtra" />
                  {errorsSupplier.state && (
                    <p className="text-sm text-red-600">{errorsSupplier.state.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="supplier-pincode">Pincode *</Label>
                  <Input
                    id="supplier-pincode"
                    {...registerSupplier("pincode")}
                    placeholder="440001"
                    maxLength={6}
                  />
                  {errorsSupplier.pincode && (
                    <p className="text-sm text-red-600">{errorsSupplier.pincode.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Service Terms */}
            <div className="space-y-4 pt-4 border-t">
              <h3 className="font-semibold text-lg">Service Terms</h3>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="supplier-deliveryRadius">Delivery Radius (km) *</Label>
                  <Input
                    id="supplier-deliveryRadius"
                    type="number"
                    {...registerSupplier("deliveryRadius", { valueAsNumber: true })}
                    placeholder="10"
                    min="1"
                    max="100"
                  />
                  {errorsSupplier.deliveryRadius && (
                    <p className="text-sm text-red-600">{errorsSupplier.deliveryRadius.message}</p>
                  )}
                  <p className="text-xs text-gray-500">Maximum distance you can deliver</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="supplier-minOrderValue">Min Order Value (₹) *</Label>
                  <Input
                    id="supplier-minOrderValue"
                    type="number"
                    {...registerSupplier("minOrderValue", { valueAsNumber: true })}
                    placeholder="500"
                    min="0"
                  />
                  {errorsSupplier.minOrderValue && (
                    <p className="text-sm text-red-600">{errorsSupplier.minOrderValue.message}</p>
                  )}
                  <p className="text-xs text-gray-500">Minimum order amount to accept</p>
                </div>
              </div>
            </div>

            <Button type="submit" className="w-full h-12" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Creating Supplier Profile...
                </>
              ) : (
                "Complete Supplier Registration"
              )}
            </Button>
          </form>
          ) : (
          <form onSubmit={handleSubmitVendor(onVendorSubmit)} className="space-y-6">
            {/* Personal Information */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Personal Information</h3>

              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input id="name" {...registerVendor("name")} placeholder="Enter your full name" />
                {errorsVendor.name && (
                  <p className="text-sm text-red-600">{errorsVendor.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Mobile Number *</Label>
                <Input
                  id="phone"
                  {...registerVendor("phone")}
                  placeholder="9876543210"
                  maxLength={10}
                />
                {errorsVendor.phone && (
                  <p className="text-sm text-red-600">{errorsVendor.phone.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="language">Preferred Language *</Label>
                <Select value={language} onValueChange={(value) => setValueVendor("language", value as "en" | "hi")}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hi">Hindi (हिंदी)</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Business Information */}
            <div className="space-y-4 pt-4 border-t">
              <h3 className="font-semibold text-lg">Business Information</h3>

              <div className="space-y-2">
                <Label htmlFor="businessName">Business Name *</Label>
                <Input
                  id="businessName"
                  {...registerVendor("businessName")}
                  placeholder="Enter your business name"
                />
                {errorsVendor.businessName && (
                  <p className="text-sm text-red-600">{errorsVendor.businessName.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="businessType">Business Type *</Label>
                <Select
                  value={businessType}
                  onValueChange={(value) => setValueVendor("businessType", value as any)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select business type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="RESTAURANT">Restaurant</SelectItem>
                    <SelectItem value="RETAIL_SHOP">Retail Shop</SelectItem>
                    <SelectItem value="HOTEL">Hotel</SelectItem>
                    <SelectItem value="CATERER">Caterer</SelectItem>
                    <SelectItem value="MESS">Mess</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
                {errorsVendor.businessType && (
                  <p className="text-sm text-red-600">{errorsVendor.businessType.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="gstNumber">GST Number (Optional)</Label>
                <Input
                  id="gstNumber"
                  {...registerVendor("gstNumber")}
                  placeholder="22AAAAA0000A1Z5"
                />
              </div>
            </div>

            {/* Address Information */}
            <div className="space-y-4 pt-4 border-t">
              <h3 className="font-semibold text-lg">Business Address</h3>

              <div className="space-y-2">
                <Label htmlFor="street">Street Address *</Label>
                <Input
                  id="street"
                  {...registerVendor("street")}
                  placeholder="Building/Shop No., Street Name"
                />
                {errorsVendor.street && (
                  <p className="text-sm text-red-600">{errorsVendor.street.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="area">Area *</Label>
                  <Input id="area" {...registerVendor("area")} placeholder="Area/Locality" />
                  {errorsVendor.area && (
                    <p className="text-sm text-red-600">{errorsVendor.area.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="city">City *</Label>
                  <Input id="city" {...registerVendor("city")} placeholder="Pune" />
                  {errorsVendor.city && (
                    <p className="text-sm text-red-600">{errorsVendor.city.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="state">State *</Label>
                  <Input id="state" {...registerVendor("state")} placeholder="Maharashtra" />
                  {errorsVendor.state && (
                    <p className="text-sm text-red-600">{errorsVendor.state.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pincode">Pincode *</Label>
                  <Input
                    id="pincode"
                    {...registerVendor("pincode")}
                    placeholder="411001"
                    maxLength={6}
                  />
                  {errorsVendor.pincode && (
                    <p className="text-sm text-red-600">{errorsVendor.pincode.message}</p>
                  )}
                </div>
              </div>
            </div>

            <Button type="submit" className="w-full h-12" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Creating Profile...
                </>
              ) : (
                "Complete Registration"
              )}
            </Button>
          </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
