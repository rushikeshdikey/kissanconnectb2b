import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format price from paise to rupees
 * @param paise Price in paise (e.g., 4000 = ₹40.00)
 * @returns Formatted price string (e.g., "₹40.00")
 */
export function formatPrice(paise: number): string {
  const rupees = paise / 100;
  return `₹${rupees.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Convert rupees to paise
 * @param rupees Amount in rupees
 * @returns Amount in paise
 */
export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

/**
 * Format date to Indian locale
 * @param date Date object or string
 * @returns Formatted date string
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Format date and time to Indian locale
 * @param date Date object or string
 * @returns Formatted date-time string
 */
export function formatDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Validate Indian phone number
 * @param phone Phone number string
 * @returns True if valid Indian mobile number
 */
export function isValidIndianPhone(phone: string): boolean {
  return /^[6-9]\d{9}$/.test(phone);
}

/**
 * Format phone number with country code
 * @param phone 10-digit Indian mobile number
 * @returns Phone number with +91 prefix
 */
export function formatPhoneWithCountryCode(phone: string): string {
  if (phone.startsWith("+91")) return phone;
  if (phone.startsWith("91")) return `+${phone}`;
  return `+91${phone}`;
}

/**
 * Generate slug from string
 * @param text String to convert to slug
 * @returns URL-friendly slug
 */
export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
