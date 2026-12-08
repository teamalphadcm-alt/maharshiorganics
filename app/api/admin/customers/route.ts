import { db } from "@/lib/server/db";
import { route, readQuery, ok } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { pagedQuery } from "@/lib/validators/admin";

export const GET = route(async (req) => {
  await requireRole("STAFF");
  const q = readQuery(req, pagedQuery);
  const customers = await db.user.findMany({
    where: {
      role: "CUSTOMER",
      ...(q.q ? { OR: [{ email: { contains: q.q, mode: "insensitive" } }, { name: { contains: q.q, mode: "insensitive" } }] } : {}),
    },
    orderBy: { createdAt: "desc" },
    skip: (q.page - 1) * 25,
    take: 25,
    select: { id: true, name: true, email: true, phone: true, emailVerifiedAt: true, createdAt: true, _count: { select: { orders: true } } },
  });
  return ok({ customers });
});
