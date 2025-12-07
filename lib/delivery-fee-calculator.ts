/**
 * VEEGIE Dynamic Delivery Fee Calculator
 *
 * Calculates delivery fee based on:
 * 1. Distance from supplier to delivery location
 * 2. Cart value (volume discounts)
 * 3. Base delivery charges
 */

export interface DeliveryFeeBreakdown {
  baseRate: number;        // in paise
  distanceFee: number;     // in paise
  volumeDiscount: number;  // in paise (negative = discount)
  totalFee: number;        // in paise
  distance: number;        // in kilometers
  freeDeliveryThreshold: number; // in paise
}

/**
 * Calculate delivery fee based on cart value and distance
 *
 * Formula:
 * - Base Rate: ₹20
 * - Distance: ₹5 per km after first 5km
 * - Volume Discounts:
 *   - Cart < ₹500: +₹30
 *   - Cart ₹500-₹2000: +₹20
 *   - Cart > ₹2000: FREE delivery
 */
export function calculateDeliveryFee(
  cartValue: number,      // in paise
  distance: number        // in kilometers
): DeliveryFeeBreakdown {
  const BASE_RATE = 2000;              // ₹20 in paise
  const DISTANCE_RATE_PER_KM = 500;    // ₹5 per km in paise
  const FREE_DISTANCE_KM = 5;          // First 5km free of distance charges
  const FREE_DELIVERY_THRESHOLD = 200000; // ₹2000 in paise

  // Volume discount tiers
  const LOW_CART_THRESHOLD = 50000;    // ₹500 in paise
  const MID_CART_THRESHOLD = 200000;   // ₹2000 in paise

  const LOW_CART_SURCHARGE = 3000;     // +₹30 for small orders
  const MID_CART_SURCHARGE = 2000;     // +₹20 for medium orders

  // Calculate distance fee (only for distance > 5km)
  const chargeableDistance = Math.max(0, distance - FREE_DISTANCE_KM);
  const distanceFee = Math.round(chargeableDistance * DISTANCE_RATE_PER_KM);

  // Calculate volume discount/surcharge
  let volumeDiscount = 0;

  if (cartValue >= FREE_DELIVERY_THRESHOLD) {
    // Free delivery for large orders
    return {
      baseRate: 0,
      distanceFee: 0,
      volumeDiscount: 0,
      totalFee: 0,
      distance,
      freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    };
  } else if (cartValue < LOW_CART_THRESHOLD) {
    // Small order surcharge
    volumeDiscount = -LOW_CART_SURCHARGE; // Negative = adds to total
  } else if (cartValue < MID_CART_THRESHOLD) {
    // Medium order surcharge
    volumeDiscount = -MID_CART_SURCHARGE; // Negative = adds to total
  }

  // Calculate total fee
  const totalFee = Math.max(0, BASE_RATE + distanceFee - volumeDiscount);

  return {
    baseRate: BASE_RATE,
    distanceFee,
    volumeDiscount,
    totalFee,
    distance,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
  };
}

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in kilometers
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in kilometers

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
    Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return Math.round(distance * 100) / 100; // Round to 2 decimal places
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Get coordinates from address using Google Geocoding API
 * This is a placeholder - implement with actual Google Maps API
 */
export async function getCoordinatesFromAddress(address: string): Promise<{
  lat: number;
  lng: number;
} | null> {
  // TODO: Implement Google Geocoding API
  // For now, return null - will be implemented when integrating Google Places
  console.warn("Geocoding not yet implemented");
  return null;
}

/**
 * Format delivery fee breakdown for display
 */
export function formatDeliveryFeeBreakdown(breakdown: DeliveryFeeBreakdown): string {
  if (breakdown.totalFee === 0) {
    return "FREE Delivery (cart > ₹2000)";
  }

  const parts: string[] = [];

  parts.push(`Base: ₹${breakdown.baseRate / 100}`);

  if (breakdown.distanceFee > 0) {
    parts.push(`Distance (${breakdown.distance}km): ₹${breakdown.distanceFee / 100}`);
  }

  if (breakdown.volumeDiscount < 0) {
    parts.push(`Small order fee: ₹${Math.abs(breakdown.volumeDiscount) / 100}`);
  } else if (breakdown.volumeDiscount > 0) {
    parts.push(`Discount: -₹${breakdown.volumeDiscount / 100}`);
  }

  return parts.join(" + ");
}
