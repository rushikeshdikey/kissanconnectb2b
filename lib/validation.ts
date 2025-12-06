/**
 * Comprehensive Validation Middleware
 *
 * Provides validation for:
 * - Order placement
 * - Location boundaries
 * - Stock availability
 * - Minimum order values
 * - Business rules
 */

import { prisma } from "./db";
import {
  validateDeliveryLocation,
  extractPincode,
  extractCity,
  isValidPincode,
  isValidIndianPhone,
  isValidGSTNumber,
} from "./geolocation";

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings?: string[];
}

// Validate order placement
export async function validateOrderPlacement(orderData: {
  vendorId: string;
  supplierId: string;
  items: Array<{ productId: string; quantity: number }>;
  deliveryAddress: any;
  contactPhone: string;
}): Promise<ValidationResult> {
  const errors: string[] = [];
  const warnings: string[] = [];

  try {
    // 1. Validate vendor exists and is active
    const vendor = await prisma.vendor.findUnique({
      where: { id: orderData.vendorId },
    });

    if (!vendor) {
      errors.push("Vendor not found");
      return { isValid: false, errors };
    }

    if (!vendor.isActive) {
      errors.push("Your account is currently inactive. Please contact support.");
      return { isValid: false, errors };
    }

    // 2. Validate supplier exists and is active
    const supplier = await prisma.supplier.findUnique({
      where: { id: orderData.supplierId },
    });

    if (!supplier) {
      errors.push("Supplier not found");
      return { isValid: false, errors };
    }

    if (!supplier.isActive) {
      errors.push("This supplier is currently not accepting orders");
      return { isValid: false, errors };
    }

    if (!supplier.isVerified) {
      warnings.push("This supplier is not yet verified. Proceed with caution.");
    }

    // 3. Validate delivery location
    const locationValidation = await validateDeliveryLocation(
      orderData.supplierId,
      orderData.deliveryAddress
    );

    if (!locationValidation.isServiceable) {
      errors.push(
        locationValidation.reason || "This location is not serviceable"
      );
      return { isValid: false, errors };
    }

    // 4. Validate contact phone
    if (!isValidIndianPhone(orderData.contactPhone)) {
      errors.push("Please provide a valid 10-digit Indian phone number");
    }

    // 5. Validate delivery address structure
    const pincode = extractPincode(orderData.deliveryAddress);
    const city = extractCity(orderData.deliveryAddress);

    if (!pincode || !isValidPincode(pincode)) {
      errors.push("Please provide a valid 6-digit pincode in the delivery address");
    }

    if (!city) {
      warnings.push("City not detected in delivery address. Please ensure address is complete.");
    }

    // 6. Validate items exist and belong to supplier
    const productIds = orderData.items.map(item => item.productId);
    const products = await prisma.product.findMany({
      where: {
        id: { in: productIds },
      },
      select: {
        id: true,
        supplierId: true,
        isActive: true,
        isInStock: true,
        stockQuantity: true,
        minimumOrder: true,
        name: true,
      },
    });

    if (products.length !== orderData.items.length) {
      errors.push("Some products were not found");
    }

    // 7. Validate all products belong to the same supplier
    const wrongSupplierProducts = products.filter(p => p.supplierId !== orderData.supplierId);
    if (wrongSupplierProducts.length > 0) {
      errors.push(
        `Products ${wrongSupplierProducts.map(p => p.name).join(", ")} do not belong to this supplier`
      );
    }

    // 8. Validate product availability and stock
    for (const orderItem of orderData.items) {
      const product = products.find(p => p.id === orderItem.productId);

      if (!product) continue;

      if (!product.isActive) {
        errors.push(`Product "${product.name}" is currently not available`);
      }

      if (!product.isInStock) {
        errors.push(`Product "${product.name}" is out of stock`);
      }

      if (product.stockQuantity < orderItem.quantity) {
        errors.push(
          `Insufficient stock for "${product.name}". Available: ${product.stockQuantity}, Requested: ${orderItem.quantity}`
        );
      }

      if (orderItem.quantity < product.minimumOrder) {
        errors.push(
          `Minimum order quantity for "${product.name}" is ${product.minimumOrder}`
        );
      }

      if (orderItem.quantity <= 0) {
        errors.push(`Invalid quantity for "${product.name}"`);
      }
    }

    // 9. Calculate and validate minimum order value
    const itemsWithPrices = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, basePrice: true, name: true },
    });

    let orderTotal = 0;
    for (const orderItem of orderData.items) {
      const product = itemsWithPrices.find(p => p.id === orderItem.productId);
      if (product) {
        orderTotal += product.basePrice * orderItem.quantity;
      }
    }

    if (orderTotal < supplier.minOrderValue) {
      errors.push(
        `Minimum order value for ${supplier.businessName} is ₹${(supplier.minOrderValue / 100).toFixed(2)}. Current order value: ₹${(orderTotal / 100).toFixed(2)}`
      );
    }

    // 10. Validate vendor credit limit (if payment method is credit)
    if (vendor.creditUsed + orderTotal > vendor.creditLimit) {
      warnings.push(
        `This order may exceed your credit limit. Available credit: ₹${((vendor.creditLimit - vendor.creditUsed) / 100).toFixed(2)}`
      );
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings: warnings.length > 0 ? warnings : undefined,
    };
  } catch (error) {
    console.error("Order validation error:", error);
    return {
      isValid: false,
      errors: ["Unable to validate order. Please try again."],
    };
  }
}

