import { db } from "@/lib/server/db";
import { route, ok } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";

/** Staff and admin accounts. Customers are listed under /api/admin/customers. */
export const GET = route(async () => {
  await requireRole("SUPER_ADMIN");
  const users = await db.user.findMany({
    where: { role: { not: "CUSTOMER" } },
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, email: true, role: true, lastLoginAt: true, createdAt: true },
  });
  return ok({ users });
});
