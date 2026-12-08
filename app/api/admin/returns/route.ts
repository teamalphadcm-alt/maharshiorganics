import { db } from "@/lib/server/db";
import { route, readQuery, ok } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { pagedQuery } from "@/lib/validators/admin";

export const GET = route(async (req) => {
  await requireRole("STAFF");
  const q = readQuery(req, pagedQuery);
  const returns = await db.returnRequest.findMany({
    orderBy: { createdAt: "desc" },
    skip: (q.page - 1) * 25,
    take: 25,
    include: { order: { select: { orderNumber: true, totalPaise: true, paymentStatus: true, customerName: true, customerEmail: true } } },
  });
  return ok({ returns });
});
