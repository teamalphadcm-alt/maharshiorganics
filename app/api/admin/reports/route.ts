import { z } from "zod";
import { db } from "@/lib/server/db";
import { route, readQuery, errors } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { audit } from "@/lib/server/audit";

const query = z.object({
  type: z.enum(["sales", "products"]),
  from: z.iso.date(),
  to: z.iso.date(),
});

const csv = (rows: (string | number)[][]) =>
  rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");

/** CSV exports. Admins only; each download is written to the audit log. */
export const GET = route(async (req) => {
  const actor = await requireRole("ADMIN");
  const q = readQuery(req, query);
  const from = new Date(q.from);
  const to = new Date(`${q.to}T23:59:59.999Z`);
  if (to < from) throw errors.badRequest("End date must be after the start date");
  if (to.getTime() - from.getTime() > 366 * 86400_000) throw errors.badRequest("Choose a range of one year or less");

  const paidOrders = {
    createdAt: { gte: from, lte: to },
    OR: [{ paymentStatus: "PAID" as const }, { paymentMethod: "COD" as const, status: { not: "CANCELLED" as const } }],
  };

  let body: string;
  if (q.type === "sales") {
    const orders = await db.order.findMany({
      where: paidOrders,
      orderBy: { createdAt: "asc" },
      select: { orderNumber: true, createdAt: true, paymentMethod: true, subtotalPaise: true, discountPaise: true, taxPaise: true, shippingPaise: true, totalPaise: true, couponCode: true },
    });
    body = csv([
      ["Order", "Date", "Payment", "Subtotal (Rs)", "Discount (Rs)", "GST included (Rs)", "Shipping (Rs)", "Total (Rs)", "Coupon"],
      ...orders.map((o) => [o.orderNumber, o.createdAt.toISOString().slice(0, 10), o.paymentMethod, o.subtotalPaise / 100, o.discountPaise / 100, o.taxPaise / 100, o.shippingPaise / 100, o.totalPaise / 100, o.couponCode ?? ""]),
    ]);
  } else {
    const items = await db.orderItem.findMany({
      where: { order: paidOrders },
      select: { sku: true, productName: true, variantTitle: true, quantity: true, lineTotalPaise: true },
    });
    const byKey = new Map<string, { sku: string; name: string; variant: string; qty: number; revenue: number }>();
    for (const i of items) {
      const cur = byKey.get(i.sku) ?? { sku: i.sku, name: i.productName, variant: i.variantTitle, qty: 0, revenue: 0 };
      cur.qty += i.quantity;
      cur.revenue += i.lineTotalPaise;
      byKey.set(i.sku, cur);
    }
    body = csv([
      ["SKU", "Product", "Variant", "Units sold", "Revenue incl. GST (Rs)"],
      ...[...byKey.values()].sort((a, b) => b.revenue - a.revenue).map((r) => [r.sku, r.name, r.variant, r.qty, r.revenue / 100]),
    ]);
  }

  await audit({ actorId: actor.id, action: "report.export", entity: "Report", meta: { type: q.type, from: q.from, to: q.to } });
  return new Response(body, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${q.type}-${q.from}-to-${q.to}.csv"`,
      "cache-control": "private, no-store",
    },
  });
});
