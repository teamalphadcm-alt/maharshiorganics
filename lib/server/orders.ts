import "server-only";
import { randomBytes } from "crypto";
import { db, type Tx } from "@/lib/server/db";
import { errors, ApiError } from "@/lib/server/http";
import { reserveStock, releaseReservation, commitSale, alertLowStock, type StockLine } from "@/lib/server/inventory";
import { summarise, type LineInput, type PricedLine } from "@/lib/server/pricing";
import { cartLines, type CartCtx } from "@/lib/server/cart";
import { paymentConfig } from "@/lib/server/settings";
import { createRazorpayOrder, refundRazorpayPayment, razorpayKeyId } from "@/lib/server/razorpay";
import { notify } from "@/lib/server/mail";
import { logError } from "@/lib/server/log";
import { formatPaise } from "@/lib/server/money";
import type { OrderStatus, PaymentMethod, Prisma } from "@/lib/generated/prisma/client";

const RESERVATION_MINUTES = 30;
const PAYMENT_REUSE_MINUTES = 20;

export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["PACKED", "CANCELLED"],
  PACKED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["OUT_FOR_DELIVERY", "DELIVERED"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: ["RETURN_REQUESTED"],
  RETURN_REQUESTED: ["RETURNED", "DELIVERED"],
  RETURNED: [],
  CANCELLED: [],
  REFUNDED: [],
};

/** Orders can be cancelled until they have left the warehouse. */
const CANCELLABLE: OrderStatus[] = ["PENDING", "CONFIRMED", "PROCESSING", "PACKED"];
const CUSTOMER_CANCELLABLE: OrderStatus[] = ["PENDING", "CONFIRMED"];

export function generateOrderNumber(): string {
  const d = new Date();
  const stamp = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = randomBytes(4).toString("hex").toUpperCase();
  return `MO${stamp}-${rand}`;
}

