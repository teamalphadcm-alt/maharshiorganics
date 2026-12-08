import { db } from "@/lib/server/db";
import { route, readBody, created, errors, assertSameOrigin } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { loadOrderFor } from "@/lib/server/order-access";
import { transitionStatus } from "@/lib/server/orders";
import { notify } from "@/lib/server/mail";
import { returnRequestSchema } from "@/lib/validators/commerce";

const RETURN_WINDOW_MS = 7 * 86400_000;
const OPEN_RETURN_STATUSES = ["REQUESTED", "APPROVED", "PICKED_UP", "RECEIVED"] as const;

/** Customers can request a return within 7 days of delivery. Staff review it from the admin side. */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  const auth = await requireUser();
  const input = await readBody(req, returnRequestSchema);
  const order = await loadOrderFor(input.orderId, auth);

  if (order.status !== "DELIVERED") throw errors.conflict("Returns can be requested only after delivery");
  const delivered = await db.orderStatusHistory.findFirst({
    where: { orderId: order.id, toStatus: "DELIVERED" },
    orderBy: { createdAt: "desc" },
  });
  if (!delivered || Date.now() - delivered.createdAt.getTime() > RETURN_WINDOW_MS) {
    throw errors.conflict("The 7-day return window for this order has closed");
  }
  const open = await db.returnRequest.findFirst({ where: { orderId: order.id, status: { in: [...OPEN_RETURN_STATUSES] } } });
  if (open) throw errors.conflict("A return is already open for this order");

  const ret = await db.returnRequest.create({ data: { orderId: order.id, userId: auth.id, reason: input.reason } });
  await transitionStatus(order.id, "RETURN_REQUESTED", auth.id, "Return requested by customer");
  await notify("return_confirmation", order.customerEmail, { name: order.customerName, orderNumber: order.orderNumber }, auth.id);
  return created({ return: ret });
});
