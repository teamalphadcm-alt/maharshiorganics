import "server-only";
import { createHash, randomBytes } from "crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { isProduction } from "@/lib/server/env";
import { errors } from "@/lib/server/http";
import type { Role } from "@/lib/generated/prisma/client";

/** Signed-in customers hold an opaque token in an HttpOnly cookie. Only its SHA-256 hash is stored. */
export const SESSION_COOKIE = "mo_session";
export const GUEST_CART_COOKIE = "mo_cart";
const SESSION_TTL_DAYS = 30;

export interface AuthUser {
  id: string;
  email: string | null;
  name: string;
  phone: string | null;
  role: Role;
}

const USER_SELECT = { id: true, email: true, name: true, phone: true, role: true } as const;

const RANK: Record<Role, number> = { CUSTOMER: 0, STAFF: 1, ADMIN: 2, SUPER_ADMIN: 3 };

/** True when `role` is `min` or above in the hierarchy SUPER_ADMIN > ADMIN > STAFF > CUSTOMER. */
export function hasRole(role: Role, min: Role): boolean {
  return RANK[role] >= RANK[min];
}

export const hashSessionToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** Creates a session for a user and returns the cookie token. */
export async function createSession(userId: string, meta: { userAgent?: string; ip?: string }): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  await db.userSession.create({
    data: {
      userId,
      tokenHash: hashSessionToken(token),
      userAgent: meta.userAgent?.slice(0, 300),
      ipAddress: meta.ip?.slice(0, 64),
      expiresAt: new Date(Date.now() + SESSION_TTL_DAYS * 86400_000),
    },
  });
  return token;
}

export async function revokeSession(token: string): Promise<void> {
  await db.userSession.updateMany({ where: { tokenHash: hashSessionToken(token), revokedAt: null }, data: { revokedAt: new Date() } });
}

export function setSessionCookie(res: NextResponse, token: string): void {
  res.cookies.set(SESSION_COOKIE, token, { httpOnly: true, secure: isProduction(), sameSite: "lax", path: "/", maxAge: SESSION_TTL_DAYS * 86400 });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE, "", { httpOnly: true, secure: isProduction(), sameSite: "lax", path: "/", maxAge: 0 });
}

/** Remembers a guest cart between visits. Only the hash is stored server-side. */
export function setGuestCartCookie(res: NextResponse, token: string): void {
  res.cookies.set(GUEST_CART_COOKIE, token, { httpOnly: true, secure: isProduction(), sameSite: "lax", path: "/", maxAge: 30 * 86400 });
}

/** Current signed-in user, or null. A guest cart from before sign-in moves into the account cart. */
export async function getAuthUser(): Promise<AuthUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await db.userSession.findUnique({
    where: { tokenHash: hashSessionToken(token) },
    select: { revokedAt: true, expiresAt: true, user: { select: USER_SELECT } },
  });
  if (!session || session.revokedAt || session.expiresAt < new Date()) return null;

  const guest = jar.get(GUEST_CART_COOKIE)?.value;
  if (guest) {
    const { mergeGuestCartIntoUser } = await import("@/lib/server/cart");
    await mergeGuestCartIntoUser(session.user.id, guest);
  }
  return session.user;
}

export async function requireUser(): Promise<AuthUser> {
  const user = await getAuthUser();
  if (!user) throw errors.unauthorized();
  return user;
}

/** Requires at least `min` role. */
export async function requireRole(min: Exclude<Role, "CUSTOMER">): Promise<AuthUser> {
  const user = await requireUser();
  if (!hasRole(user.role, min)) throw errors.forbidden();
  return user;
}
