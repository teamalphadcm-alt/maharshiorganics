import "server-only";
import { z } from "zod";

/**
 * Typed environment access. Nothing here throws at import time, so the app still builds
 * without credentials. Each integration calls `requireEnv` when it is actually used,
 * and that throws a clear configuration error naming the missing key.
 */
const schema = z.object({
  DATABASE_URL: z.string().optional(),
  DIRECT_URL: z.string().optional(),
  JWT_SECRET: z.string().min(32).optional(),
  JWT_REFRESH_SECRET: z.string().min(32).optional(),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.string().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  SMTP_FROM_EMAIL: z.string().optional(),
  SMTP_FROM_NAME: z.string().optional(),
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
  SHIPROCKET_EMAIL: z.string().optional(),
  SHIPROCKET_PASSWORD: z.string().optional(),
  SHIPROCKET_TOKEN: z.string().optional(),
  SHIPROCKET_WEBHOOK_TOKEN: z.string().optional(),
  WHATSAPP_NUMBER: z.string().optional(),
  MSG91_AUTH_KEY: z.string().optional(),
  MSG91_API_BASE_URL: z.string().optional(),
  MSG91_INTEGRATED_NUMBER: z.string().optional(),
  MSG91_WHATSAPP_TEMPLATE_ID: z.string().optional(),
  MSG91_WHATSAPP_TEMPLATE_NAMESPACE: z.string().optional(),
  MSG91_WHATSAPP_LANGUAGE_CODE: z.string().optional(),
  NEXT_PUBLIC_SITE_URL: z.string().optional(),
  CRON_SECRET: z.string().optional(),
});

export type Env = z.infer<typeof schema>;

let cached: Env | undefined;

export function env(): Env {
  if (!cached) cached = schema.parse(process.env);
  return cached;
}

export class ConfigError extends Error {
  readonly status = 503;
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

/** Returns a required value or throws a 503 naming the missing key. Never includes the value. */
export function requireEnv<K extends keyof Env>(key: K): string {
  const value = env()[key] ?? process.env[key];
  if (!value) throw new ConfigError(`Missing configuration: ${key}`);
  return value;
}

export function siteUrl(): string {
  return (env().NEXT_PUBLIC_SITE_URL ?? "https://www.maharshiorganics.com").replace(/\/$/, "");
}

export const isProduction = () => process.env.NODE_ENV === "production";
