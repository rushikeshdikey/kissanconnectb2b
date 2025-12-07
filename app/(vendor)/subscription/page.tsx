"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Check, Crown, Zap, Store, Truck, AlertCircle, TrendingUp } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { toast } from "sonner";

interface SubscriptionPlan {
  id: string;
  name: string;
  code: string;
  monthlyPrice: number;
  deliveryFee: number;
  features: string[];
  isPriority: boolean;
  description?: string;
}

interface VendorSubscription {
  plan: {
    name: string;
    code: string;
    deliveryFee: number;
    monthlyPrice: number;
  } | null;
  isExpired: boolean;
  validTill: Date | null;
}

export default function SubscriptionPage() {
  const { data: session } = useSession();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [currentSubscription, setCurrentSubscription] = useState<VendorSubscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [changingPlan, setChangingPlan] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch available plans
      const plansRes = await fetch("/api/subscription-plans");
      if (plansRes.ok) {
        const plansData = await plansRes.json();
        setPlans(plansData.plans || []);
      }

      // Fetch current subscription
      const subRes = await fetch("/api/vendor/subscription");
      if (subRes.ok) {
        const subData = await subRes.json();
        setCurrentSubscription(subData.subscription);
      }
    } catch (error) {
      console.error("Failed to fetch subscription data:", error);
      toast.error("Failed to load subscription information");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePlan = async (planCode: string) => {
    if (!session?.user?.id) {
      toast.error("Please sign in to change your subscription");
      return;
    }

    setChangingPlan(planCode);

    try {
      const res = await fetch("/api/vendor/subscription", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ planCode }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || "Subscription plan changed successfully!");
        await fetchData(); // Refresh data
      } else {
        toast.error(data.error || "Failed to change subscription plan");
      }
    } catch (error) {
      console.error("Change plan error:", error);
      toast.error("An error occurred while changing your subscription");
    } finally {
      setChangingPlan(null);
    }
  };

  const getPlanIcon = (code: string) => {
    switch (code) {
      case "FREE":
        return <Store className="h-5 w-5" />;
      case "STANDARD":
        return <Truck className="h-5 w-5" />;
      case "PRO":
        return <Zap className="h-5 w-5" />;
      case "BUSINESS":
        return <Crown className="h-5 w-5" />;
      default:
        return <Store className="h-5 w-5" />;
    }
  };

  const isCurrentPlan = (planCode: string) => {
    return currentSubscription?.plan?.code === planCode;
  };

  const calculateMonthlySavings = (plan: SubscriptionPlan) => {
    if (!currentSubscription?.plan) return 0;

    // Assume average 20 deliveries per month
    const avgDeliveriesPerMonth = 20;

    const currentCost =
      currentSubscription.plan.monthlyPrice +
      (currentSubscription.plan.deliveryFee * avgDeliveriesPerMonth);

    const newCost =
      plan.monthlyPrice +
      (plan.deliveryFee * avgDeliveriesPerMonth);

    return currentCost - newCost;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Skeleton className="h-12 w-64 mb-2" />
        <Skeleton className="h-6 w-96 mb-8" />
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-96" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Subscription Plans</h1>
        <p className="text-gray-600">
          Choose a plan that fits your business needs and enjoy lower delivery fees
        </p>
      </div>

      {/* Current Plan Info */}
      {currentSubscription?.plan && (
        <Card className="mb-8 border-green-200 bg-green-50">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-green-600">Current Plan</Badge>
                  <h3 className="text-xl font-semibold text-gray-900">
                    {currentSubscription.plan.name}
                  </h3>
                </div>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>
                    Monthly Cost: <strong>{formatPrice(currentSubscription.plan.monthlyPrice)}</strong>
                  </p>
                  <p>
                    Delivery Fee: <strong>{formatPrice(currentSubscription.plan.deliveryFee)}</strong> per order
                  </p>
                  {currentSubscription.validTill && (
                    <p>
                      Valid Until:{" "}
                      <strong>
                        {new Date(currentSubscription.validTill).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </strong>
                    </p>
                  )}
                </div>
              </div>
              {currentSubscription.isExpired && (
                <Badge variant="destructive" className="flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  Expired
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Plans Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {plans.map((plan) => {
          const savings = calculateMonthlySavings(plan);
          const isCurrent = isCurrentPlan(plan.code);

          return (
            <Card
              key={plan.id}
              className={`relative overflow-hidden transition-all hover:shadow-lg ${
                isCurrent
                  ? "border-green-500 border-2"
                  : plan.isPriority
                  ? "border-amber-400 border-2"
                  : ""
              }`}
            >
              {plan.isPriority && !isCurrent && (
                <div className="absolute top-0 right-0 bg-amber-400 text-amber-900 text-xs font-bold px-3 py-1 rounded-bl-lg">
                  POPULAR
                </div>
              )}

              {isCurrent && (
                <div className="absolute top-0 right-0 bg-green-600 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                  ACTIVE
                </div>
              )}

              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  {getPlanIcon(plan.code)}
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                </div>
                <div className="mb-4">
                  <div className="text-3xl font-bold text-gray-900">
                    {formatPrice(plan.monthlyPrice)}
                    <span className="text-sm font-normal text-gray-600">/month</span>
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    {formatPrice(plan.deliveryFee)} per delivery
                  </div>
                </div>

                {!isCurrent && savings > 0 && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-2 mb-2">
                    <div className="flex items-center gap-1 text-xs text-green-700">
                      <TrendingUp className="h-3 w-3" />
                      <span className="font-semibold">
                        Save {formatPrice(Math.abs(savings))}/month
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-0.5">
                      Based on 20 deliveries/month
                    </p>
                  </div>
                )}

                {!isCurrent && savings < 0 && (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-2 mb-2">
                    <div className="text-xs text-gray-600">
                      +{formatPrice(Math.abs(savings))}/month vs current plan
                    </div>
                  </div>
                )}
              </CardHeader>

              <CardContent>
                <ul className="space-y-2 mb-6">
                  {plan.features?.map((feature: string, index: number) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  onClick={() => handleChangePlan(plan.code)}
                  disabled={isCurrent || changingPlan === plan.code}
                  className="w-full"
                  variant={isCurrent ? "outline" : "default"}
                >
                  {changingPlan === plan.code ? (
                    "Changing..."
                  ) : isCurrent ? (
                    "Current Plan"
                  ) : (
                    `Switch to ${plan.name}`
                  )}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* FAQ Section */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle>Frequently Asked Questions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-semibold text-gray-900 mb-1">
              When does my subscription start?
            </h4>
            <p className="text-sm text-gray-600">
              Your subscription starts immediately upon selection and is valid for 30 days from the date of activation.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-1">
              Can I change my plan anytime?
            </h4>
            <p className="text-sm text-gray-600">
              Yes, you can upgrade or downgrade your plan at any time. The new plan will take effect immediately with a new 30-day validity period.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-1">
              What happens when my subscription expires?
            </h4>
            <p className="text-sm text-gray-600">
              You will automatically revert to the FREE plan with ₹29 per delivery fee. You can renew your subscription at any time.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-1">
              How is the savings calculated?
            </h4>
            <p className="text-sm text-gray-600">
              Savings are calculated based on an average of 20 deliveries per month, comparing the total cost (monthly fee + delivery fees) between plans.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