// Validate supplier can add/edit product
export async function validateSupplierProduct(
  supplierId: string,
  productData: {
    name: string;
    basePrice: number;
    stockQuantity: number;
    minimumOrder: number;
  }
): Promise<ValidationResult> {
  const errors: string[] = [];

  if (!productData.name || productData.name.trim().length < 2) {
    errors.push("Product name must be at least 2 characters");
  }

  if (productData.basePrice <= 0) {
    errors.push("Price must be greater than 0");
  }

  if (productData.stockQuantity < 0) {
    errors.push("Stock quantity cannot be negative");
  }

  if (productData.minimumOrder <= 0) {
    errors.push("Minimum order must be greater than 0");
  }

  // Check supplier is verified
  const supplier = await prisma.supplier.findUnique({
    where: { id: supplierId },
  });

  if (!supplier) {
    errors.push("Supplier not found");
  } else if (!supplier.isVerified) {
    errors.push("Your supplier account must be verified before adding products");
  } else if (!supplier.isActive) {
    errors.push("Your supplier account is inactive");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// Validate vendor registration data
export async function validateVendorRegistration(vendorData: {
  businessName: string;
  phone: string;
  address: any;
  gstNumber?: string;
}): Promise<ValidationResult> {
  const errors: string[] = [];

  if (!vendorData.businessName || vendorData.businessName.trim().length < 3) {
    errors.push("Business name must be at least 3 characters");
  }

  if (!isValidIndianPhone(vendorData.phone)) {
    errors.push("Please provide a valid Indian phone number");
  }

  const pincode = extractPincode(vendorData.address);
  if (!pincode || !isValidPincode(pincode)) {
    errors.push("Please provide a valid address with 6-digit pincode");
  }

  const city = extractCity(vendorData.address);
  if (!city) {
    errors.push("City is required in the address");
  }

  if (vendorData.gstNumber && !isValidGSTNumber(vendorData.gstNumber)) {
    errors.push("Invalid GST number format");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

// Validate supplier registration data
export async function validateSupplierRegistration(supplierData: {
  businessName: string;
  phone: string;
  address: any;
  gstNumber?: string;
  fssaiNumber?: string;
  deliveryRadius: number;
  minOrderValue: number;
}): Promise<ValidationResult> {
  const errors: string[] = [];

  if (!supplierData.businessName || supplierData.businessName.trim().length < 3) {
    errors.push("Business name must be at least 3 characters");
  }

  if (!isValidIndianPhone(supplierData.phone)) {
    errors.push("Please provide a valid Indian phone number");
  }

  const pincode = extractPincode(supplierData.address);
  if (!pincode || !isValidPincode(pincode)) {
    errors.push("Please provide a valid address with 6-digit pincode");
  }

  const city = extractCity(supplierData.address);
  if (!city) {
    errors.push("City is required in the address");
  }

  if (supplierData.gstNumber && !isValidGSTNumber(supplierData.gstNumber)) {
    errors.push("Invalid GST number format");
  }

  if (supplierData.fssaiNumber && !/^\d{14}$/.test(supplierData.fssaiNumber)) {
    errors.push("FSSAI number must be 14 digits");
  }

  if (supplierData.deliveryRadius < 1 || supplierData.deliveryRadius > 100) {
    errors.push("Delivery radius must be between 1 and 100 km");
  }

  if (supplierData.minOrderValue < 0) {
    errors.push("Minimum order value cannot be negative");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
