"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  MapPin,
  CreditCard,
  CheckCircle2,
  ShoppingBag,
  Clock,
  AlertCircle,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import toast from "react-hot-toast";
import { Badge } from "@/components/ui/badge";
import { validatePincodeForCity, getCityFromPincode, getPincodesForCity } from "@/lib/pincode-data";

type CheckoutStep = "delivery" | "payment" | "review";

interface DeliveryFeeBreakdown {
  baseRate: number;
  distanceFee: number;
  volumeDiscount: number;
  totalFee: number;
  distance: number;
  freeDeliveryThreshold: number;
}

interface VendorCredit {
  hasCredit: boolean;
  creditLimit: number;
  creditOutstanding: number;
  availableCredit: number;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { items, getTotalPrice, getTotalItems, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState<CheckoutStep>("delivery");
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [serverErrors, setServerErrors] = useState<string[]>([]);
  const [deliveryFees, setDeliveryFees] = useState<Record<string, DeliveryFeeBreakdown>>({});
  const [vendorCredit, setVendorCredit] = useState<VendorCredit | null>(null);
  const [loadingDeliveryFees, setLoadingDeliveryFees] = useState(true);

  const [formData, setFormData] = useState({
    deliveryAddress: "",
    deliveryCity: "",
    deliveryState: "Maharashtra",
    deliveryPincode: "",
    contactPhone: "",
    deliveryNotes: "",
    deliverySlot: "5-8 AM",
    paymentMethod: "CREDIT",
  });

  // Load selected location from localStorage on mount
  useEffect(() => {
    const savedLocation = localStorage.getItem("vendorDeliveryLocation");
    if (savedLocation) {
      try {
        const location = JSON.parse(savedLocation);
        setFormData(prev => ({
          ...prev,
          deliveryCity: location.city || "",
          deliveryState: location.state || "Maharashtra",
          deliveryPincode: location.pincode || "",
        }));
      } catch (e) {
        console.error("Failed to parse saved location:", e);
      }
    }
  }, []);

  // Calculate delivery fees for each supplier
  useEffect(() => {
    async function calculateDeliveryFees() {
      setLoadingDeliveryFees(true);
      try {
        // Group items by supplier
        const supplierGroups = items.reduce((acc, item) => {
          const supplierId = item.product.supplier.id;
          if (!acc[supplierId]) {
            acc[supplierId] = {
              supplierId,
              items: [],
              subtotal: 0,
            };
          }
          acc[supplierId].items.push(item);
          acc[supplierId].subtotal += item.product.basePrice * item.quantity;
          return acc;
        }, {} as Record<string, { supplierId: string; items: any[]; subtotal: number }>);

        // Calculate delivery fee for each supplier
        const fees: Record<string, DeliveryFeeBreakdown> = {};

        for (const group of Object.values(supplierGroups)) {
          try {
            const res = await fetch("/api/delivery-fee", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                cartValue: group.subtotal,
                supplierId: group.supplierId,
                deliveryLat: null, // TODO: Add geocoding when address is entered
                deliveryLng: null,
              }),
            });

            if (res.ok) {
              const data = await res.json();
              fees[group.supplierId] = data.breakdown;
            }
          } catch (error) {
            console.error(`Failed to calculate delivery fee for supplier ${group.supplierId}:`, error);
          }
        }

        setDeliveryFees(fees);
      } catch (error) {
        console.error("Failed to calculate delivery fees:", error);
      } finally {
        setLoadingDeliveryFees(false);
      }
    }

