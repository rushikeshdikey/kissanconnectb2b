/**
 * Pricing Library
 *
 * Handles all pricing calculations for the B2B marketplace:
 * - Indicative pricing with variance bands
 * - Subscription-based delivery fees
 * - Final price calculation from mandi rates
 * - Credit validation
 */

import { prisma } from "@/lib/db";
import { PriceStatus } from "@prisma/client";

// ============================================
// TYPES
// ============================================

export interface PricingResult {
  indicativeSubtotal: number; // in paise
  indicativeTotal: number; // in paise
  deliveryFee: number; // in paise
  items: Array<{
    productId: string;
    indicativePricePerUnit: number; // in paise
    indicativeSubtotal: number; // in paise
    quantity: number;
    variance: {
      min: number; // in paise
      max: number; // in paise
    };
  }>;
}

export interface FinalizationResult {
  ordersFinalized: number;
  totalAmountFinalized: number; // in paise
  errors: Array<{
    orderId: string;
    error: string;
  }>;
}

export interface DailyPriceInfo {
  basePrice: number; // in paise
  varianceMin: number; // in paise
  varianceMax: number; // in paise
  displayPrice: number; // in paise (base price)
  priceRange: {
    min: number; // in paise
    max: number; // in paise
  };
}

// ============================================
// DELIVERY FEE CALCULATION
// ============================================

/**
 * Calculate delivery fee based on vendor's subscription plan
 */
export async function calculateDeliveryFee(vendorId: string): Promise<number> {
  const vendor = await prisma.vendor.findUnique({
    where: { id: vendorId },
    include: {
      SubscriptionPlan: true,
    },
  });

  if (!vendor) {
    throw new Error("Vendor not found");
  }

  // Check if subscription is valid
  const now = new Date();
  const hasValidSubscription =
    vendor.subscriptionValidTill &&
    vendor.subscriptionValidTill > now;

  // If no valid subscription, use FREE plan
  if (!hasValidSubscription || !vendor.SubscriptionPlan) {
    const freePlan = await prisma.subscriptionPlan.findFirst({
      where: { code: "FREE" },
    });
    return freePlan?.deliveryFee || 2900; // Default ₹29
  }

  return vendor.SubscriptionPlan.deliveryFee;
}

// ============================================
// DAILY PRICING
// ============================================

/**
 * Get daily product price for a specific date
 * Falls back to Product.basePrice if no daily price exists
 */
export async function getDailyProductPrice(
  productId: string,
  date: Date = new Date()
): Promise<DailyPriceInfo> {
  // Normalize date to start of day
  const dateOnly = new Date(date.toISOString().split('T')[0]);

  // Try to get daily price
  const dailyPrice = await prisma.dailyProductPrice.findUnique({
    where: {
      productId_date: {
        productId,
        date: dateOnly,
      },
    },
  });

  if (dailyPrice) {
    return {
      basePrice: dailyPrice.basePrice,
      varianceMin: dailyPrice.varianceMin,
      varianceMax: dailyPrice.varianceMax,
      displayPrice: dailyPrice.basePrice,
      priceRange: {
        min: dailyPrice.basePrice + dailyPrice.varianceMin,
        max: dailyPrice.basePrice + dailyPrice.varianceMax,
      },
    };
  }

  // Fallback to product base price with default variance (±₹4 = ±400 paise)
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { basePrice: true },
  });

  if (!product) {
    throw new Error(`Product ${productId} not found`);
  }

  const defaultVariance = 400; // ±₹4 in paise

  return {
    basePrice: product.basePrice,
    varianceMin: -defaultVariance,
    varianceMax: defaultVariance,
    displayPrice: product.basePrice,
    priceRange: {
      min: product.basePrice - defaultVariance,
      max: product.basePrice + defaultVariance,
    },
  };
}

// ============================================
// INDICATIVE PRICING CALCULATION
// ============================================

/**
 * Calculate indicative prices for order items
 * This is called when vendor places an order
 */
export async function calculateIndicativePrices(
  items: Array<{
    productId: string;
    quantity: number;
  }>,
  vendorId: string,
  orderDate: Date = new Date()
): Promise<PricingResult> {
  const deliveryFee = await calculateDeliveryFee(vendorId);

  const pricedItems = await Promise.all(
    items.map(async (item) => {
      const priceInfo = await getDailyProductPrice(item.productId, orderDate);

      return {
        productId: item.productId,
        quantity: item.quantity,
        indicativePricePerUnit: priceInfo.displayPrice,
        indicativeSubtotal: priceInfo.displayPrice * item.quantity,
        variance: {
          min: priceInfo.varianceMin,
          max: priceInfo.varianceMax,
        },
      };
    })
  );

  const indicativeSubtotal = pricedItems.reduce(
    (sum, item) => sum + item.indicativeSubtotal,
    0
  );

  const indicativeTotal = indicativeSubtotal + deliveryFee;

  return {
    indicativeSubtotal,
    indicativeTotal,
    deliveryFee,
    items: pricedItems,
  };
}

