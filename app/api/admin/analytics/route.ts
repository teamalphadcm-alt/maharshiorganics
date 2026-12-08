import { z } from "zod";
import { db } from "@/lib/server/db";
import { route, readQuery, ok, errors } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";

const DAY = 86400_000;

/**
 * Sales analytics for a date range (default: last 30 days). Revenue counts paid orders and COD
 * orders that are not cancelled. Amounts are in paise.
 */
export const GET = route(async (req) => {
  await requireRole("ADMIN");
  const q = readQuery(
    req,
    z.object({ from: z.iso.date().optional(), to: z.iso.date().optional() }),
  );
  const to = q.to ? new Date(`${q.to}T23:59:59.999Z`) : new Date();
  const from = q.from ? new Date(q.from) : new Date(to.getTime() - 29 * DAY);
  if (to < from) throw errors.badRequest("End date must be after the start date");
  if (to.getTime() - from.getTime() > 366 * DAY) throw errors.badRequest("Choose a range of one year or less");

  const counted = {
    createdAt: { gte: from, lte: to },
    OR: [{ paymentStatus: "PAID" as const }, { paymentMethod: "COD" as const, status: { not: "CANCELLED" as const } }],
  };

  const [orders, cancelled, newCustomers, items] = await Promise.all([
    db.order.findMany({ where: counted, select: { createdAt: true, totalPaise: true, paymentMethod: true } }),
    db.order.count({ where: { createdAt: { gte: from, lte: to }, status: "CANCELLED" } }),
    db.user.count({ where: { role: "CUSTOMER", createdAt: { gte: from, lte: to } } }),
    db.orderItem.findMany({
      where: { order: counted },
      select: { productName: true, sku: true, quantity: true, lineTotalPaise: true },
    }),
  ]);

  const revenue = orders.reduce((s, o) => s + o.totalPaise, 0);
  const byDay = new Map<string, { orders: number; revenuePaise: number }>();
  for (const o of orders) {
    const key = o.createdAt.toISOString().slice(0, 10);
    const cur = byDay.get(key) ?? { orders: 0, revenuePaise: 0 };
    cur.orders += 1;
    cur.revenuePaise += o.totalPaise;
    byDay.set(key, cur);
  }

  const byProduct = new Map<string, { name: string; sku: string; units: number; revenuePaise: number }>();
  for (const i of items) {
    const cur = byProduct.get(i.sku) ?? { name: i.productName, sku: i.sku, units: 0, revenuePaise: 0 };
    cur.units += i.quantity;
    cur.revenuePaise += i.lineTotalPaise;
    byProduct.set(i.sku, cur);
  }

  const totalForRate = orders.length + cancelled;
  return ok({
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
    orderCount: orders.length,
    revenuePaise: revenue,
    averageOrderValuePaise: orders.length ? Math.round(revenue / orders.length) : 0,
    cancellationRate: totalForRate ? Number((cancelled / totalForRate).toFixed(3)) : 0,
    codOrders: orders.filter((o) => o.paymentMethod === "COD").length,
    newCustomers,
    daily: [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, v]) => ({ date, ...v })),
    topProducts: [...byProduct.values()].sort((a, b) => b.revenuePaise - a.revenuePaise).slice(0, 10),
  });
});
