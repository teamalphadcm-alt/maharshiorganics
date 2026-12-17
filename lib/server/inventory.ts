import "server-only";
import { db, type Tx } from "@/lib/server/db";
import { errors } from "@/lib/server/http";
import { notify } from "@/lib/server/mail";

export type StockLine = { variantId: string; quantity: number };

/**
 * Every stock change is a single conditional UPDATE. The WHERE clause does the check, so
 * two concurrent checkouts can never both take the last unit: one UPDATE matches and the
 * other matches zero rows. Nothing is read and then written separately.
 */

/** Holds stock for an unpaid checkout. Fails with 409 if any line cannot be covered. */
export async function reserveStock(tx: Tx, lines: StockLine[], reference: string): Promise<void> {
  for (const line of lines) {
    const updated = await tx.$queryRaw<{ id: string; stock: number; reservedStock: number; title: string }[]>`
      UPDATE "ProductVariant"
         SET "reservedStock" = "reservedStock" + ${line.quantity}, "version" = "version" + 1, "updatedAt" = now()
       WHERE id = ${line.variantId} AND "isActive" = true AND ("stock" - "reservedStock") >= ${line.quantity}
   RETURNING id, stock, "reservedStock", title`;
    if (updated.length === 0) {
      const v = await tx.productVariant.findUnique({ where: { id: line.variantId }, select: { title: true, stock: true, reservedStock: true, isActive: true } });
      const available = v ? Math.max(0, v.stock - v.reservedStock) : 0;
      throw errors.conflict(
        v && v.isActive && available > 0
          ? `Only ${available} left of ${v.title}. Please reduce the quantity.`
          : `${v?.title ?? "An item"} is no longer available in this quantity`,
      );
    }
    await tx.inventoryHistory.create({
      data: { variantId: line.variantId, change: line.quantity, stockAfter: updated[0].stock, reason: "RESERVE", reference },
    });
  }
}

/** Gives back held stock (failed or abandoned payment, or cancelled order before shipping). */
export async function releaseReservation(tx: Tx, lines: StockLine[], reference: string): Promise<void> {
  for (const line of lines) {
    const updated = await tx.$queryRaw<{ stock: number }[]>`
      UPDATE "ProductVariant"
         SET "reservedStock" = GREATEST("reservedStock" - ${line.quantity}, 0), "updatedAt" = now()
       WHERE id = ${line.variantId}
   RETURNING stock`;
    if (updated.length) {
      await tx.inventoryHistory.create({ data: { variantId: line.variantId, change: -line.quantity, stockAfter: updated[0].stock, reason: "RELEASE", reference } });
    }
  }
}

/** Converts held stock into a sale once payment is confirmed (or COD is placed). */
export async function commitSale(tx: Tx, lines: StockLine[], reference: string): Promise<string[]> {
  const lowIds: string[] = [];
  for (const line of lines) {
    const updated = await tx.$queryRaw<{ stock: number; reservedStock: number; lowStockThreshold: number }[]>`
      UPDATE "ProductVariant"
         SET "stock" = "stock" - ${line.quantity},
             "reservedStock" = GREATEST("reservedStock" - ${line.quantity}, 0),
             "updatedAt" = now()
       WHERE id = ${line.variantId} AND "stock" >= ${line.quantity}
   RETURNING stock, "reservedStock", "lowStockThreshold"`;
    if (updated.length === 0) throw errors.conflict("Stock changed while you were paying. Please contact us so we can help.");
    await tx.inventoryHistory.create({ data: { variantId: line.variantId, change: -line.quantity, stockAfter: updated[0].stock, reason: "SALE", reference } });
    if (updated[0].stock - updated[0].reservedStock <= updated[0].lowStockThreshold) lowIds.push(line.variantId);
  }
  return lowIds;
}

/** Admin: add stock (restock). */
export async function restock(variantId: string, quantity: number, actorId: string, note?: string) {
  return adjust(variantId, quantity, actorId, note, "RESTOCK");
}

/** Admin: change stock by a signed amount. Stock can never drop below what is reserved for checkouts. */
export async function adjust(variantId: string, delta: number, actorId: string, note?: string, reason: "ADJUSTMENT" | "RESTOCK" = "ADJUSTMENT") {
  return db.$transaction(async (tx) => {
    const rows = await tx.$queryRaw<{ stock: number; title: string }[]>`
      UPDATE "ProductVariant"
         SET "stock" = "stock" + ${delta}, "version" = "version" + 1, "updatedAt" = now()
       WHERE id = ${variantId} AND "stock" + ${delta} >= "reservedStock" AND "stock" + ${delta} >= 0
   RETURNING stock, title`;
    if (rows.length === 0) throw errors.conflict("This change would take stock below the quantity held for checkouts or below zero");
    const entry = await tx.inventoryHistory.create({
      data: { variantId, change: delta, stockAfter: rows[0].stock, reason, actorId, note: note?.slice(0, 300) },
    });
    return { stock: rows[0].stock, historyId: entry.id };
  });
}

/** Emails administrators about variants that have fallen to their low-stock threshold. */
export async function alertLowStock(variantIds: string[]): Promise<void> {
  if (variantIds.length === 0) return;
  const variants = await db.productVariant.findMany({ where: { id: { in: variantIds } }, include: { product: { select: { name: true } } } });
  const admins = await db.user.findMany({ where: { role: { in: ["ADMIN", "SUPER_ADMIN"] } }, select: { email: true } });
  for (const v of variants) {
    for (const admin of admins) {
      if (!admin.email) continue;
      await notify("low_stock_admin", admin.email, {
        productName: `${v.product.name} (${v.title})`,
        sku: v.sku,
        available: Math.max(0, v.stock - v.reservedStock),
      });
    }
  }
}
