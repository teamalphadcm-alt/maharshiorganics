import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { requireEnv } from "@/lib/server/env";

/** Unsubscribe links carry an HMAC over the email, so nobody can unsubscribe someone else. */
function mac(email: string): string {
  return createHmac("sha256", requireEnv("JWT_SECRET")).update(`unsubscribe:${email}`).digest("base64url");
}

export function createUnsubscribeToken(email: string): string {
  return `${Buffer.from(email).toString("base64url")}.${mac(email)}`;
}

/** Returns the email when the token is genuine, otherwise null. */
export function verifyUnsubscribeToken(token: string): string | null {
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;
  const email = Buffer.from(encoded, "base64url").toString("utf8");
  const a = Buffer.from(signature);
  const b = Buffer.from(mac(email));
  return a.length === b.length && timingSafeEqual(a, b) ? email : null;
}
