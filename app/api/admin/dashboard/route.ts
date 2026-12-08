import { db } from "@/lib/server/db";
import { route, ok } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";

const DAY = 86400_000;

/** Headline numbers for the admin home. Revenue counts only orders that are paid or placed as COD. */
export const GET = route(async () => {
  await requireRole("STAFF");
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const since30 = new Date(now.getTime() - 30 * DAY);
  const revenueWhere = { OR: [{ paymentStatus: "PAID" as const }, { paymentMethod: "COD" as const, status: { not: "CANCELLED" as const } }] };

  const [ordersToday, pending, paid30, revenue30, lowStock, openReturns, recent] = await Promise.all([
    db.order.count({ where: { createdAt: { gte: startOfToday } } }),
    db.order.count({ where: { status: { in: ["CONFIRMED", "PROCESSING", "PACKED"] } } }),
    db.order.count({ where: { ...revenueWhere, createdAt: { gte: since30 } } }),
    db.order.aggregate({ where: { ...revenueWhere, createdAt: { gte: since30 } }, _sum: { totalPaise: true } }),
    db.$queryRaw<{ n: bigint }[]>`SELECT COUNT(*)::bigint AS n FROM "ProductVariant" WHERE "isActive" = true AND ("stock" - "reservedStock") <= "lowStockThreshold"`,
    db.returnRequest.count({ where: { status: { in: ["REQUESTED", "APPROVED", "PICKED_UP", "RECEIVED"] } } }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 8, select: { id: true, orderNumber: true, status: true, totalPaise: true, customerName: true, createdAt: true } }),
  ]);

  return ok({
    ordersToday,
    pendingFulfilment: pending,
    ordersLast30Days: paid30,
    revenueLast30DaysPaise: revenue30._sum.totalPaise ?? 0,
    lowStockVariants: Number(lowStock[0]?.n ?? 0),
    openReturns,
    recentOrders: recent,
  });
});
