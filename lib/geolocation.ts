/**
 * Geolocation Service
 *
 * Handles all location-based operations including:
 * - Address validation and geocoding
 * - Distance calculations
 * - Serviceable area checks
 * - Location-based filtering
 */

import { prisma } from "./db";

// Haversine formula for calculating distance between two coordinates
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
  return R * c; // Distance in km
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

// Extract pincode from address string or object
export function extractPincode(address: any): string | null {
  if (typeof address === 'string') {
    // Extract 6-digit pincode from string
    const match = address.match(/\b\d{6}\b/);
    return match ? match[0] : null;
  }

  if (typeof address === 'object' && address !== null) {
    return address.pincode || address.zipCode || address.postalCode || null;
  }

  return null;
}

// Extract city from address
export function extractCity(address: any): string | null {
  if (typeof address === 'object' && address !== null) {
    return address.city || address.locality || null;
  }

  // Simple city extraction from string (can be enhanced)
  if (typeof address === 'string') {
    const commonCities = ['Nagpur', 'Mumbai', 'Pune', 'Amravati', 'Akola', 'Wardha'];
    const foundCity = commonCities.find(city =>
      address.toLowerCase().includes(city.toLowerCase())
    );
    return foundCity || null;
  }

  return null;
}

// Validate if delivery address is within supplier's serviceable area
export async function validateDeliveryLocation(
  supplierId: string,
  deliveryAddress: any
): Promise<{
  isServiceable: boolean;
  reason?: string;
  distance?: number;
}> {
  try {
    // Get supplier details with location
    const supplier = await prisma.supplier.findUnique({
      where: { id: supplierId },
      include: {
        ServiceableAreas: {
          where: { isActive: true },
        },
      },
    });

    if (!supplier) {
      return {
        isServiceable: false,
        reason: "Supplier not found",
      };
    }

    // Extract delivery pincode and city
    const deliveryPincode = extractPincode(deliveryAddress);
    const deliveryCity = extractCity(deliveryAddress);

    console.log("Validating delivery location:", {
      supplierId,
      deliveryPincode,
      deliveryCity,
      supplierCity: supplier.city,
    });

    // Check 1: Pincode-based validation (most accurate)
    if (deliveryPincode) {
      const serviceableByPincode = supplier.ServiceableAreas.find(
        area => area.pincode === deliveryPincode && area.isActive
      );

      if (serviceableByPincode) {
        return { isServiceable: true };
      }
    }

    // Check 2: City-based validation
    if (deliveryCity && supplier.city) {
      if (deliveryCity.toLowerCase() === supplier.city.toLowerCase()) {
        // Same city - check if within delivery radius using coordinates
        if (supplier.latitude && supplier.longitude) {
          // Extract coordinates from delivery address (if available)
          const deliveryLat = typeof deliveryAddress === 'object' ? deliveryAddress.latitude : null;
          const deliveryLon = typeof deliveryAddress === 'object' ? deliveryAddress.longitude : null;

          if (deliveryLat && deliveryLon) {
            const distance = calculateDistance(
              supplier.latitude,
              supplier.longitude,
              deliveryLat,
              deliveryLon
            );

            if (distance <= supplier.deliveryRadius) {
              return { isServiceable: true, distance };
            } else {
              return {
                isServiceable: false,
                reason: `Delivery location is ${distance.toFixed(1)}km away, outside ${supplier.businessName}'s ${supplier.deliveryRadius}km delivery radius`,
                distance,
              };
            }
          }
        }

        // If no coordinates but same city, allow (can be refined)
        return { isServiceable: true };
      } else {
        return {
          isServiceable: false,
          reason: `${supplier.businessName} only delivers in ${supplier.city}, but delivery address is in ${deliveryCity}`,
        };
      }
    }

    // Check 3: State-based validation (more lenient fallback)
    if (supplier.state) {
      const deliveryState = typeof deliveryAddress === 'object' ? deliveryAddress.state : null;

      if (deliveryState && deliveryState.toLowerCase() !== supplier.state.toLowerCase()) {
        return {
          isServiceable: false,
          reason: `${supplier.businessName} only delivers within ${supplier.state}, delivery address is in ${deliveryState}`,
        };
      }
    }

    // If we can't determine, err on the side of caution
    if (!deliveryPincode && !deliveryCity) {
      return {
        isServiceable: false,
        reason: "Unable to determine delivery location. Please provide a valid address with pincode and city",
      };
    }

    // Default: not serviceable
    return {
      isServiceable: false,
      reason: "This location is not currently serviceable by the supplier",
    };
  } catch (error) {
    console.error("Location validation error:", error);
    return {
      isServiceable: false,
      reason: "Unable to validate delivery location",
    };
  }
}

