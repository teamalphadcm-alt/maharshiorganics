import { z } from "zod";

const cuid = z.string().min(8).max(40);
const pincode = z.string().trim().regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit pincode");
const phone = z.string().trim().regex(/^[6-9][0-9]{9}$/, "Enter a valid 10-digit mobile number");

export const addToCartSchema = z.object({
  variantId: cuid,
  quantity: z.number().int().min(1).max(20).default(1),
});

export const updateCartItemSchema = z.object({
  quantity: z.number().int().min(0).max(20),
});

export const couponCodeSchema = z.object({
  code: z.string().trim().min(2).max(40),
});

export const addressInputSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone,
  line1: z.string().trim().min(3).max(160),
  line2: z.string().trim().max(160).optional(),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  pincode,
  country: z.string().trim().length(2).default("IN"),
});

export const checkoutSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().toLowerCase().email().max(160),
    phone,
  }),
  shippingAddress: addressInputSchema,
  billingAddress: addressInputSchema.optional(),
  paymentMethod: z.enum(["RAZORPAY", "COD"]),
  couponCode: z.string().trim().max(40).optional(),
  deliveryInstructions: z.string().trim().max(500).optional(),
  idempotencyKey: z.string().trim().min(8).max(64).regex(/^[A-Za-z0-9-_]+$/).optional(),
});

export const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().min(5).max(80),
  razorpay_payment_id: z.string().min(5).max(80),
  razorpay_signature: z.string().min(20).max(256),
});

export const cancelOrderSchema = z.object({
  reason: z.string().trim().max(300).optional(),
});

export const returnRequestSchema = z.object({
  orderId: cuid,
  reason: z.string().trim().min(10).max(500),
});

export const serviceabilityQuerySchema = z.object({
  pincode,
});

/** Cart view. With a pincode the delivery charge is quoted; `cod` asks for cash-on-delivery rates. */
export const cartQuerySchema = z.object({
  pincode: pincode.optional(),
  cod: z.enum(["0", "1"]).optional(),
});

export const orderTrackQuerySchema = z.object({
  orderNumber: z.string().trim().min(6).max(40),
  email: z.string().trim().toLowerCase().email().max(160),
});
