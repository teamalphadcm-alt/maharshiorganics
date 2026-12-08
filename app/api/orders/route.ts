import { db } from "@/lib/server/db";
import { route, ok } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { orderView } from "@/lib/server/order-view";

export const GET = route(async () => {
  const auth = await requireUser();
  const orders = await db.order.findMany({
    where: { userId: auth.id },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { items: true },
  });
  return ok({ orders: orders.map(orderView) });
});