// Get suppliers that can deliver to a given location
export async function getSuppliersForLocation(
  latitude?: number | null,
  longitude?: number | null,
  city?: string | null,
  pincode?: string | null
): Promise<string[]> {
  try {
    const suppliers = await prisma.supplier.findMany({
      where: {
        isActive: true,
        isVerified: true,
      },
      include: {
        ServiceableAreas: {
          where: { isActive: true },
        },
      },
    });

    const serviceableSupplierIds: string[] = [];

    for (const supplier of suppliers) {
      // Check pincode match first (most accurate)
      if (pincode) {
        const hasPincodeMatch = supplier.ServiceableAreas.some(
          area => area.pincode === pincode
        );
        if (hasPincodeMatch) {
          serviceableSupplierIds.push(supplier.id);
          continue;
        }
      }

      // Check city match
      if (city && supplier.city && city.toLowerCase() === supplier.city.toLowerCase()) {
        // If supplier has coordinates and user has coordinates, check distance
        if (latitude && longitude && supplier.latitude && supplier.longitude) {
          const distance = calculateDistance(
            supplier.latitude,
            supplier.longitude,
            latitude,
            longitude
          );

          if (distance <= supplier.deliveryRadius) {
            serviceableSupplierIds.push(supplier.id);
            continue;
          }
        } else {
          // Same city but no coordinates - include supplier
          serviceableSupplierIds.push(supplier.id);
        }
      }
    }

    console.log(`Found ${serviceableSupplierIds.length} suppliers for location:`, {
      city,
      pincode,
      hasCoordinates: !!(latitude && longitude),
    });

    return serviceableSupplierIds;
  } catch (error) {
    console.error("Error getting suppliers for location:", error);
    return [];
  }
}

// Geocode address using a free geocoding service (Nominatim)
export async function geocodeAddress(address: string): Promise<{
  latitude: number;
  longitude: number;
  city?: string;
  state?: string;
  pincode?: string;
} | null> {
  try {
    // Use Nominatim (OpenStreetMap) for geocoding
    const encodedAddress = encodeURIComponent(address);
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodedAddress}&format=json&addressdetails=1&limit=1`,
      {
        headers: {
          'User-Agent': 'VEEGIE-B2B-Platform',
        },
      }
    );

    if (!response.ok) {
      console.error("Geocoding failed:", response.statusText);
      return null;
    }

    const data = await response.json();

    if (!data || data.length === 0) {
      return null;
    }

    const result = data[0];

    return {
      latitude: parseFloat(result.lat),
      longitude: parseFloat(result.lon),
      city: result.address?.city || result.address?.town || result.address?.village,
      state: result.address?.state,
      pincode: result.address?.postcode,
    };
  } catch (error) {
    console.error("Geocoding error:", error);
    return null;
  }
}

// Validate pincode format (Indian pincodes are 6 digits)
export function isValidPincode(pincode: string): boolean {
  return /^\d{6}$/.test(pincode);
}

// Validate phone number format (Indian phone numbers)
export function isValidIndianPhone(phone: string): boolean {
  // Remove spaces and special characters
  const cleaned = phone.replace(/[\s\-\(\)]/g, '');

  // Check if it's 10 digits or 10 digits with country code
  return /^[6-9]\d{9}$/.test(cleaned) || /^(\+91|91)?[6-9]\d{9}$/.test(cleaned);
}

// Validate GST number format
export function isValidGSTNumber(gst: string): boolean {
  // GST format: 2 digits state code + 10 char PAN + 1 digit entity number + Z + checksum
  return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gst);
}
