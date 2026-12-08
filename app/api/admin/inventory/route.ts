import { z } from "zod";
import { db } from "@/lib/server/db";
import { route, readQuery, ok } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { availableQty } from "@/lib/server/products";

const querySchema = z.object({
  lowStockOnly: z.enum(["true", "false"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(50),
});

/** Stock levels per variant. `lowStockOnly=true` returns only variants at or below their threshold. */
export const GET = route(async (req) => {
  await requireRole("STAFF");
  const q = readQuery(req, querySchema);
  const variants = await db.productVariant.findMany({
    where: { isActive: true },
    orderBy: { updatedAt: "desc" },
    include: { product: { select: { id: true, name: true, slug: true } } },
  });
  const rows = variants
    .map((v) => ({
      variantId: v.id,
      productId: v.product.id,
      productName: v.product.name,
      title: v.title,
      sku: v.sku,
      stock: v.stock,
      reserved: v.reservedStock,
      available: availableQty(v),
      lowStockThreshold: v.lowStockThreshold,
      isLowStock: availableQty(v) <= v.lowStockThreshold,
      isOutOfStock: availableQty(v) === 0,
    }))
    .filter((r) => (q.lowStockOnly === "true" ? r.isLowStock : true));

  const start = (q.page - 1) * q.pageSize;
  return ok({ items: rows.slice(start, start + q.pageSize), total: rows.length, page: q.page, pageSize: q.pageSize });
});
