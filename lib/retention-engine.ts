/**
 * VEEGIE User Retention Engine
 *
 * Algorithm to keep vendors ordering consistently by:
 * 1. Predictive ordering based on purchase history
 * 2. Loyalty points and discounts
 * 3. Smart recommendations
 * 4. Price drop alerts
 */

import { prisma } from "./db";

export interface RetentionScore {
  score: number; // 0-100
  factors: {
    orderFrequency: number;
    orderValue: number;
    productVariety: number;
    loyaltyPoints: number;
  };
  recommendations: string[];
}

export interface PredictiveOrder {
  productId: string;
  productName: string;
  predictedQuantity: number;
  confidence: number; // 0-1
  reason: string;
  avgPrice: number;
  lastOrderedDays: number;
}

/**
 * Calculate vendor retention score
 */
export async function calculateRetentionScore(vendorId: string): Promise<RetentionScore> {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const sixtyDaysAgo = new Date();
  sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

  // Get recent orders
  const recentOrders = await prisma.order.findMany({
    where: {
      vendorId,
      createdAt: { gte: thirtyDaysAgo },
      status: { notIn: ["CANCELLED"] },
    },
    include: {
      OrderItem: {
        include: { Product: true },
      },
    },
  });

  // Calculate frequency score (0-25)
  const orderCount = recentOrders.length;
  const frequencyScore = Math.min(25, (orderCount / 12) * 25); // 12 orders/month = max

  // Calculate order value score (0-25)
  const totalValue = recentOrders.reduce((sum, order) => sum + order.total, 0);
  const avgOrderValue = orderCount > 0 ? totalValue / orderCount : 0;
  const valueScore = Math.min(25, (avgOrderValue / 200000) * 25); // ₹2000 avg = max

  // Calculate product variety score (0-25)
  const uniqueProducts = new Set(
    recentOrders.flatMap(order => order.OrderItem.map(item => item.productId))
  );
  const varietyScore = Math.min(25, (uniqueProducts.size / 20) * 25); // 20 products = max

  // Calculate loyalty points (0-25)
  const loyaltyPoints = await calculateLoyaltyPoints(vendorId);
  const loyaltyScore = Math.min(25, (loyaltyPoints / 1000) * 25); // 1000 points = max

  const totalScore = frequencyScore + valueScore + varietyScore + loyaltyScore;

  // Generate recommendations
  const recommendations: string[] = [];

  if (frequencyScore < 15) {
    recommendations.push("Order more frequently to unlock better prices");
  }
  if (valueScore < 15) {
    recommendations.push("Increase order value to get free delivery");
  }
  if (varietyScore < 15) {
    recommendations.push("Try new products to discover savings");
  }
  if (loyaltyScore < 15) {
    recommendations.push("Keep ordering to earn loyalty discounts");
  }

  return {
    score: Math.round(totalScore),
    factors: {
      orderFrequency: Math.round(frequencyScore),
      orderValue: Math.round(valueScore),
      productVariety: Math.round(varietyScore),
      loyaltyPoints: Math.round(loyaltyScore),
    },
    recommendations,
  };
}

/**
 * Predict what vendor will order next based on history
 */