export function generateInvoiceNumber(): string {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `INV-${stamp}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

type Address = { fullName: string; phone: string; line1: string; line2?: string; city: string; state: string; pincode: string; country: string };

export type CreateOrderInput = {
  ctx: CartCtx;
  userId?: string;
  customer: { name: string; email: string; phone: string };
  shippingAddress: Address;
  billingAddress?: Address;
  paymentMethod: PaymentMethod;
  deliveryInstructions?: string;
  couponCode?: string;
  idempotencyKey?: string;
};

/**
 * Creates an order from the cart. In one transaction it:
 *  1. re-prices every line from the database,
 *  2. reserves stock with conditional updates (409 if it cannot cover the quantity),
 *  3. writes the order, its item snapshots and the first status entry.
 * COD orders convert the reservation into a sale straight away. Razorpay orders hold stock for 30 minutes.
 */
export async function createOrder(input: CreateOrderInput) {
  if (input.idempotencyKey) {
    const existing = await db.order.findUnique({ where: { idempotencyKey: input.idempotencyKey }, include: { items: true } });
    if (existing) {
      // Keys are global, so only the same buyer may see the order a key produced.
      const sameBuyer = existing.userId === (input.userId ?? null) && existing.customerEmail === input.customer.email;
      if (!sameBuyer) throw errors.conflict("This checkout request was already used. Please start checkout again.");
      const payment = existing.paymentMethod === "RAZORPAY" && existing.paymentStatus !== "PAID" && existing.status !== "CANCELLED"
        ? await startRazorpayPayment(existing.id)
        : null;
      return { order: existing, payment, reused: true };
    }
  }

  const { cart, lines } = await cartLines(input.ctx);
  if (!cart || lines.length === 0) throw errors.unprocessable("Your cart is empty");

  const isCod = input.paymentMethod === "COD";
  // Shipping is priced here from the delivery address, never from anything the browser sent.
  const summary = await summarise(lines as LineInput[], input.couponCode ?? cart.couponCode ?? null, {
    userId: input.userId,
    email: input.customer.email,
    delivery: { pincode: input.shippingAddress.pincode, cod: isCod },
  });
  if (summary.issues.length) throw errors.unprocessable(summary.issues[0].message, { issues: summary.issues });
  if (input.couponCode && summary.couponMessage) throw errors.unprocessable(summary.couponMessage);

  if (isCod) {
    const cfg = await paymentConfig();
    if (!cfg.codEnabled) throw errors.unprocessable("Cash on delivery is not available right now");
    if (cfg.codMaxPaise > 0 && summary.totalPaise > cfg.codMaxPaise) throw errors.unprocessable("This order is too large for cash on delivery");
  }

  const orderNumber = generateOrderNumber();
  const stockLines: StockLine[] = summary.lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity }));
  const now = new Date();

  const order = await db.$transaction(async (tx) => {
    await reserveStock(tx, stockLines, orderNumber);

    const created = await tx.order.create({
      data: {
        orderNumber,
        userId: input.userId ?? null,
        status: isCod ? "CONFIRMED" : "PENDING",
        paymentMethod: input.paymentMethod,
        paymentStatus: "UNPAID",
        customerName: input.customer.name,
        customerEmail: input.customer.email,
        customerPhone: input.customer.phone,
        shippingAddress: input.shippingAddress as unknown as Prisma.InputJsonValue,
        billingAddress: (input.billingAddress ?? input.shippingAddress) as unknown as Prisma.InputJsonValue,
        deliveryInstructions: input.deliveryInstructions?.slice(0, 500),
        couponCode: summary.couponCode,
        cartId: cart.id,
        subtotalPaise: summary.subtotalPaise,
        discountPaise: summary.discountPaise,
        taxPaise: summary.taxPaise,
        shippingPaise: summary.shippingPaise,
        totalPaise: summary.totalPaise,
        reservationExpiresAt: isCod ? null : new Date(now.getTime() + RESERVATION_MINUTES * 60_000),
        stockReleased: false,
        idempotencyKey: input.idempotencyKey,
        items: {
          create: summary.lines.map((l: PricedLine) => ({
            productId: l.productId,
            variantId: l.variantId,
            productName: l.productName,
            sku: l.sku,
            variantTitle: l.variantTitle,
            unitPaise: l.unitPaise,
            taxRateBps: l.taxRateBps,
            quantity: l.quantity,
            discountPaise: l.discountPaise,
            taxPaise: l.taxPaise,
            lineTotalPaise: l.netPaise,
          })),
        },
      },
    });
    await tx.orderStatusHistory.create({ data: { orderId: created.id, toStatus: created.status, note: isCod ? "Cash on delivery order placed" : "Awaiting payment" } });

    let lowStockIds: string[] = [];
    if (isCod) {
      lowStockIds = await commitSale(tx, stockLines, orderNumber);
    }

    if (summary.couponCode) {
      const coupon = await tx.coupon.findUnique({ where: { code: summary.couponCode } });
      if (coupon) {
        const bumped = await tx.coupon.updateMany({
          where: { id: coupon.id, OR: [{ usageLimit: null }, { usedCount: { lt: coupon.usageLimit ?? 0 } }] },
          data: { usedCount: { increment: 1 } },
        });
        if (bumped.count === 0) throw errors.conflict("This offer has just run out. Please review your order.");
        await tx.couponUsage.create({ data: { couponId: coupon.id, userId: input.userId ?? null, orderId: created.id } });
      }
    }

    if (isCod) await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    return { created, lowStockIds };
  });

  if (isCod) {
    await notify("order_confirmation", input.customer.email, { name: input.customer.name, orderNumber, totalPaise: summary.totalPaise, itemsText: itemsText(summary.lines) }, input.userId);
    await alertLowStock(order.lowStockIds);
  }

  const payment = isCod ? null : await startRazorpayPayment(order.created.id);
  const full = await db.order.findUniqueOrThrow({ where: { id: order.created.id }, include: { items: true } });
  return { order: full, payment, reused: false };
}

export function itemsText(lines: { productName: string; variantTitle: string; quantity: number; netPaise: number }[]): string {
  return lines.map((l) => `${l.productName} (${l.variantTitle}) × ${l.quantity}: ${formatPaise(l.netPaise)}`).join("\n");
}

/** Stock lines for an existing order. Fails if a variant was removed, since its stock can no longer be held. */
async function orderStockLines(orderId: string): Promise<StockLine[]> {
  const items = await db.orderItem.findMany({ where: { orderId }, select: { variantId: true, quantity: true } });
  return items.map((i) => {
    if (!i.variantId) throw errors.conflict("An item in this order is no longer sold");
    return { variantId: i.variantId, quantity: i.quantity };
  });
}

/** Creates (or reuses) a Razorpay order for an order and returns what the browser needs to open checkout. */
export async function startRazorpayPayment(orderId: string) {
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order) throw errors.notFound("Order");
  if (order.paymentMethod !== "RAZORPAY") throw errors.unprocessable("This order is not paid online");
  if (order.paymentStatus === "PAID") throw errors.conflict("This order is already paid");
  // Cancelled orders (including expired holds) are never revived: the customer starts a new checkout.
  if (order.status === "CANCELLED") throw errors.conflict("This order has been cancelled. Please place a new order.");

  if (order.stockReleased) {
    // A payment failed earlier and its hold was released; hold the stock again before taking payment.
    const lines = await orderStockLines(orderId);
    await db.$transaction(async (tx) => {
      await reserveStock(tx, lines, order.orderNumber);
      await tx.order.update({
        where: { id: orderId },
        data: { stockReleased: false, reservationExpiresAt: new Date(Date.now() + RESERVATION_MINUTES * 60_000) },
      });
    });
  } else if (!order.reservationExpiresAt || order.reservationExpiresAt < new Date()) {
    await db.order.update({ where: { id: orderId }, data: { reservationExpiresAt: new Date(Date.now() + RESERVATION_MINUTES * 60_000) } });
  }

  const recent = await db.payment.findFirst({
    where: { orderId, status: "PENDING", createdAt: { gt: new Date(Date.now() - PAYMENT_REUSE_MINUTES * 60_000) } },
    orderBy: { createdAt: "desc" },
  });
  const rzOrderId = recent?.providerOrderId ?? (await createRazorpayOrder({ amountPaise: order.totalPaise, receipt: order.orderNumber, notes: { orderId } })).id;
  if (!recent) {
    await db.payment.create({ data: { orderId, providerOrderId: rzOrderId, amountPaise: order.totalPaise, status: "PENDING" } });
  }

  return {
    keyId: razorpayKeyId(),
    razorpayOrderId: rzOrderId,
    amountPaise: order.totalPaise,
    currency: "INR",
    orderId: order.id,
    orderNumber: order.orderNumber,
    prefill: { name: order.customerName, email: order.customerEmail, contact: order.customerPhone },
  };
}

/**
 * Records a captured payment. Safe to call more than once for the same payment (verify
 * endpoint plus webhook): the first call wins and later calls change nothing.
 */
export async function applyCapturedPayment(params: { providerOrderId: string; providerPaymentId: string; method?: string; amountPaise?: number }) {
  const payment = await db.payment.findUnique({ where: { providerOrderId: params.providerOrderId }, include: { order: true } });
  if (!payment) throw errors.notFound("Payment");
  if (payment.status === "PAID") return { alreadyProcessed: true as const, orderId: payment.orderId };
  // The amount must match what we charged. A mismatch is never marked as paid.
  if (params.amountPaise !== undefined && params.amountPaise !== payment.amountPaise) {
    throw errors.conflict("Payment amount does not match the order");
  }

  const order = payment.order;
  if (order.status === "CANCELLED") {
    // Paid after the order was cancelled or its hold expired: return the money rather than revive the order.
    await refundUnusablePayment(payment.id, order.id, params.providerPaymentId, order.totalPaise, "Order was no longer active when payment arrived");
    return { alreadyProcessed: false as const, orderId: order.id, refundedOversell: true };
  }

  const lines = await orderStockLines(order.id);
  let lowStockIds: string[] = [];
  try {
    lowStockIds = await db.$transaction(async (tx) => {
      const claimed = await tx.payment.updateMany({
        where: { id: payment.id, status: { not: "PAID" } },
        data: { status: "PAID", providerPaymentId: params.providerPaymentId, method: params.method },
      });
      if (claimed.count === 0) return [];

      if (order.stockReleased) {
        await reserveStock(tx, lines, order.orderNumber);
      }
      const lows = await commitSale(tx, lines, order.orderNumber);
      await tx.order.update({
        where: { id: order.id },
        data: { paymentStatus: "PAID", status: "CONFIRMED", stockReleased: false, reservationExpiresAt: null },
      });
      await tx.orderStatusHistory.create({ data: { orderId: order.id, fromStatus: order.status, toStatus: "CONFIRMED", note: "Payment received" } });
      await tx.invoice.upsert({
        where: { orderId: order.id },
        create: { orderId: order.id, invoiceNumber: generateInvoiceNumber() },
        update: {},
      });
      // Clear the cart the order came from (works for guest carts too).
      if (order.cartId) await tx.cartItem.deleteMany({ where: { cartId: order.cartId } });
      return lows;
    });
  } catch (err) {
    // Stock sold out while the customer was paying: the money is returned automatically.
    if (err instanceof ApiError && err.status === 409) {
      await refundUnusablePayment(payment.id, order.id, params.providerPaymentId, order.totalPaise, "Stock unavailable after payment");
      return { alreadyProcessed: false as const, orderId: order.id, refundedOversell: true };
    }
    throw err;
  }

  const full = await db.order.findUniqueOrThrow({ where: { id: order.id }, include: { items: true } });
  await notify("payment_confirmation", full.customerEmail, { name: full.customerName, orderNumber: full.orderNumber, totalPaise: full.totalPaise }, full.userId ?? undefined);
  await notify("order_confirmation", full.customerEmail, { name: full.customerName, orderNumber: full.orderNumber, totalPaise: full.totalPaise, itemsText: itemsText(full.items.map((i) => ({ productName: i.productName, variantTitle: i.variantTitle, quantity: i.quantity, netPaise: i.lineTotalPaise }))) }, full.userId ?? undefined);
  await alertLowStock(lowStockIds);
  return { alreadyProcessed: false as const, orderId: order.id };
}

/**
 * Money arrived for an order that cannot be fulfilled (sold out, or already cancelled). The payment
 * is recorded, the full amount is refunded, and the order is cancelled. If the refund call itself
 * fails the error is logged and the Refund row is left out, so an admin can refund it by hand.
 */
async function refundUnusablePayment(paymentId: string, orderId: string, providerPaymentId: string, amountPaise: number, reason: string) {
  await db.payment.update({ where: { id: paymentId }, data: { status: "PAID", providerPaymentId, failureReason: `${reason}; refund initiated` } });
  let refunded = true;
  try {
    const refund = await refundRazorpayPayment(providerPaymentId, amountPaise, { reason: "unfulfillable order", orderId });
    await db.refund.create({ data: { orderId, paymentId, providerRefundId: refund.id, amountPaise, reason, status: "PENDING" } });
  } catch (err) {
    refunded = false;
    logError("unusable-payment-refund", err);
  }
  await db.order.update({
    where: { id: orderId },
    data: { status: "CANCELLED", paymentStatus: refunded ? "REFUNDED" : "PAID", stockReleased: true },
  });
  await db.orderStatusHistory.create({
    data: { orderId, toStatus: "CANCELLED", note: refunded ? `${reason}. Refund initiated.` : `${reason}. Automatic refund failed; manual refund required.` },
  });
  const order = await db.order.findUniqueOrThrow({ where: { id: orderId } });
  await notify("payment_failure", order.customerEmail, { name: order.customerName, orderNumber: order.orderNumber }, order.userId ?? undefined);
}

export async function applyFailedPayment(params: { providerOrderId: string; reason?: string }) {
  const payment = await db.payment.findUnique({ where: { providerOrderId: params.providerOrderId }, include: { order: true } });
  if (!payment || payment.status === "PAID") return;
  const order = payment.order;
  const lines = await orderStockLines(order.id);
  await db.$transaction(async (tx) => {
    await tx.payment.update({ where: { id: payment.id }, data: { status: "FAILED", failureReason: params.reason?.slice(0, 300) } });
    await tx.order.update({ where: { id: order.id }, data: { paymentStatus: order.paymentStatus === "PAID" ? "PAID" : "FAILED" } });
    if (!order.stockReleased) {
      await releaseReservation(tx, lines, order.orderNumber);
      await tx.order.update({ where: { id: order.id }, data: { stockReleased: true } });
    }
  });
  await notify("payment_failure", order.customerEmail, { name: order.customerName, orderNumber: order.orderNumber }, order.userId ?? undefined);
}

/** Releases holds on Razorpay orders that were never paid within the reservation window. */
export async function releaseExpiredReservations(): Promise<number> {
  const expired = await db.order.findMany({
    where: {
      paymentMethod: "RAZORPAY",
      paymentStatus: { not: "PAID" },
      stockReleased: false,
      status: "PENDING",
      reservationExpiresAt: { lt: new Date() },
    },
    select: { id: true },
    take: 100,
  });
  for (const o of expired) {
    const lines = await orderStockLines(o.id);
    await db.$transaction(async (tx) => {
      const current = await tx.order.findUnique({ where: { id: o.id } });
      if (!current || current.stockReleased || current.paymentStatus === "PAID") return;
      await releaseReservation(tx, lines, current.orderNumber);
      await tx.order.update({ where: { id: o.id }, data: { stockReleased: true, status: "CANCELLED" } });
      await tx.orderStatusHistory.create({ data: { orderId: o.id, fromStatus: "PENDING", toStatus: "CANCELLED", note: "Payment not completed in time. Stock released." } });
      if (current.couponCode) {
        const usage = await tx.couponUsage.findUnique({ where: { orderId: o.id } });
        if (usage) {
          await tx.couponUsage.delete({ where: { orderId: o.id } });
          await tx.coupon.update({ where: { id: usage.couponId }, data: { usedCount: { decrement: 1 } } });
        }
      }
    });
  }
  return expired.length;
}

/** Moves an order to a new status after checking the transition is allowed. */
export async function transitionStatus(orderId: string, to: OrderStatus, actorId: string | null, note?: string) {
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order) throw errors.notFound("Order");
  if (to === "CANCELLED") return cancelOrder(orderId, { actorId, adminOverride: true, reason: note });
  if (to === "REFUNDED") throw errors.unprocessable("Refunds are processed from the refund action, not by changing status");
  if (!ORDER_TRANSITIONS[order.status].includes(to)) {
    throw errors.unprocessable(`An order cannot move from ${order.status.replace(/_/g, " ").toLowerCase()} to ${to.replace(/_/g, " ").toLowerCase()}`);
  }
  if (order.paymentMethod === "RAZORPAY" && order.paymentStatus !== "PAID") {
    throw errors.unprocessable("This order has not been paid yet");
  }
  const updated = await db.$transaction(async (tx) => {
    const u = await tx.order.update({ where: { id: orderId }, data: { status: to } });
    await tx.orderStatusHistory.create({ data: { orderId, fromStatus: order.status, toStatus: to, note: note?.slice(0, 300), actorId: actorId ?? undefined } });
    return u;
  });
  if (to === "DELIVERED") await notify("order_delivered", updated.customerEmail, { name: updated.customerName, orderNumber: updated.orderNumber }, updated.userId ?? undefined);
  if (to === "SHIPPED") {
    const shipment = await db.shipment.findFirst({ where: { orderId }, orderBy: { createdAt: "desc" } });
    await notify("order_shipped", updated.customerEmail, { name: updated.customerName, orderNumber: updated.orderNumber, awb: shipment?.awb ?? undefined, trackingUrl: shipment?.trackingUrl ?? undefined }, updated.userId ?? undefined);
  }
  return updated;
}

/**
 * Cancels an order. Stock is restored if it had been sold, or the hold is released if it had not.
 * A paid order is refunded in full. Customers may cancel only before the order is confirmed for dispatch.
 */
export async function cancelOrder(orderId: string, opts: { actorId: string | null; customerId?: string; adminOverride?: boolean; reason?: string }) {
  const order = await db.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) throw errors.notFound("Order");
  if (opts.customerId && order.userId !== opts.customerId) throw errors.notFound("Order");
  if (order.status === "CANCELLED") return order;

  const allowed = opts.adminOverride ? CANCELLABLE : CUSTOMER_CANCELLABLE;
  if (!allowed.includes(order.status)) throw errors.conflict("This order can no longer be cancelled online. Please contact us.");

  const committed = order.paymentMethod === "COD" ? order.status !== "PENDING" : order.paymentStatus === "PAID";
  const lines = order.items.filter((i) => i.variantId).map((i) => ({ variantId: i.variantId as string, quantity: i.quantity }));

  await db.$transaction(async (tx) => {
    await tx.order.update({ where: { id: orderId }, data: { status: "CANCELLED", stockReleased: true } });
    await tx.orderStatusHistory.create({ data: { orderId, fromStatus: order.status, toStatus: "CANCELLED", note: opts.reason?.slice(0, 300) ?? "Cancelled", actorId: opts.actorId ?? undefined } });
    if (committed) {
      // The sale already reduced stock, so cancelling puts the units back on the shelf.
      for (const l of lines) {
        const v = await tx.productVariant.update({
          where: { id: l.variantId },
          data: { stock: { increment: l.quantity }, version: { increment: 1 } },
          select: { stock: true },
        });
        await tx.inventoryHistory.create({
          data: { variantId: l.variantId, change: l.quantity, stockAfter: v.stock, reason: "RETURN", reference: order.orderNumber, actorId: opts.actorId ?? undefined, note: "Order cancelled" },
        });
      }
    } else if (!order.stockReleased) {
      await releaseReservation(tx, lines, order.orderNumber);
    }
    if (order.couponCode) {
      const usage = await tx.couponUsage.findUnique({ where: { orderId } });
      if (usage) {
        await tx.couponUsage.delete({ where: { orderId } });
        await tx.coupon.update({ where: { id: usage.couponId }, data: { usedCount: { decrement: 1 } } });
      }
    }
  });

  if (order.paymentStatus === "PAID") {
    // If this fails the order stays cancelled and the error is logged; an admin must refund it from the order page.
    await refundOrder(orderId, { reason: "Order cancelled" }).catch((err) => logError("cancel-refund", err));
  }
  const updated = await db.order.findUniqueOrThrow({ where: { id: orderId } });
  await notify("order_cancelled", updated.customerEmail, { name: updated.customerName, orderNumber: updated.orderNumber }, updated.userId ?? undefined);
  return updated;
}

/** Refunds part or all of a paid order through Razorpay. Records a Refund row for the webhook to confirm. */
export async function refundOrder(orderId: string, opts: { amountPaise?: number; reason?: string }) {
  const order = await db.order.findUnique({ where: { id: orderId }, include: { payments: true, refunds: true } });
  if (!order) throw errors.notFound("Order");
  const payment = order.payments.find((p) => p.status === "PAID" && p.providerPaymentId);
  if (!payment?.providerPaymentId) throw errors.conflict("This order has no captured payment to refund");

  const alreadyRefunded = order.refunds.filter((r) => r.status !== "FAILED").reduce((s, r) => s + r.amountPaise, 0);
  const refundable = order.totalPaise - alreadyRefunded;
  const amount = opts.amountPaise ?? refundable;
  if (amount <= 0 || amount > refundable) throw errors.unprocessable(`Refundable amount is ${formatPaise(refundable)}`);

  const refund = await refundRazorpayPayment(payment.providerPaymentId, amount, { orderId, reason: opts.reason ?? "" });
  const row = await db.refund.create({
    data: { orderId, paymentId: payment.id, providerRefundId: refund.id, amountPaise: amount, reason: opts.reason?.slice(0, 300), status: "PENDING" },
  });
  const full = amount === refundable;
  await db.order.update({ where: { id: orderId }, data: { paymentStatus: full ? "REFUNDED" : "PARTIALLY_REFUNDED" } });
  await db.payment.update({ where: { id: payment.id }, data: { status: full ? "REFUNDED" : "PARTIALLY_REFUNDED" } });
  await notify("refund_confirmation", order.customerEmail, { name: order.customerName, orderNumber: order.orderNumber, amountPaise: amount }, order.userId ?? undefined);
  return row;
}
