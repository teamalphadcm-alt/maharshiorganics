import { db } from "@/lib/server/db";
import { route, readQuery, ok } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { pagedQuery } from "@/lib/validators/admin";

/** Payment attempts with their order, newest first. Card data is never stored, so none is shown. */
export const GET = route(async (req) => {
  await requireRole("ADMIN");
  const q = readQuery(req, pagedQuery);
  const payments = await db.payment.findMany({
    orderBy: { createdAt: "desc" },
    skip: (q.page - 1) * 25,
    take: 25,
    select: {
      id: true,
      providerOrderId: true,
      providerPaymentId: true,
      amountPaise: true,
      status: true,
      method: true,
      failureReason: true,
      createdAt: true,
      order: { select: { orderNumber: true, customerEmail: true } },
    },
  });
  return ok({ payments });
});
