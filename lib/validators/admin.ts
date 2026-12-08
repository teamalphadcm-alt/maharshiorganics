import { z } from "zod";

const paise = z.number().int().min(0).max(100_000_000);
const pageParam = z.coerce.number().int().min(1).max(10_000).default(1);

export const pagedQuery = z.object({ page: pageParam, q: z.string().trim().max(120).optional() });

export const adminOrdersQuery = pagedQuery.extend({
  status: z.enum(["PENDING", "CONFIRMED", "PROCESSING", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED", "RETURN_REQUESTED", "RETURNED", "REFUNDED"]).optional(),
  paymentStatus: z.enum(["UNPAID", "PENDING", "PAID", "FAILED", "REFUNDED", "PARTIALLY_REFUNDED"]).optional(),
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
});

export const orderStatusSchema = z.object({
  status: z.enum(["CONFIRMED", "PROCESSING", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"]),
  note: z.string().trim().max(300).optional(),
});

export const shipmentSchema = z.object({
  lengthCm: z.number().min(1).max(150).default(20),
  breadthCm: z.number().min(1).max(150).default(15),
  heightCm: z.number().min(1).max(150).default(10),
  weightKg: z.number().min(0.05).max(50).default(0.5),
});

export const refundSchema = z.object({
  amountPaise: paise.refine((v) => v > 0, "Amount must be greater than zero").optional(),
  reason: z.string().trim().min(3).max(300),
});

export const returnUpdateSchema = z
  .object({
    status: z.enum(["APPROVED", "REJECTED", "PICKED_UP", "RECEIVED", "REFUNDED"]),
    adminNote: z.string().trim().max(500).optional(),
    refundAmountPaise: paise.optional(),
  })
  .refine((v) => v.status !== "REFUNDED" || v.refundAmountPaise !== undefined, "Enter the refund amount");

const isoDate = z.iso.datetime().or(z.iso.date()).optional();

export const couponBodySchema = z
  .object({
    code: z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{3,30}$/, "Use 3–30 letters, numbers, - or _"),
    description: z.string().trim().max(200).optional(),
    type: z.enum(["PERCENT", "FIXED", "BUY_X_GET_Y"]),
    value: z.number().int().min(0).max(10_000_000),
    buyQuantity: z.number().int().min(1).max(50).nullish(),
    getQuantity: z.number().int().min(1).max(50).nullish(),
    minOrderPaise: paise.default(0),
    maxDiscountPaise: paise.nullish(),
    productId: z.string().min(8).max(40).nullish(),
    categoryId: z.string().min(8).max(40).nullish(),
    firstOrderOnly: z.boolean().default(false),
    isAutomatic: z.boolean().default(false),
    usageLimit: z.number().int().min(1).nullish(),
    perUserLimit: z.number().int().min(1).nullish(),
    startsAt: isoDate,
    endsAt: isoDate,
    isActive: z.boolean().default(true),
  })
  .superRefine((c, ctx) => {
    if (c.type === "PERCENT" && c.value > 10_000) ctx.addIssue({ code: "custom", message: "Percent must be at most 100%", path: ["value"] });
    if (c.type === "BUY_X_GET_Y" && (!c.buyQuantity || !c.getQuantity)) ctx.addIssue({ code: "custom", message: "Set both buy and get quantities", path: ["buyQuantity"] });
    if (c.startsAt && c.endsAt && new Date(c.startsAt) > new Date(c.endsAt)) ctx.addIssue({ code: "custom", message: "End date must be after the start date", path: ["endsAt"] });
  });

export const couponPatchSchema = z.object({ isActive: z.boolean().optional(), endsAt: isoDate, usageLimit: z.number().int().min(1).nullish() });

export const roleSchema = z.object({ role: z.enum(["ADMIN", "STAFF", "CUSTOMER"]) });

export const settingSchemas = {
  shipping: z.object({
    flatPaise: paise,
    freeAbovePaise: paise.nullable(),
    pickupPincode: z.string().regex(/^[1-9][0-9]{5}$/).nullable(),
  }),
  payments: z.object({
    codEnabled: z.boolean(),
    codMaxPaise: paise,
  }),
} as const;

export type SettingKey = keyof typeof settingSchemas;
