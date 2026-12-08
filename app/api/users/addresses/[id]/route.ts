import { db } from "@/lib/server/db";
import { route, readBody, ok, noContent, assertSameOrigin, errors } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { addressPatchSchema } from "@/lib/validators/auth";

async function ownAddress(userId: string, id: string) {
  const address = await db.userAddress.findFirst({ where: { id, userId } });
  if (!address) throw errors.notFound("Address");
  return address;
}

export const PATCH = route(async (req, ctx) => {
  assertSameOrigin(req);
  const auth = await requireUser();
  const { id } = await ctx.params;
  await ownAddress(auth.id, id);
  const input = await readBody(req, addressPatchSchema);

  const address = await db.$transaction(async (tx) => {
    if (input.isDefault) await tx.userAddress.updateMany({ where: { userId: auth.id }, data: { isDefault: false } });
    return tx.userAddress.update({ where: { id }, data: input });
  });
  return ok({ address });
});

export const DELETE = route(async (req, ctx) => {
  assertSameOrigin(req);
  const auth = await requireUser();
  const { id } = await ctx.params;
  const address = await ownAddress(auth.id, id);
  await db.userAddress.delete({ where: { id } });
  if (address.isDefault) {
    const next = await db.userAddress.findFirst({ where: { userId: auth.id }, orderBy: { createdAt: "desc" } });
    if (next) await db.userAddress.update({ where: { id: next.id }, data: { isDefault: true } });
  }
  return noContent();
});
