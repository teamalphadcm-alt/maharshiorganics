import "server-only";
import { createHash, randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireEnv, isProduction } from "@/lib/server/env";
import { errors } from "@/lib/server/http";
import type { Role } from "@/lib/generated/prisma/client";

export const ACCESS_COOKIE = "mo_access";
export const REFRESH_COOKIE = "mo_refresh";
export const GUEST_CART_COOKIE = "mo_cart";

const ACCESS_TTL_SEC = 15 * 60;
const REFRESH_TTL_DAYS = 30;
const ISSUER = "maharshi-organics";
const AUDIENCE = "web";

// ───────────────────────── Passwords ─────────────────────────

const BCRYPT_COST = 12;
export const hashPassword = (password: string) => bcrypt.hash(password, BCRYPT_COST);
export const verifyPassword = (password: string, hash: string) => bcrypt.compare(password, hash);

/** Policy: 8+ characters with at least one letter and one number. */
export function passwordPolicyError(password: string): string | null {
  if (password.length < 8) return "Password must be at least 8 characters";
  if (password.length > 128) return "Password is too long";
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) return "Password needs at least one letter and one number";
  return null;
}

// ───────────────────────── Access tokens (JWT) ─────────────────────────

const accessSecret = () => new TextEncoder().encode(requireEnv("JWT_SECRET"));

export async function signAccessToken(user: { id: string; role: Role; tokenVersion: number }, sessionId: string): Promise<string> {
  return new SignJWT({ role: user.role, tv: user.tokenVersion, sid: sessionId })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TTL_SEC}s`)
    .sign(accessSecret());
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  sessionId: string;
}

/** Reads the access cookie, checks the signature, then confirms the user and session are still valid. */
export async function getAuthUser(): Promise<AuthUser | null> {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) return null;

  let payload: { sub?: string; tv?: number; sid?: string };
  try {
    ({ payload } = await jwtVerify(token, accessSecret(), { issuer: ISSUER, audience: AUDIENCE, algorithms: ["HS256"] }));
  } catch {
    return null;
  }
  if (!payload.sub || !payload.sid) return null;

  const [user, session] = await Promise.all([
    db.user.findUnique({ where: { id: payload.sub }, select: { id: true, email: true, name: true, role: true, tokenVersion: true } }),
    db.userSession.findUnique({ where: { id: payload.sid }, select: { revokedAt: true, expiresAt: true, userId: true } }),
  ]);
  if (!user || !session || session.userId !== user.id) return null;
  if (user.tokenVersion !== payload.tv) return null; // password changed or "log out everywhere"
  if (session.revokedAt || session.expiresAt < new Date()) return null;

  return { id: user.id, email: user.email, name: user.name, role: user.role, sessionId: payload.sid };
}

export async function requireUser(): Promise<AuthUser> {
  const user = await getAuthUser();
  if (!user) throw errors.unauthorized();
  return user;
}

const RANK: Record<Role, number> = { CUSTOMER: 0, STAFF: 1, ADMIN: 2, SUPER_ADMIN: 3 };

/** True when `role` is `min` or above in the hierarchy SUPER_ADMIN > ADMIN > STAFF > CUSTOMER. */
export function hasRole(role: Role, min: Role): boolean {
  return RANK[role] >= RANK[min];
}

/** Requires at least `min` role. Customers can never pass an admin check. */
export async function requireRole(min: Exclude<Role, "CUSTOMER">): Promise<AuthUser> {
  const user = await requireUser();
  if (!hasRole(user.role, min)) throw errors.forbidden();
  return user;
}

// ───────────────────────── Refresh tokens & sessions ─────────────────────────

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
const newOpaqueToken = () => randomBytes(48).toString("base64url");

export async function issueSession(userId: string, meta: { userAgent?: string; ip?: string }) {
  const user = await db.user.findUniqueOrThrow({
    where: { id: userId },
    select: { id: true, email: true, name: true, role: true, tokenVersion: true },
  });
  const refresh = newOpaqueToken();
  const session = await db.userSession.create({
    data: {
      userId,
      refreshTokenHash: hashToken(refresh),
      userAgent: meta.userAgent?.slice(0, 300),
      ipAddress: meta.ip?.slice(0, 64),
      expiresAt: new Date(Date.now() + REFRESH_TTL_DAYS * 86400_000),
    },
  });
  const access = await signAccessToken(user, session.id);
  return { access, refresh, sessionId: session.id, user };
}

const cookieBase = { httpOnly: true, secure: isProduction(), sameSite: "lax" as const };

export function setAuthCookies(res: NextResponse, access: string, refresh: string): void {
  res.cookies.set(ACCESS_COOKIE, access, { ...cookieBase, path: "/", maxAge: ACCESS_TTL_SEC });
  res.cookies.set(REFRESH_COOKIE, refresh, { ...cookieBase, path: "/api/auth", maxAge: REFRESH_TTL_DAYS * 86400 });
}

export function clearAuthCookies(res: NextResponse): void {
  res.cookies.set(ACCESS_COOKIE, "", { ...cookieBase, path: "/", maxAge: 0 });
  res.cookies.set(REFRESH_COOKIE, "", { ...cookieBase, path: "/api/auth", maxAge: 0 });
}

export function setGuestCartCookie(res: NextResponse, token: string): void {
  res.cookies.set(GUEST_CART_COOKIE, token, { ...cookieBase, path: "/", maxAge: 30 * 86400 });
}

/**
 * Rotates a refresh token. Presenting a token that was already rotated means it was stolen
 * or replayed, so every session for that user is revoked.
 */
export async function rotateRefreshToken(refreshToken: string, meta: { userAgent?: string; ip?: string }) {
  const session = await db.userSession.findUnique({
    where: { refreshTokenHash: hashToken(refreshToken) },
    select: { id: true, userId: true, revokedAt: true, expiresAt: true },
  });
  if (!session) throw errors.unauthorized("Your session has ended. Please sign in again.");
  if (session.revokedAt) {
    await db.userSession.updateMany({ where: { userId: session.userId, revokedAt: null }, data: { revokedAt: new Date() } });
    throw errors.unauthorized("Your session has ended. Please sign in again.");
  }
  if (session.expiresAt < new Date()) throw errors.unauthorized("Your session has expired. Please sign in again.");

  await db.userSession.update({ where: { id: session.id }, data: { revokedAt: new Date() } });
  return issueSession(session.userId, meta);
}

export async function revokeAllSessions(userId: string): Promise<void> {
  await db.$transaction([
    db.user.update({ where: { id: userId }, data: { tokenVersion: { increment: 1 } } }),
    db.userSession.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } }),
  ]);
}
