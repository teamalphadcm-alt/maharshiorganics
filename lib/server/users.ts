import "server-only";
import type { User } from "@/lib/generated/prisma/client";

/** The only user fields ever returned to a client. Never passwordHash, tokenVersion or lockout state. */
export function publicUser(u: Pick<User, "id" | "email" | "name" | "phone" | "role" | "emailVerifiedAt" | "createdAt">) {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    phone: u.phone,
    role: u.role,
    emailVerified: u.emailVerifiedAt !== null,
    createdAt: u.createdAt,
  };
}

/** Dummy hash so unknown emails cost the same time as known ones (prevents account enumeration by timing). */
let dummy: Promise<string> | undefined;
export function dummyHash(): Promise<string> {
  if (!dummy) dummy = import("bcryptjs").then((b) => b.default.hash("timing-equaliser-not-a-password", 12));
  return dummy;
}
