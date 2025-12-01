/**
 * Notification Service
 * Handles sending notifications through various channels
 */

import { prisma } from "./db";

export type NotificationChannel = "database" | "whatsapp" | "email" | "sms";

interface NotificationPayload {
  userId: string;
  title: string;
  message: string;
  type: "ORDER_PLACED" | "ORDER_CONFIRMED" | "ORDER_DELIVERED" | "PAYMENT_REMINDER" | "PAYMENT_RECEIVED" | "CREDIT_APPROVED" | "LOW_STOCK" | "PRICE_CHANGE";
  data?: Record<string, any>;
  channels?: NotificationChannel[];
}

/**
 * Send notification to user
 */
export async function sendNotification(payload: NotificationPayload) {
  const { userId, title, message, type, data, channels = ["database"] } = payload;

  const results: Record<NotificationChannel, boolean> = {
    database: false,
    whatsapp: false,
    email: false,
    sms: false,
  };

  // Always save to database for in-app notifications
  if (channels.includes("database")) {
    try {
      await prisma.notification.create({
        data: {
          userId,
          title,
          message,
          type,
          data: data || {},
          isRead: false,
        },
      });
      results.database = true;
    } catch (error) {
      console.error("Failed to save notification to database:", error);
    }
  }

  // WhatsApp notification
  if (channels.includes("whatsapp")) {
    results.whatsapp = await sendWhatsAppNotification(userId, title, message, data);
  }

  // Email notification
  if (channels.includes("email")) {
    results.email = await sendEmailNotification(userId, title, message, data);
  }

  // SMS notification
  if (channels.includes("sms")) {
    results.sms = await sendSMSNotification(userId, title, message, data);
  }

  return results;
}

/**
 * Send WhatsApp notification
 * Integrates with WhatsApp Business API
 */
async function sendWhatsAppNotification(
  userId: string,
  title: string,
  message: string,
  data?: Record<string, any>
): Promise<boolean> {
  try {
    // Get user phone number
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { phone: true, name: true },
    });

    if (!user?.phone) {
      console.log("User has no phone number for WhatsApp");
      return false;
    }

    // Format phone number for WhatsApp API (remove +91 if present, ensure 10 digits)
    const phone = user.phone.replace(/^\+91/, "").replace(/\D/g, "");

    // WhatsApp Business API endpoint (using a service like Twilio or MessageBird)
    // TODO: Replace with actual WhatsApp Business API credentials
    const WHATSAPP_API_URL = process.env.WHATSAPP_API_URL;
    const WHATSAPP_API_KEY = process.env.WHATSAPP_API_KEY;

    if (!WHATSAPP_API_URL || !WHATSAPP_API_KEY) {
      console.log("WhatsApp API not configured");
      return false;
    }

    // Format message with template
    const formattedMessage = `*${title}*\n\n${message}\n\n_VEEGIE - Fresh Produce, Direct to Business_`;

    // Send via WhatsApp API
    const response = await fetch(WHATSAPP_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${WHATSAPP_API_KEY}`,
      },
      body: JSON.stringify({
        to: `91${phone}`,
        type: "text",
        text: { body: formattedMessage },
      }),
    });

    if (!response.ok) {
      throw new Error(`WhatsApp API error: ${response.statusText}`);
    }

    console.log(`WhatsApp notification sent to ${phone}`);
    return true;
  } catch (error) {
    console.error("WhatsApp notification error:", error);
    return false;
  }
}

/**
 * Send email notification
 */
async function sendEmailNotification(
  userId: string,
  title: string,
  message: string,
  data?: Record<string, any>
): Promise<boolean> {
  try {
    // Get user email
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true },
    });

    if (!user?.email) {
      console.log("User has no email");
      return false;
    }

    // TODO: Implement email sending via service like SendGrid, Resend, or AWS SES
    // For now, just log
    console.log(`Email would be sent to ${user.email}: ${title}`);

    return true;
  } catch (error) {
    console.error("Email notification error:", error);
    return false;
  }
}

/**
 * Send SMS notification
 */
async function sendSMSNotification(
  userId: string,
  title: string,
  message: string,
  data?: Record<string, any>
): Promise<boolean> {
  try {
    // Get user phone
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { phone: true, name: true },
    });

    if (!user?.phone) {
      console.log("User has no phone number for SMS");
      return false;
    }

    // TODO: Implement SMS sending via service like Twilio, AWS SNS, or MSG91
    // For now, just log
    console.log(`SMS would be sent to ${user.phone}: ${title}`);

    return true;
  } catch (error) {
    console.error("SMS notification error:", error);
    return false;
  }
}

/**
 * Notification templates for different events
 */
export const NotificationTemplates = {
  ORDER_PLACED: (orderNumber: string, total: number) => ({
    title: "Order Placed Successfully",
    message: `Your order ${orderNumber} has been placed successfully. Total: ₹${(total / 100).toFixed(2)}`,
    type: "ORDER_PLACED" as const,
  }),

  ORDER_CONFIRMED: (orderNumber: string, deliveryTime: string) => ({
    title: "Order Confirmed",
    message: `Your order ${orderNumber} has been confirmed. Expected delivery: ${deliveryTime}`,
    type: "ORDER_CONFIRMED" as const,
  }),

  ORDER_OUT_FOR_DELIVERY: (orderNumber: string) => ({
    title: "Out for Delivery",
    message: `Your order ${orderNumber} is out for delivery and will reach you soon!`,
    type: "ORDER_DELIVERED" as const,
  }),

  ORDER_DELIVERED: (orderNumber: string) => ({
    title: "Order Delivered",
    message: `Your order ${orderNumber} has been delivered. Thank you for shopping with us!`,
    type: "ORDER_DELIVERED" as const,
  }),

  PAYMENT_REMINDER: (orderNumber: string, dueDate: string, amount: number) => ({
    title: "Payment Reminder",
    message: `Payment for order ${orderNumber} is due on ${dueDate}. Amount: ₹${(amount / 100).toFixed(2)}`,
    type: "PAYMENT_REMINDER" as const,
  }),

  PAYMENT_RECEIVED: (orderNumber: string, amount: number) => ({
    title: "Payment Received",
    message: `We have received your payment of ₹${(amount / 100).toFixed(2)} for order ${orderNumber}. Thank you!`,
    type: "PAYMENT_RECEIVED" as const,
  }),

  LOW_STOCK: (productName: string, currentStock: number) => ({
    title: "Low Stock Alert",
    message: `${productName} is running low on stock. Only ${currentStock} units remaining.`,
    type: "LOW_STOCK" as const,
  }),

  PRICE_CHANGE: (productName: string, oldPrice: number, newPrice: number) => ({
    title: "Price Update",
    message: `Price updated for ${productName}: ₹${(oldPrice / 100).toFixed(2)} → ₹${(newPrice / 100).toFixed(2)}`,
    type: "PRICE_CHANGE" as const,
  }),
};