// ============================================
// FINAL PRICING CALCULATION
// ============================================

/**
 * Calculate final price for an item based on mandi rates
 * Applied during price finalization (3:00-3:30 AM)
 */
async function calculateFinalPrice(
  productId: string,
  quantity: number,
  indicativePrice: number,
  date: Date
): Promise<{
  finalPricePerUnit: number;
  finalSubtotal: number;
  varianceApplied: number;
}> {
  const priceInfo = await getDailyProductPrice(productId, date);

  // In a real system, you might have actual mandi rates
  // For now, we'll simulate by choosing a price within the variance range
  // In production, this would come from actual market data

  // Calculate final price (this is where you'd integrate mandi API)
  // For now, we'll use the base price (no variance)
  // You can add logic here to fetch actual rates from external APIs

  const finalPricePerUnit = priceInfo.basePrice;
  const finalSubtotal = finalPricePerUnit * quantity;
  const varianceApplied = finalPricePerUnit - indicativePrice;

  // Validate that final price is within allowed variance
  const minAllowed = indicativePrice + priceInfo.varianceMin;
  const maxAllowed = indicativePrice + priceInfo.varianceMax;

  if (finalPricePerUnit < minAllowed || finalPricePerUnit > maxAllowed) {
    console.warn(
      `Warning: Final price ${finalPricePerUnit} for product ${productId} ` +
      `is outside allowed range [${minAllowed}, ${maxAllowed}]`
    );
    // Clamp to allowed range
    const clampedPrice = Math.max(minAllowed, Math.min(maxAllowed, finalPricePerUnit));
    return {
      finalPricePerUnit: clampedPrice,
      finalSubtotal: clampedPrice * quantity,
      varianceApplied: clampedPrice - indicativePrice,
    };
  }

  return {
    finalPricePerUnit,
    finalSubtotal,
    varianceApplied,
  };
}

// ============================================
// PRICE FINALIZATION (3:00-3:30 AM)
// ============================================

/**
 * Finalize prices for all pending orders for a specific date
 * This should be called at 3:00-3:30 AM after mandi rates are known
 */
export async function finalizePricesForDate(
  date: Date = new Date()
): Promise<FinalizationResult> {
  const startOfDay = new Date(date.toISOString().split('T')[0]);
  const endOfDay = new Date(startOfDay);
  endOfDay.setDate(endOfDay.getDate() + 1);

  // Find all orders that:
  // 1. Have priceStatus = PENDING
  // 2. Delivery slot is today
  // 3. Status is PENDING or CONFIRMED
  const ordersToFinalize = await prisma.order.findMany({
    where: {
      priceStatus: PriceStatus.PENDING,
      deliverySlot: {
        gte: startOfDay,
        lt: endOfDay,
      },
      status: {
        in: ["PENDING", "CONFIRMED"],
      },
    },
    include: {
      OrderItem: true,
      Vendor: true,
    },
  });

  console.log(`Found ${ordersToFinalize.length} orders to finalize for ${date.toISOString()}`);

  const results: FinalizationResult = {
    ordersFinalized: 0,
    totalAmountFinalized: 0,
    errors: [],
  };

  for (const order of ordersToFinalize) {
    try {
      // Calculate final prices for all items
      const finalizedItems = await Promise.all(
        order.OrderItem.map(async (item) => {
          const finalPricing = await calculateFinalPrice(
            item.productId,
            item.quantity,
            item.indicativePricePerUnit || item.pricePerUnit,
            date
          );

          return {
            itemId: item.id,
            ...finalPricing,
          };
        })
      );

      // Calculate final totals
      const finalSubtotal = finalizedItems.reduce(
        (sum, item) => sum + item.finalSubtotal,
        0
      );
      const finalTotal = finalSubtotal + order.deliveryFeeApplied;

      // Update order and items in transaction
      await prisma.$transaction(async (tx) => {
        // Update order
        await tx.order.update({
          where: { id: order.id },
          data: {
            priceStatus: PriceStatus.FINALIZED,
            finalSubtotal,
            finalTotal,
            pricingFinalizedAt: new Date(),
          },
        });

        // Update all order items
        for (const item of finalizedItems) {
          await tx.orderItem.update({
            where: { id: item.itemId },
            data: {
              finalPricePerUnit: item.finalPricePerUnit,
              finalSubtotal: item.finalSubtotal,
              varianceApplied: item.varianceApplied,
            },
          });
        }

        // If payment method is CREDIT, update vendor's credit outstanding
        if (order.paymentMethod === "CREDIT") {
          await tx.vendor.update({
            where: { id: order.vendorId },
            data: {
              creditOutstanding: {
                increment: finalTotal,
              },
            },
          });
        }
      }, {
        maxWait: 10000,
        timeout: 20000,
      });

      results.ordersFinalized++;
      results.totalAmountFinalized += finalTotal;

      console.log(`✅ Finalized order ${order.orderNumber}: ₹${finalTotal / 100}`);

    } catch (error: any) {
      console.error(`❌ Error finalizing order ${order.orderNumber}:`, error);
      results.errors.push({
        orderId: order.id,
        error: error.message,
      });
    }
  }

  return results;
}

