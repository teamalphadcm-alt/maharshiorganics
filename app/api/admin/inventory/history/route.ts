import { z } from "zod";
import { db } from "@/lib/server/db";
import { route, readQuery, ok } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";

const querySchema = z.object({ variantId: z.string().cuid(), page: z.coerce.number().int().min(1).default(1), pageSize: z.coerce.number().int().min(1).max(100).default(50) });

/** Full stock ledger for one variant, newest first. */
export const GET = route(async (req) => {
  await requireRole("STAFF");
  const q = readQuery(req, querySchema);
  const [entries, total] = await Promise.all([
    db.inventoryHistory.findMany({ where: { variantId: q.variantId }, orderBy: { createdAt: "desc" }, skip: (q.page - 1) * q.pageSize, take: q.pageSize }),
    db.inventoryHistory.count({ where: { variantId: q.variantId } }),
  ]);
  return ok({ entries, total, page: q.page, pageSize: q.pageSize });
});
