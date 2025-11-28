export const APP_NAME = "Kissan B2B Connect";
export const APP_DESCRIPTION = "B2B Marketplace for Fresh Produce";

// Delivery
export const FREE_DELIVERY_THRESHOLD = 200000; // ₹2000 in paise
export const DELIVERY_FEE = 3000; // ₹30 in paise
export const MIN_ORDER_VALUE = 50000; // ₹500 in paise

// Credit
export const DEFAULT_CREDIT_DAYS = 7;
export const DEFAULT_CREDIT_SCORE = 50;

// Order statuses
export const ORDER_STATUS_LABELS = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PACKED: "Packed",
  DISPATCHED: "Dispatched",
  DELIVERED: "Delivered",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
} as const;

export const ORDER_STATUS_COLORS = {
  PENDING: "bg-yellow-100 text-yellow-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  PACKED: "bg-purple-100 text-purple-800",
  DISPATCHED: "bg-indigo-100 text-indigo-800",
  DELIVERED: "bg-green-100 text-green-800",
  COMPLETED: "bg-gray-100 text-gray-800",
  CANCELLED: "bg-red-100 text-red-800",
} as const;

// Payment statuses
export const PAYMENT_STATUS_LABELS = {
  PENDING: "Pending",
  PAID: "Paid",
  FAILED: "Failed",
  OVERDUE: "Overdue",
} as const;

export const PAYMENT_STATUS_COLORS = {
  PENDING: "bg-yellow-100 text-yellow-800",
  PAID: "bg-green-100 text-green-800",
  FAILED: "bg-red-100 text-red-800",
  OVERDUE: "bg-red-100 text-red-800",
} as const;

// Payment methods
export const PAYMENT_METHOD_LABELS = {
  COD: "Cash on Delivery",
  UPI: "UPI",
  CARD: "Card",
  CREDIT: "Net-7 Credit",
} as const;

// Business types
export const BUSINESS_TYPE_LABELS = {
  RESTAURANT: "Restaurant",
  RETAIL_SHOP: "Retail Shop",
  HOTEL: "Hotel",
  CATERER: "Caterer",
  MESS: "Mess",
  OTHER: "Other",
} as const;

// Supplier types
export const SUPPLIER_TYPE_LABELS = {
  FARMER: "Farmer",
  MANDI_TRADER: "Mandi Trader",
  WHOLESALER: "Wholesaler",
} as const;

// Units
export const UNIT_LABELS = {
  KG: "kg",
  GRAM: "g",
  DOZEN: "dozen",
  PIECE: "pc",
  BOX: "box",
  BUNDLE: "bundle",
} as const;

// Grades
export const GRADE_LABELS = {
  A: "Premium (A)",
  B: "Standard (B)",
  C: "Economy (C)",
} as const;

// OTP
export const OTP_EXPIRY_SECONDS = 300; // 5 minutes
export const OTP_LENGTH = 6;

// Pagination
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

// Image upload
export const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

// Search
export const SEARCH_DEBOUNCE_MS = 300;
export const MIN_SEARCH_LENGTH = 2;
