import { db } from "@/lib/server/db";
import { route, ok, errors } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { orderView } from "@/lib/server/order-view";

/** Customer profile with addresses and order history. Password hashes and session data are never returned. */
export const GET = route(async (_req, ctx) => {
  await requireRole("STAFF");
  const { id } = await ctx.params;
  const user = await db.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      emailVerifiedAt: true,
      createdAt: true,
      addresses: true,
      orders: { orderBy: { createdAt: "desc" }, take: 50, include: { items: true } },
    },
  });
  if (!user) throw errors.notFound("Customer");
  return ok({ ...user, orders: user.orders.map(orderView) });
});