    if (items.length > 0) {
      calculateDeliveryFees();
    } else {
      setLoadingDeliveryFees(false);
    }
  }, [items]);

  // Fetch vendor credit information
  useEffect(() => {
    async function fetchVendorCredit() {
      try {
        const res = await fetch("/api/vendor/credit");
        if (res.ok) {
          const data = await res.json();
          setVendorCredit(data.credit);
        }
      } catch (error) {
        console.error("Failed to fetch vendor credit:", error);
      }
    }

    if (session?.user?.id) {
      fetchVendorCredit();
    }
  }, [session]);

  // Helper function to calculate total delivery fees
  const getTotalDeliveryFee = () => {
    if (!deliveryFees || Object.keys(deliveryFees).length === 0) return 0;
    return Object.values(deliveryFees).reduce((total, fee) => total + fee.totalFee, 0);
  };

  // Helper function to get grand total (cart + delivery)
  const getGrandTotal = () => {
    try {
      return getTotalPrice() + getTotalDeliveryFee();
    } catch (error) {
      console.error("Error calculating grand total:", error);
      return getTotalPrice();
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });

    // Clear validation error for this field when user starts typing
    if (validationErrors[name]) {
      setValidationErrors({
        ...validationErrors,
        [name]: "",
      });
    }
  };

  // Real-time pincode validation when user finishes typing
  const handlePincodeBlur = () => {
    if (formData.deliveryPincode && formData.deliveryCity && /^[0-9]{6}$/.test(formData.deliveryPincode)) {
      const isValid = validatePincodeForCity(formData.deliveryPincode, formData.deliveryCity);
      if (!isValid) {
        const actualCity = getCityFromPincode(formData.deliveryPincode);
        if (actualCity) {
          setValidationErrors(prev => ({
            ...prev,
            deliveryPincode: `This pincode belongs to ${actualCity}, not ${formData.deliveryCity}. Please enter a valid ${formData.deliveryCity} pincode.`,
          }));
        } else {
          setValidationErrors(prev => ({
            ...prev,
            deliveryPincode: `This pincode is not recognized in our database. Please verify the pincode for ${formData.deliveryCity}.`,
          }));
        }
      }
    }
  };

  const validateDeliveryInfo = () => {
    const errors: Record<string, string> = {};

    // Validate required fields
    if (!formData.deliveryAddress || formData.deliveryAddress.trim().length < 10) {
      errors.deliveryAddress = "Please enter a complete street address (at least 10 characters)";
    }

    if (!formData.deliveryCity || formData.deliveryCity.trim().length < 2) {
      errors.deliveryCity = "City is required";
    }

    if (!formData.deliveryState || formData.deliveryState.trim().length < 2) {
      errors.deliveryState = "State is required";
    }

    if (!formData.deliveryPincode) {
      errors.deliveryPincode = "Pincode is required";
    } else if (!/^[0-9]{6}$/.test(formData.deliveryPincode)) {
      errors.deliveryPincode = "Please enter a valid 6-digit pincode";
    } else if (formData.deliveryCity) {
      // CRITICAL: Validate pincode matches city
      const isValid = validatePincodeForCity(formData.deliveryPincode, formData.deliveryCity);
      if (!isValid) {
        const actualCity = getCityFromPincode(formData.deliveryPincode);
        if (actualCity) {
          errors.deliveryPincode = `This pincode belongs to ${actualCity}, not ${formData.deliveryCity}. Please enter a valid ${formData.deliveryCity} pincode.`;
        } else {
          errors.deliveryPincode = `This pincode is not recognized in our database. Please verify the pincode for ${formData.deliveryCity}.`;
        }
      }
    }

    if (!formData.contactPhone) {
      errors.contactPhone = "Contact phone is required";
    } else if (!/^[0-9]{10}$/.test(formData.contactPhone)) {
      errors.contactPhone = "Please enter a valid 10-digit phone number";
    }

    // Note: Removed strict city validation - vendors can deliver to any valid address
    // Server-side validation will check if suppliers can deliver to this location

    setValidationErrors(errors);

    if (Object.keys(errors).length > 0) {
      toast.error("Please fix the errors in the form");
      return false;
    }

    return true;
  };

  const handleNext = () => {
    if (currentStep === "delivery") {
      if (validateDeliveryInfo()) {
        setCurrentStep("payment");
      }
    } else if (currentStep === "payment") {
      setCurrentStep("review");
    }
  };

  const handleBack = () => {
    if (currentStep === "payment") {
      setCurrentStep("delivery");
    } else if (currentStep === "review") {
      setCurrentStep("payment");
    }
  };

  const handleRazorpayPayment = async (orderId: string) => {
    try {
      const res = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to create payment order");
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: data.amount,
        currency: data.currency,
        name: "VEEGIE",
        description: `Order #${data.orderNumber}`,
        order_id: data.razorpayOrderId,
        handler: async function (response: any) {
          try {
            const verifyRes = await fetch("/api/payment/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: orderId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();

            if (!verifyRes.ok) {
              throw new Error(verifyData.error || "Payment verification failed");
            }

            toast.success("Payment successful! Order confirmed.");
            clearCart();
            router.push(`/orders/${orderId}`);
          } catch (error: any) {
            console.error("Payment verification error:", error);
            toast.error(error.message || "Payment verification failed");
          }
        },
        prefill: {
          name: formData.deliveryAddress,
          contact: formData.contactPhone,
        },
        theme: {
          color: "#16a34a",
        },
      };

      const rzp = new (window as any).Razorpay(options);

      rzp.on("payment.failed", function (response: any) {
        toast.error("Payment failed. Please try again.");
        console.error("Payment failed:", response.error);
      });

      rzp.open();
    } catch (error: any) {
      console.error("Razorpay payment error:", error);
      toast.error(error.message || "Failed to initiate payment");
      throw error;
    }
  };

  const handleSubmit = async () => {
    if (items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    try {
      setLoading(true);
      setServerErrors([]); // Clear previous errors

      const orderData = {
        items: items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
          pricePerUnit: item.product.basePrice,
        })),
        deliveryAddress: {
          street: formData.deliveryAddress,
          city: formData.deliveryCity,
          state: formData.deliveryState,
          pincode: formData.deliveryPincode,
          full: `${formData.deliveryAddress}, ${formData.deliveryCity}, ${formData.deliveryState} - ${formData.deliveryPincode}`,
        },
        contactPhone: formData.contactPhone,
        deliveryNotes: formData.deliveryNotes,
        deliverySlot: formData.deliverySlot,
        paymentMethod: formData.paymentMethod,
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });

      const data = await res.json();

      if (!res.ok) {
        // Handle validation errors from server
        if (data.details && Array.isArray(data.details)) {
          setServerErrors(data.details);

          // Try to map errors to specific fields
          const fieldErrors: Record<string, string> = {};

          data.details.forEach((error: string) => {
            const lowerError = error.toLowerCase();

            if (lowerError.includes("pincode") || lowerError.includes("pin code")) {
              fieldErrors.deliveryPincode = error;
            } else if (lowerError.includes("city")) {
              fieldErrors.deliveryCity = error;
            } else if (lowerError.includes("address") || lowerError.includes("location") || lowerError.includes("deliver")) {
              fieldErrors.deliveryAddress = error;
            } else if (lowerError.includes("phone")) {
              fieldErrors.contactPhone = error;
            }
          });

          if (Object.keys(fieldErrors).length > 0) {
            setValidationErrors(fieldErrors);
            setCurrentStep("delivery"); // Go back to delivery step
          }

          toast.error(data.details[0] || data.error);
        } else {
          throw new Error(data.error || "Failed to create order");
        }
        return;
      }

      if (formData.paymentMethod === "UPI") {
        await handleRazorpayPayment(data.order.id);
      } else {
        toast.success("Order placed successfully!");
        clearCart();
        router.push(`/orders/${data.order.id}`);
      }
    } catch (error: Error | unknown) {
      console.error("Checkout error:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to place order";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <ShoppingBag className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Cart is Empty</h2>
            <p className="text-gray-600 mb-6">Add items to cart before checkout</p>
            <Link href="/products">
              <Button>Browse Products</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const steps = [
    { id: "delivery" as CheckoutStep, name: "Delivery", icon: MapPin },
    { id: "payment" as CheckoutStep, name: "Payment", icon: CreditCard },
    { id: "review" as CheckoutStep, name: "Review", icon: CheckCircle2 },
  ];

  const currentStepIndex = steps.findIndex((s) => s.id === currentStep);

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Link href="/cart">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Cart
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-4">Secure Checkout</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between max-w-2xl mx-auto">
            {steps.map((step, index) => {
              const StepIcon = step.icon;
              const isCompleted = index < currentStepIndex;
              const isCurrent = step.id === currentStep;

              return (
                <div key={step.id} className="flex items-center flex-1">
                  <div className="flex flex-col items-center flex-1">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all ${
                        isCompleted
                          ? "bg-green-600 border-green-600 text-white"
                          : isCurrent
                          ? "bg-white border-green-600 text-green-600"
                          : "bg-white border-gray-300 text-gray-400"
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-6 w-6" />
                      ) : (
                        <StepIcon className="h-6 w-6" />
                      )}
                    </div>
                    <span
                      className={`text-sm mt-2 font-medium ${
                        isCurrent ? "text-green-700" : "text-gray-600"
                      }`}
                    >
                      {step.name}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`h-0.5 flex-1 mx-4 ${
                        isCompleted ? "bg-green-600" : "bg-gray-300"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            {/* Step 1: Delivery Information */}
            {currentStep === "delivery" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Delivery Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                    <div className="flex items-start gap-3">
                      <Clock className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-blue-900">
                          Early Morning Delivery
                        </p>
                        <p className="text-sm text-blue-700">
                          Your order will be delivered between 5-8 AM tomorrow
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="deliveryAddress">Street Address *</Label>
                    <Textarea
                      id="deliveryAddress"
                      name="deliveryAddress"
                      value={formData.deliveryAddress}
                      onChange={handleInputChange}
                      placeholder="Enter your complete address"
                      required
                      rows={3}
                      className={validationErrors.deliveryAddress ? "border-red-500" : ""}
                    />
                    {validationErrors.deliveryAddress && (
                      <div className="flex items-center gap-2 mt-1 text-sm text-red-600">
                        <AlertCircle className="h-4 w-4" />
                        <span>{validationErrors.deliveryAddress}</span>
                      </div>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="deliveryCity">City *</Label>
                      <Input
                        id="deliveryCity"
                        name="deliveryCity"
                        value={formData.deliveryCity}
                        onChange={handleInputChange}
                        placeholder="City"
                        required
                        className={validationErrors.deliveryCity ? "border-red-500" : ""}
                      />
                      {validationErrors.deliveryCity && (
                        <div className="flex items-center gap-2 mt-1 text-sm text-red-600">
                          <AlertCircle className="h-4 w-4" />
                          <span>{validationErrors.deliveryCity}</span>
                        </div>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="deliveryState">State *</Label>
                      <Input
                        id="deliveryState"
                        name="deliveryState"
                        value={formData.deliveryState}
                        onChange={handleInputChange}
                        placeholder="State"
                        required
                        className={validationErrors.deliveryState ? "border-red-500" : ""}
                      />
                      {validationErrors.deliveryState && (
                        <div className="flex items-center gap-2 mt-1 text-sm text-red-600">
                          <AlertCircle className="h-4 w-4" />
                          <span>{validationErrors.deliveryState}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="deliveryPincode">Pincode *</Label>
                      <Input
                        id="deliveryPincode"
                        name="deliveryPincode"
                        value={formData.deliveryPincode}
                        onChange={handleInputChange}
                        onBlur={handlePincodeBlur}
                        placeholder="6-digit pincode"
                        required
                        pattern="[0-9]{6}"
                        maxLength={6}
                        list="pincode-suggestions"
                        className={validationErrors.deliveryPincode ? "border-red-500" : ""}
                      />
                      <datalist id="pincode-suggestions">
                        {formData.deliveryCity && getPincodesForCity(formData.deliveryCity).slice(0, 20).map((data) => (
                          <option key={data.pincode} value={data.pincode}>
                            {data.area ? `${data.area} - ${data.pincode}` : data.pincode}
                          </option>
                        ))}
                      </datalist>
                      {validationErrors.deliveryPincode && (
                        <div className="flex items-center gap-2 mt-1 text-sm text-red-600">
                          <AlertCircle className="h-4 w-4" />
                          <span>{validationErrors.deliveryPincode}</span>
                        </div>
                      )}
                      {formData.deliveryCity && !validationErrors.deliveryPincode && (
                        <p className="text-xs text-gray-500 mt-1">
                          Valid {formData.deliveryCity} pincodes start with {getPincodesForCity(formData.deliveryCity)[0]?.pincode.substring(0, 3)}xxx
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="contactPhone">Contact Phone *</Label>
                      <Input
                        id="contactPhone"
                        name="contactPhone"
                        value={formData.contactPhone}
                        onChange={handleInputChange}
                        placeholder="10-digit phone"
                        required
                        pattern="[0-9]{10}"
                        maxLength={10}
                        className={validationErrors.contactPhone ? "border-red-500" : ""}
                      />
                      {validationErrors.contactPhone && (
                        <div className="flex items-center gap-2 mt-1 text-sm text-red-600">
                          <AlertCircle className="h-4 w-4" />
                          <span>{validationErrors.contactPhone}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="deliveryNotes">Delivery Notes (Optional)</Label>
                    <Textarea
                      id="deliveryNotes"
                      name="deliveryNotes"
                      value={formData.deliveryNotes}
                      onChange={handleInputChange}
                      placeholder="Any special instructions for delivery"
                      rows={2}
                    />
                  </div>

                  <div className="flex justify-end pt-4">
                    <Button onClick={handleNext} size="lg">
                      Continue to Payment
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step 2: Payment Method */}
            {currentStep === "payment" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Payment Method
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <RadioGroup
                    value={formData.paymentMethod}
                    onValueChange={(value) =>
                      setFormData({ ...formData, paymentMethod: value })
                    }
                  >
                    <div className={`flex items-center space-x-2 p-4 border-2 rounded-lg ${
                      vendorCredit?.hasCredit && !vendorCredit?.creditSuspended
                        ? "border-green-600 bg-green-50"
                        : "border-gray-300 bg-gray-50"
                    }`}>
                      <RadioGroupItem
                        value="CREDIT"
                        id="credit"
                        disabled={!vendorCredit?.hasCredit || vendorCredit?.creditSuspended}
                      />
                      <Label htmlFor="credit" className="flex-1 cursor-pointer">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-semibold text-green-900">Net-7 Credit</div>
                            <div className="text-sm text-green-700">
                              Pay within 7 days of delivery
                            </div>
                          </div>
                          {vendorCredit?.hasCredit && !vendorCredit?.creditSuspended && (
                            <Badge className="bg-green-600">Enabled</Badge>
                          )}
                          {!vendorCredit?.hasCredit && (
                            <Badge variant="outline" className="text-gray-500">Not Available</Badge>
                          )}
                        </div>
                      </Label>
                    </div>

                    <div className="flex items-center space-x-2 p-4 border rounded-lg hover:border-gray-400 transition-colors">
                      <RadioGroupItem value="COD" id="cod" />
                      <Label htmlFor="cod" className="flex-1 cursor-pointer">
                        <div className="font-semibold">Cash on Delivery</div>
                        <div className="text-sm text-gray-500">
                          Pay when you receive your order
                        </div>
                      </Label>
                    </div>

                    <div className="flex items-center space-x-2 p-4 border rounded-lg bg-gray-50">
                      <RadioGroupItem value="UPI" id="upi" />
                      <Label htmlFor="upi" className="flex-1 cursor-pointer">
                        <div className="font-semibold">UPI / Online Payment</div>
                        <div className="text-sm text-gray-500">
                          Pay via UPI, Cards, Net Banking (Razorpay)
                        </div>
                      </Label>
                    </div>
                  </RadioGroup>

                  {formData.paymentMethod === "CREDIT" && vendorCredit?.hasCredit && (
                    <div className="space-y-3">
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-semibold text-green-900">Credit Limit</span>
                          <span className="text-sm font-bold text-green-700">
                            {formatPrice(vendorCredit.creditLimit)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm text-green-700">Outstanding</span>
                          <span className="text-sm text-green-700">
                            {formatPrice(vendorCredit.creditOutstanding)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center pt-2 border-t border-green-200">
                          <span className="text-sm font-semibold text-green-900">Available Credit</span>
                          <span className="text-lg font-bold text-green-700">
                            {formatPrice(vendorCredit.availableCredit)}
                          </span>
                        </div>
                      </div>

                      {vendorCredit.availableCredit < getGrandTotal() && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                          <p className="text-sm text-red-800">
                            <strong>Warning:</strong> Insufficient credit available for this order.
                            Available: {formatPrice(vendorCredit.availableCredit)}, Required: {formatPrice(getGrandTotal())}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {formData.paymentMethod === "CREDIT" && !vendorCredit?.hasCredit && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="text-sm text-blue-800">
                        <strong>Credit Not Available:</strong> Credit facility is available for verified vendors with 45+ days of order history.
                        Please contact support to enable credit for your account.
                      </p>
                    </div>
                  )}

                  <div className="flex gap-3 pt-4">
                    <Button onClick={handleBack} variant="outline" size="lg">
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Back
                    </Button>
                    <Button onClick={handleNext} size="lg" className="flex-1">
                      Review Order
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step 3: Review Order */}
            {currentStep === "review" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5" />
                    Review Your Order
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Delivery Details */}
                  <div>
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      Delivery Address
                    </h3>
                    <div className="bg-gray-50 p-4 rounded-lg space-y-1 text-sm">
                      <p className="font-medium">{formData.deliveryAddress}</p>
                      <p>
                        {formData.deliveryCity}, {formData.deliveryState} - {formData.deliveryPincode}
                      </p>
                      <p className="text-gray-600">Phone: {formData.contactPhone}</p>
                      {formData.deliveryNotes && (
                        <p className="text-gray-600 italic">Note: {formData.deliveryNotes}</p>
                      )}
                    </div>
                  </div>

                  {/* Payment Method */}
                  <div>
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      <CreditCard className="h-4 w-4" />
                      Payment Method
                    </h3>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="font-medium">
                        {formData.paymentMethod === "CREDIT" && "Net-2 Credit (Pay in 2 days)"}
                        {formData.paymentMethod === "COD" && "Cash on Delivery"}
                        {formData.paymentMethod === "UPI" && "UPI / Online Payment"}
                      </p>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div>
                    <h3 className="font-semibold mb-3">Order Items ({getTotalItems()})</h3>
                    <div className="space-y-3">
                      {items.map((item) => (
                        <div key={item.product.id} className="flex gap-3 bg-gray-50 p-3 rounded-lg">
                          <div className="relative h-16 w-16 bg-white rounded flex-shrink-0">
                            <Image
                              src={item.product.image}
                              alt={item.product.name}
                              fill
                              className="object-cover rounded"
                            />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium text-sm">{item.product.name}</h4>
                            <p className="text-xs text-gray-600">
                              {item.quantity} {item.product.unit} × {formatPrice(item.product.basePrice)}
                            </p>
                            <p className="text-sm font-semibold text-green-700">
                              {formatPrice(item.product.basePrice * item.quantity)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button onClick={handleBack} variant="outline" size="lg">
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Back
                    </Button>
                    <Button
                      onClick={handleSubmit}
                      disabled={loading}
                      size="lg"
                      className="flex-1 bg-green-600 hover:bg-green-700"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                          Placing Order...
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-5 w-5 mr-2" />
                          Confirm & Place Order
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {loadingDeliveryFees ? (
                  <div className="space-y-2 animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-full"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Subtotal ({getTotalItems()} items)</span>
                      <span className="font-medium">{formatPrice(getTotalPrice())}</span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <div className="flex flex-col">
                        <span className="text-gray-600">Delivery Charges</span>
                        {getTotalDeliveryFee() === 0 && (
                          <span className="text-xs text-green-600">
                            Orders over ₹2000 get FREE delivery
                          </span>
                        )}
                      </div>
                      {getTotalDeliveryFee() === 0 ? (
                        <span className="text-green-600 font-medium">FREE</span>
                      ) : (
                        <span className="font-medium">{formatPrice(getTotalDeliveryFee())}</span>
                      )}
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">GST (Included)</span>
                      <span className="text-gray-600">-</span>
                    </div>

                    <div className="border-t pt-3">
                      <div className="flex justify-between items-baseline">
                        <span className="text-lg font-bold">Indicative Total</span>
                        <span className="text-2xl font-bold text-green-700">
                          {formatPrice(getGrandTotal())}
                        </span>
                      </div>
                      <p className="text-xs text-amber-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        Final price confirmed before dispatch
                      </p>
                    </div>
                  </div>
                )}

                <div className="border-t pt-4">
                  <div className="flex items-start gap-2 text-sm text-gray-600">
                    <Clock className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <p>Delivery: Tomorrow, {formData.deliverySlot}</p>
                  </div>
                </div>

                {getTotalDeliveryFee() === 0 && !loadingDeliveryFees && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <p className="text-xs text-green-800">
                      🎉 You&apos;re getting FREE delivery on this order!
                    </p>
                  </div>
                )}

                {getTotalPrice() < 200000 && getTotalPrice() >= 150000 && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-xs font-semibold text-blue-900 mb-1">
                      💡 Almost there!
                    </p>
                    <p className="text-xs text-blue-700">
                      Add {formatPrice(200000 - getTotalPrice())} more to get FREE delivery
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
