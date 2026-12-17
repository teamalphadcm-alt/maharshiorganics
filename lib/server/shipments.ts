import "server-only";
import { db } from "@/lib/server/db";
import { errors } from "@/lib/server/http";
import { assignAwb, createShipOrder, generateLabel } from "@/lib/server/shiprocket";
import { cartWeightKg } from "@/lib/shipping";
import { logError } from "@/lib/server/log";

/** Pickup location name as registered in the Shiprocket dashboard. */
export const PICKUP_LOCATION = "Primary";

/** Used when staff have not entered box dimensions (automatic shipments). Adjust to the packing box in use. */
export const DEFAULT_BOX = { lengthCm: 20, breadthCm: 15, heightCm: 10 } as const;

export type ShipmentDims = { lengthCm: number; breadthCm: number; heightCm: number; weightKg?: number };

const SHIPPABLE = ["CONFIRMED", "PROCESSING", "PACKED"] as const;

/**
 * Creates the Shiprocket order, assigns the courier and AWB, and stores the shipment.
 * Safe to retry: the Shiprocket shipment id is saved before the AWB is requested, so a failed
 * AWB call is resumed on the next attempt instead of creating a second Shiprocket order.
 */
export async function createShipmentForOrder(orderId: string, dims: ShipmentDims) {
  const order = await db.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) throw errors.notFound("Order");

  const payable = order.paymentStatus === "PAID" || order.paymentMethod === "COD";
  if (!payable) throw errors.conflict("This order has not been paid");
  if (!(SHIPPABLE as readonly string[]).includes(order.status)) {
    throw errors.conflict("Shipments can be created for confirmed, processing or packed orders only");
  }

  const done = await db.shipment.findFirst({ where: { orderId, awb: { not: null } } });
  if (done) return { shipment: done, created: false };

  let shipment = await db.shipment.findFirst({ where: { orderId, awb: null }, orderBy: { createdAt: "desc" } });
  if (!shipment) {
    const addr = order.shippingAddress as { fullName: string; line1: string; line2?: string; city: string; state: string; pincode: string };
    const weightKg = dims.weightKg ?? (await orderWeightKg(order.items.map((i) => ({ variantId: i.variantId, quantity: i.quantity }))));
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
      dimensions: { lengthCm: dims.lengthCm, breadthCm: dims.breadthCm, heightCm: dims.heightCm, weightKg },
    });
    shipment = await db.shipment.create({
      data: {
        orderId,
        providerOrderId: String(shipOrder.order_id),
        providerShipmentId: String(shipOrder.shipment_id),
        status: "CREATED",
      },
    });
  }

  const shipmentId = Number(shipment.providerShipmentId);
  const awbRes = await assignAwb(shipmentId);
  const awb = awbRes.response?.data?.awb_code ?? null;
  if (!awb) throw errors.conflict("The courier did not return a tracking number yet. It will be retried.");

  const label = await generateLabel(shipmentId).catch((err) => {
    logError("shiprocket-label", err);
    return null;
  });

  const updated = await db.shipment.update({
    where: { id: shipment.id },
    data: {
      awb,
      courierName: awbRes.response?.data?.courier_name ?? null,
      trackingUrl: `https://shiprocket.co/tracking/${encodeURIComponent(awb)}`,
      labelUrl: label?.label_url ?? null,
    },
  });
  return { shipment: updated, created: true };
}

/** Chargeable weight of an order from its variants' packed weights. Falls back to the default weight. */
async function orderWeightKg(lines: { variantId: string | null; quantity: number }[]): Promise<number> {
  const ids = lines.map((l) => l.variantId).filter((id): id is string => Boolean(id));
  const variants = await db.productVariant.findMany({ where: { id: { in: ids } }, select: { id: true, weightGrams: true } });
  const byId = new Map(variants.map((v) => [v.id, v.weightGrams]));
  return cartWeightKg(lines.map((l) => ({ weightGrams: l.variantId ? byId.get(l.variantId) ?? null : null, quantity: l.quantity })));
}

/** Paid or COD orders from the last two weeks that still have no AWB. Oldest first. */
export async function ordersAwaitingShipment(limit = 20) {
  return db.order.findMany({
    where: {
      status: { in: [...SHIPPABLE] },
      OR: [{ paymentStatus: "PAID" }, { paymentMethod: "COD" }],
      shipments: { none: { awb: { not: null } } },
      createdAt: { gt: new Date(Date.now() - 14 * 86400_000) },
    },
    orderBy: { createdAt: "asc" },
    take: limit,
    select: { id: true, orderNumber: true },
  });
}
