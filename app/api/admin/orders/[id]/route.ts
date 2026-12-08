import { db } from "@/lib/server/db";
import { route, ok, errors } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { orderView } from "@/lib/server/order-view";

export const GET = route(async (_req, ctx) => {
  await requireRole("STAFF");
  const { id } = await ctx.params;
  const order = await db.order.findUnique({
    where: { id },
    include: {
      items: true,
      history: { orderBy: { createdAt: "asc" } },
      payments: { orderBy: { createdAt: "asc" } },
      refunds: { orderBy: { createdAt: "asc" } },
      shipments: { orderBy: { createdAt: "desc" } },
      returns: { orderBy: { createdAt: "desc" } },
      invoice: true,
    },
  });
  if (!order) throw errors.notFound("Order");
  return ok({
    ...orderView(order),
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    customerPhone: order.customerPhone,
    billingAddress: order.billingAddress,
    deliveryInstructions: order.deliveryInstructions,
    reservationExpiresAt: order.reservationExpiresAt,
    history: order.history,
    payments: order.payments.map((p) => ({ id: p.id, providerOrderId: p.providerOrderId, providerPaymentId: p.providerPaymentId, amountPaise: p.amountPaise, status: p.status, method: p.method, failureReason: p.failureReason, createdAt: p.createdAt })),
    refunds: order.refunds,
    shipments: order.shipments,
    returns: order.returns,
    invoiceNumber: order.invoice?.invoiceNumber ?? null,
  });
});