// ============================================
// CREDIT VALIDATION
// ============================================

/**
 * Validate if vendor can place a credit order
 */
export async function validateCreditOrder(
  vendorId: string,
  orderTotal: number // in paise
): Promise<{
  isValid: boolean;
  reason?: string;
  availableCredit?: number;
}> {
  const vendor = await prisma.vendor.findUnique({
    where: { id: vendorId },
    select: {
      hasCredit: true,
      creditLimit: true,
      creditOutstanding: true,
      creditSuspended: true,
      creditApprovedAt: true,
    },
  });

  if (!vendor) {
    return {
      isValid: false,
      reason: "Vendor not found",
    };
  }

  // Check if credit is enabled
  if (!vendor.hasCredit) {
    return {
      isValid: false,
      reason: "Credit facility not enabled for this account. Please contact support.",
    };
  }

  // Check if credit is suspended
  if (vendor.creditSuspended) {
    return {
      isValid: false,
      reason: "Credit facility is currently suspended due to payment delays. Please clear outstanding dues.",
    };
  }

  // Calculate available credit
  const availableCredit = vendor.creditLimit - vendor.creditOutstanding;

  // Check if order total exceeds available credit
  if (orderTotal > availableCredit) {
    return {
      isValid: false,
      reason: `Insufficient credit. Available: ₹${availableCredit / 100}, Required: ₹${orderTotal / 100}`,
      availableCredit,
    };
  }

  return {
    isValid: true,
    availableCredit,
  };
}

// ============================================
// SUBSCRIPTION HELPERS
// ============================================

/**
 * Get vendor's current active subscription plan
 */
export async function getVendorSubscription(vendorId: string) {
  const vendor = await prisma.vendor.findUnique({
    where: { id: vendorId },
    include: {
      SubscriptionPlan: true,
    },
  });

  if (!vendor) {
    return null;
  }

  // Check if subscription is valid
  const now = new Date();
  const isValid = vendor.subscriptionValidTill && vendor.subscriptionValidTill > now;

  if (!isValid) {
    // Return FREE plan if subscription expired
    const freePlan = await prisma.subscriptionPlan.findFirst({
      where: { code: "FREE" },
    });
    return {
      plan: freePlan,
      isExpired: true,
      validTill: vendor.subscriptionValidTill,
    };
  }

  return {
    plan: vendor.SubscriptionPlan,
    isExpired: false,
    validTill: vendor.subscriptionValidTill,
  };
}

/**
 * Calculate potential savings if vendor upgrades subscription
 */
export async function calculateSubscriptionSavings(
  vendorId: string,
  targetPlanCode: string,
  estimatedMonthlyOrders: number = 20
) {
  const currentSub = await getVendorSubscription(vendorId);
  const targetPlan = await prisma.subscriptionPlan.findUnique({
    where: { code: targetPlanCode },
  });

  if (!currentSub || !targetPlan) {
    return null;
  }

  const currentPlan = currentSub.plan;
  if (!currentPlan) {
    return null;
  }

  // Calculate monthly costs
  const currentMonthlyCost =
    currentPlan.monthlyPrice +
    (currentPlan.deliveryFee * estimatedMonthlyOrders);

  const targetMonthlyCost =
    targetPlan.monthlyPrice +
    (targetPlan.deliveryFee * estimatedMonthlyOrders);

  const monthlySavings = currentMonthlyCost - targetMonthlyCost;

  return {
    currentPlan: {
      name: currentPlan.name,
      monthlyCost: currentMonthlyCost,
      monthlyFee: currentPlan.monthlyPrice,
      deliveryFeePerOrder: currentPlan.deliveryFee,
    },
    targetPlan: {
      name: targetPlan.name,
      monthlyCost: targetMonthlyCost,
      monthlyFee: targetPlan.monthlyPrice,
      deliveryFeePerOrder: targetPlan.deliveryFee,
    },
    monthlySavings,
    yearlySavings: monthlySavings * 12,
    breakEvenOrders: monthlySavings > 0
      ? Math.ceil(targetPlan.monthlyPrice / (currentPlan.deliveryFee - targetPlan.deliveryFee || 1))
      : null,
  };
}
