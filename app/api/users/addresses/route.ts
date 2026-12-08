import { db } from "@/lib/server/db";
import { route, readBody, created, ok, assertSameOrigin } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { addressSchema } from "@/lib/validators/auth";

export const GET = route(async () => {
  const auth = await requireUser();
  const addresses = await db.userAddress.findMany({
    where: { userId: auth.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    take: 20,
  });
  return ok({ addresses });
});

export const POST = route(async (req) => {
  assertSameOrigin(req);
  const auth = await requireUser();
  const input = await readBody(req, addressSchema);

  const count = await db.userAddress.count({ where: { userId: auth.id } });
  if (count >= 10) return Response.json({ error: { code: "LIMIT", message: "You can save up to 10 addresses" } }, { status: 409 });

  const address = await db.$transaction(async (tx) => {
    const makeDefault = input.isDefault ?? count === 0;
    if (makeDefault) await tx.userAddress.updateMany({ where: { userId: auth.id }, data: { isDefault: false } });
    return tx.userAddress.create({ data: { ...input, isDefault: makeDefault, userId: auth.id } });
  });
  return created({ address });
});
