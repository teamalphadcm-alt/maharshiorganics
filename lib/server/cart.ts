import "server-only";
import { createHash, randomBytes } from "crypto";
import { cookies } from "next/headers";
import { db } from "@/lib/server/db";
import { GUEST_CART_COOKIE } from "@/lib/server/auth";

export const MAX_LINE_QTY = 20;

export const hashGuest = (token: string) => createHash("sha256").update(token).digest("hex");
const newGuestToken = () => randomBytes(32).toString("base64url");

export type CartCtx = { userId?: string; guestToken?: string };

/** Reads the guest cart cookie (if any) and pairs it with the signed-in user. */
export async function cartContext(userId?: string): Promise<CartCtx> {
  const guestToken = (await cookies()).get(GUEST_CART_COOKIE)?.value;
  return { userId, guestToken };
}

function where(ctx: CartCtx) {
  if (ctx.userId) return { userId: ctx.userId };
  if (ctx.guestToken) return { guestTokenHash: hashGuest(ctx.guestToken) };
  return null;
}

/** Existing cart for this visitor, or null. Never creates one. */
export async function findCart(ctx: CartCtx) {
  const w = where(ctx);
  if (!w) return null;
  return db.cart.findUnique({ where: w, include: { items: true } });
}

/** Gets or creates the visitor's cart. A new guest cart returns the token that must be set as a cookie. */
export async function ensureCart(ctx: CartCtx): Promise<{ cartId: string; newGuestToken?: string }> {
  if (ctx.userId) {
    const cart = await db.cart.upsert({ where: { userId: ctx.userId }, create: { userId: ctx.userId }, update: {} });
    return { cartId: cart.id };
  }
  if (ctx.guestToken) {
    const existing = await db.cart.findUnique({ where: { guestTokenHash: hashGuest(ctx.guestToken) }, select: { id: true } });
    if (existing) return { cartId: existing.id };
  }
  const token = newGuestToken();
  const cart = await db.cart.create({ data: { guestTokenHash: hashGuest(token), expiresAt: new Date(Date.now() + 30 * 86400_000) } });
  return { cartId: cart.id, newGuestToken: token };
}

/** Cart lines as {variantId, quantity}, ready for pricing. */
export async function cartLines(ctx: CartCtx) {
  const cart = await findCart(ctx);
  return { cart, lines: (cart?.items ?? []).map((i) => ({ variantId: i.variantId, quantity: i.quantity })) };
}

/**
 * After sign-in, moves a guest cart into the account cart. Quantities add together, capped
 * at MAX_LINE_QTY, and the guest cart is deleted.
 */
export async function mergeGuestCartIntoUser(userId: string, guestToken: string | undefined): Promise<void> {
  if (!guestToken) return;
  const guest = await db.cart.findUnique({ where: { guestTokenHash: hashGuest(guestToken) }, include: { items: true } });
  if (!guest) return;

  const userCart = await db.cart.upsert({ where: { userId }, create: { userId }, update: {} });
  await db.$transaction(async (tx) => {
    for (const item of guest.items) {
      const existing = await tx.cartItem.findUnique({ where: { cartId_variantId: { cartId: userCart.id, variantId: item.variantId } } });
      const quantity = Math.min(MAX_LINE_QTY, (existing?.quantity ?? 0) + item.quantity);
      await tx.cartItem.upsert({
        where: { cartId_variantId: { cartId: userCart.id, variantId: item.variantId } },
        create: { cartId: userCart.id, variantId: item.variantId, quantity },
        update: { quantity },
      });
    }
    await tx.cart.delete({ where: { id: guest.id } });
  });
}
