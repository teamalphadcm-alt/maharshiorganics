import { db } from "@/lib/server/db";
import { route, readBody, created, ok, errors, assertSameOrigin } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { audit } from "@/lib/server/audit";
import { loadOrderFor } from "@/lib/server/order-access";
import { createShipOrder, assignAwb, generateLabel } from "@/lib/server/shiprocket";
import { shipmentSchema } from "@/lib/validators/admin";
import { logError } from "@/lib/server/log";

/** Pickup location name as registered in the Shiprocket dashboard. */
const PICKUP_LOCATION = "Primary";

/** Creates the Shiprocket order, assigns a courier and AWB, and generates the label. */
export const POST = route(async (req, ctx) => {
  assertSameOrigin(req);
  const actor = await requireRole("STAFF");
  const { id } = await ctx.params;
  const dims = await readBody(req, shipmentSchema);
  const order = await loadOrderFor(id, actor);

  const payable = order.paymentStatus === "PAID" || order.paymentMethod === "COD";
  if (!payable) throw errors.conflict("This order has not been paid");
  if (!["CONFIRMED", "PROCESSING", "PACKED"].includes(order.status)) throw errors.conflict("Shipments can be created for confirmed, processing or packed orders only");
  const existing = await db.shipment.findFirst({ where: { orderId: order.id, awb: { not: null } } });
  if (existing) throw errors.conflict("This order already has a shipment");

  const addr = order.shippingAddress as { fullName: string; line1: string; line2?: string; city: string; state: string; pincode: string };
  const shipOrder = await createShipOrder({
    orderNumber: order.orderNumber,
    orderDate: order.createdAt.toISOString().slice(0, 16).replace("T", " "),
    pickupLocation: PICKUP_LOCATION,
    customer: {
      name: addr.fullName,
      email: order.customerEmail,
      phone: order.customerPhone,
      address: addr.line1,
      address2: addr.line2,
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
    },
    items: order.items.map((i) => ({ name: i.productName, sku: i.sku, units: i.quantity, sellingPriceRupees: i.lineTotalPaise / i.quantity / 100 })),
    paymentMethod: order.paymentMethod === "COD" ? "COD" : "Prepaid",
    subTotalRupees: order.totalPaise / 100,
    dimensions: { lengthCm: dims.lengthCm, breadthCm: dims.breadthCm, heightCm: dims.heightCm, weightKg: dims.weightKg },
  });

  const awbRes = await assignAwb(shipOrder.shipment_id);
  const awb = awbRes.response?.data?.awb_code ?? null;
  if (!awb) throw errors.conflict("The courier did not return a tracking number. Try again or assign manually in Shiprocket.");
  const label = await generateLabel(shipOrder.shipment_id).catch((err) => {
    logError("shiprocket-label", err);
    return null;
  });

  const shipment = await db.shipment.create({
    data: {
      orderId: order.id,
      providerOrderId: String(shipOrder.order_id),
      providerShipmentId: String(shipOrder.shipment_id),
      awb,
      courierName: awbRes.response?.data?.courier_name ?? null,
      status: "CREATED",
      trackingUrl: `https://shiprocket.co/tracking/${encodeURIComponent(awb)}`,
      labelUrl: label?.label_url ?? null,
    },
  });
  await audit({ actorId: actor.id, action: "shipment.create", entity: "Order", entityId: order.id, meta: { awb } });
  return created({ shipment });
});

export const GET = route(async (_req, ctx) => {
  const actor = await requireRole("STAFF");
  const { id } = await ctx.params;
  const shipments = await db.shipment.findMany({ where: { orderId: (await loadOrderFor(id, actor)).id }, orderBy: { createdAt: "desc" } });
  return ok({ shipments });
});
