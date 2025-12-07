import Razorpay from "razorpay";

/**
 * Get Razorpay instance (lazy initialization)
 */
function getRazorpayInstance() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error("Razorpay credentials not configured");
  }

  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

/**
 * Create a Razorpay order
 */
export async function createRazorpayOrder(amount: number, orderId: string) {
  try {
    const razorpay = getRazorpayInstance();

    const options = {
      amount: amount, // amount in paise
      currency: "INR",
      receipt: orderId,
      notes: {
        orderId: orderId,
      },
    };

    const razorpayOrder = await razorpay.orders.create(options);
    return razorpayOrder;
  } catch (error) {
    console.error("Razorpay order creation error:", error);
    throw error;
  }
}

/**
 * Verify Razorpay payment signature
 */
export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  try {
    const crypto = require("crypto");
    const text = `${orderId}|${paymentId}`;
    const generated_signature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "")
      .update(text)
      .digest("hex");
    
    return generated_signature === signature;
  } catch (error) {
    console.error("Signature verification error:", error);
    return false;
  }
}

/**
 * Capture a Razorpay payment
 */
export async function captureRazorpayPayment(paymentId: string, amount: number) {
  try {
    const razorpay = getRazorpayInstance();
    const payment = await razorpay.payments.capture(paymentId, amount, "INR");
    return payment;
  } catch (error) {
    console.error("Payment capture error:", error);
    throw error;
  }
}

/**
 * Get payment details
 */
export async function getPaymentDetails(paymentId: string) {
  try {
    const razorpay = getRazorpayInstance();
    const payment = await razorpay.payments.fetch(paymentId);
    return payment;
  } catch (error) {
    console.error("Fetch payment details error:", error);
    throw error;
  }
}
