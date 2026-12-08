import "server-only";
import { db } from "@/lib/server/db";
import { errors } from "@/lib/server/http";
import type { AuthUser } from "@/lib/server/auth";

/**
 * Loads an order the caller is allowed to see. Customers only see their own orders; staff and above
 * see any order. Anyone else gets a 404 so order ids cannot be probed.
 */
export async function loadOrderFor(orderId: string, auth: AuthUser) {
  const order = await db.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) throw errors.notFound("Order");
  if (auth.role === "CUSTOMER" && order.userId !== auth.id) throw errors.notFound("Order");
  return order;
}
