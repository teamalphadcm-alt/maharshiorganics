import { db } from "@/lib/server/db";
import { route, readQuery, ok } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { orderView } from "@/lib/server/order-view";
import { adminOrdersQuery } from "@/lib/validators/admin";
import type { Prisma } from "@/lib/generated/prisma/client";

const PAGE_SIZE = 25;

export const GET = route(async (req) => {
  await requireRole("STAFF");
  const q = readQuery(req, adminOrdersQuery);

  const where: Prisma.OrderWhereInput = {};
  if (q.status) where.status = q.status;
  if (q.paymentStatus) where.paymentStatus = q.paymentStatus;
  if (q.from || q.to) {
    where.createdAt = {
      gte: q.from ? new Date(q.from) : undefined,
      lte: q.to ? new Date(`${q.to}T23:59:59.999Z`) : undefined,
    };
  }
  if (q.q) {
    where.OR = [
      { orderNumber: { contains: q.q, mode: "insensitive" } },
      { customerEmail: { contains: q.q, mode: "insensitive" } },
      { customerPhone: { contains: q.q } },
    ];
  }

  const [total, orders] = await Promise.all([
    db.order.count({ where }),
    db.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (q.page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { items: true },
    }),
  ]);
  return ok({
    total,
    page: q.page,
    pageSize: PAGE_SIZE,
    orders: orders.map((o) => ({ ...orderView(o), customerName: o.customerName, customerEmail: o.customerEmail, customerPhone: o.customerPhone, itemCount: o.items.reduce((n, i) => n + i.quantity, 0) })),
  });
});
