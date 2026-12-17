import { z } from "zod";

const email = z.string().trim().toLowerCase().email("Enter a valid email address").max(254);
const otpCode = z.string().regex(/^\d{6}$/, "Enter the 6-digit code");
const password = z.string().min(8, "Password must be at least 8 characters").max(128);
const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9]{10,13}$/, "Enter a valid phone number")
  .optional()
  .or(z.literal("").transform(() => undefined));

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100),
  email,
  password,
  phone,
  referralCode: z.string().trim().max(32).optional(),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password").max(128),
});

export const emailOnlySchema = z.object({ email });

export const verifyEmailSchema = z.object({ email, code: otpCode });

export const sendOtpSchema = z.object({ email, purpose: z.literal("LOGIN") });

export const verifyOtpSchema = z.object({ email, code: otpCode, purpose: z.literal("LOGIN") });

export const resetPasswordSchema = z.object({ email, code: otpCode, newPassword: password });

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: password,
});

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    phone,
  })
  .refine((v) => v.name !== undefined || v.phone !== undefined, "Nothing to update");

export const deleteAccountSchema = z.object({ confirm: z.literal("DELETE") });

export const addressSchema = z.object({
  label: z.string().trim().max(40).optional(),
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^\+?[0-9]{10,13}$/, "Enter a valid phone number"),
  line1: z.string().trim().min(3).max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  pincode: z.string().trim().regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit pincode"),
  country: z.string().trim().length(2).default("IN"),
  isDefault: z.boolean().optional(),
});

export const addressPatchSchema = addressSchema.partial();

/** Second step for staff sign-in: the challenge from the password step plus a 6-digit authenticator code. */
export const mfaVerifySchema = z.object({
  challenge: z.string().min(20).max(4000),
  code: otpCode,
});