export async function getPredictiveOrders(vendorId: string): Promise<PredictiveOrder[]> {
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

  // Get all past orders
  const pastOrders = await prisma.order.findMany({
    where: {
      vendorId,
      createdAt: { gte: ninetyDaysAgo },
      status: { notIn: ["CANCELLED"] },
    },
    include: {
      OrderItem: {
        include: { Product: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Analyze purchase patterns
  const productPatterns = new Map<string, {
    totalOrders: number;
    totalQuantity: number;
    avgQuantity: number;
    avgPrice: number;
    daysBetweenOrders: number[];
    lastOrderDate: Date;
    productName: string;
  }>();

  pastOrders.forEach(order => {
    order.OrderItem.forEach(item => {
      const existing = productPatterns.get(item.productId) || {
        totalOrders: 0,
        totalQuantity: 0,
        avgQuantity: 0,
        avgPrice: 0,
        daysBetweenOrders: [],
        lastOrderDate: order.createdAt,
        productName: item.Product.name,
      };

      existing.totalOrders++;
      existing.totalQuantity += item.quantity;
      existing.avgPrice = (existing.avgPrice * (existing.totalOrders - 1) + item.pricePerUnit) / existing.totalOrders;

      if (existing.lastOrderDate < order.createdAt) {
        existing.lastOrderDate = order.createdAt;
      }

      productPatterns.set(item.productId, existing);
    });
  });

  // Calculate predictions
  const predictions: PredictiveOrder[] = [];
  const now = new Date();

  productPatterns.forEach((pattern, productId) => {
    // Only predict if ordered at least 2 times
    if (pattern.totalOrders < 2) return;

    const avgQuantity = pattern.totalQuantity / pattern.totalOrders;
    const daysSinceLastOrder = Math.floor((now.getTime() - pattern.lastOrderDate.getTime()) / (1000 * 60 * 60 * 24));

    // Calculate average days between orders
    const avgDaysBetween = 90 / pattern.totalOrders;

    // Confidence based on order frequency and consistency
    let confidence = 0;

    if (pattern.totalOrders >= 5) confidence += 0.4;
    else if (pattern.totalOrders >= 3) confidence += 0.2;
    else confidence += 0.1;

    // Add confidence if it's been a while since last order
    if (daysSinceLastOrder >= avgDaysBetween * 0.8) confidence += 0.4;
    else if (daysSinceLastOrder >= avgDaysBetween * 0.5) confidence += 0.2;

    // Regularity bonus
    if (avgDaysBetween > 0 && avgDaysBetween < 14) confidence += 0.2;

    // Only show predictions with reasonable confidence
    if (confidence >= 0.3) {
      let reason = "";

      if (daysSinceLastOrder >= avgDaysBetween) {
        reason = `You usually order this every ${Math.round(avgDaysBetween)} days`;
      } else if (pattern.totalOrders >= 5) {
        reason = "One of your regular items";
      } else {
        reason = "Based on your recent orders";
      }

      predictions.push({
        productId,
        productName: pattern.productName,
        predictedQuantity: Math.round(avgQuantity),
        confidence: Math.min(0.99, confidence),
        reason,
        avgPrice: pattern.avgPrice,
        lastOrderedDays: daysSinceLastOrder,
      });
    }
  });

  // Sort by confidence
  predictions.sort((a, b) => b.confidence - a.confidence);

  return predictions.slice(0, 10); // Top 10 predictions
}

/**
 * Calculate loyalty points for vendor
 */
export async function calculateLoyaltyPoints(vendorId: string): Promise<number> {
  const completedOrders = await prisma.order.findMany({
    where: {
      vendorId,
      status: "DELIVERED",
    },
    select: {
      total: true,
    },
  });

  // 1 point per ₹100 spent
  const points = completedOrders.reduce((sum, order) => {
    return sum + Math.floor(order.total / 10000); // total is in paise
  }, 0);

  return points;
}

/**
 * Apply loyalty discount to cart
 */
export function applyLoyaltyDiscount(cartTotal: number, loyaltyPoints: number): {
  discount: number;
  pointsUsed: number;
  newTotal: number;
} {
  // 100 points = ₹50 discount
  const maxDiscount = Math.floor(loyaltyPoints / 100) * 5000; // in paise
  const maxAllowedDiscount = Math.floor(cartTotal * 0.1); // Max 10% of cart

  const discount = Math.min(maxDiscount, maxAllowedDiscount);
  const pointsUsed = Math.floor((discount / 5000) * 100);

  return {
    discount,
    pointsUsed,
    newTotal: cartTotal - discount,
  };
}

/**
 * Smart product recommendations
 */
export async function getSmartRecommendations(vendorId: string): Promise<{
  productId: string;
  name: string;
  reason: string;
  currentPrice: number;
}[]> {
  // Get vendor's order history
  const pastOrders = await prisma.order.findMany({
    where: { vendorId },
    include: {
      OrderItem: {
        include: { Product: true },
      },
    },
    take: 20,
  });

  const orderedProductIds = new Set(
    pastOrders.flatMap(order => order.OrderItem.map(item => item.productId))
  );

  // Find products ordered by similar vendors
  const similarVendorOrders = await prisma.order.findMany({
    where: {
      vendorId: { not: vendorId },
      OrderItem: {
        some: {
          productId: { in: Array.from(orderedProductIds) },
        },
      },
    },
    include: {
      OrderItem: {
        include: { Product: true },
      },
    },
    take: 50,
  });

  // Find products not yet ordered by this vendor
  const recommendedProducts = new Map<string, {
    count: number;
    product: any;
  }>();

  similarVendorOrders.forEach(order => {
    order.OrderItem.forEach(item => {
      if (!orderedProductIds.has(item.productId)) {
        const existing = recommendedProducts.get(item.productId) || {
          count: 0,
          product: item.Product,
        };
        existing.count++;
        recommendedProducts.set(item.productId, existing);
      }
    });
  });

  // Convert to array and sort by popularity
  const recommendations = Array.from(recommendedProducts.entries())
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 5)
    .map(([productId, data]) => ({
      productId,
      name: data.product.name,
      reason: `${data.count} similar vendors ordered this`,
      currentPrice: data.product.basePrice,
    }));

  return recommendations;
}

/**
 * Price drop alerts
 */
export async function getPriceDropAlerts(vendorId: string): Promise<{
  productId: string;
  productName: string;
  oldPrice: number;
  newPrice: number;
  dropPercentage: number;
}[]> {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  // Get products vendor ordered in past
  const pastOrders = await prisma.order.findMany({
    where: {
      vendorId,
      createdAt: { gte: sevenDaysAgo },
    },
    include: {
      OrderItem: {
        include: { Product: true },
      },
    },
  });

  const priceDrops: {
    productId: string;
    productName: string;
    oldPrice: number;
    newPrice: number;
    dropPercentage: number;
  }[] = [];

  pastOrders.forEach(order => {
    order.OrderItem.forEach(item => {
      const priceDiff = item.pricePerUnit - item.Product.basePrice;
      const dropPercentage = (priceDiff / item.pricePerUnit) * 100;

      // Alert if price dropped by more than 5%
      if (dropPercentage >= 5) {
        priceDrops.push({
          productId: item.productId,
          productName: item.Product.name,
          oldPrice: item.pricePerUnit,
          newPrice: item.Product.basePrice,
          dropPercentage: Math.round(dropPercentage),
        });
      }
    });
  });

  return priceDrops;
}
