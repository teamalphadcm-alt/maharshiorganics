import { db } from "@/lib/server/db";
import { route, readBody, ok, assertSameOrigin, errors } from "@/lib/server/http";
import { requireUser, verifyPassword, clearAuthCookies } from "@/lib/server/auth";
import { publicUser } from "@/lib/server/users";
import { deleteAccountSchema, updateProfileSchema } from "@/lib/validators/auth";

export const GET = route(async () => {
  const auth = await requireUser();
  const user = await db.user.findUniqueOrThrow({ where: { id: auth.id } });
  return ok({ user: publicUser(user) });
});

export const PATCH = route(async (req) => {
  assertSameOrigin(req);
  const auth = await requireUser();
  const input = await readBody(req, updateProfileSchema);
  const user = await db.user.update({
    where: { id: auth.id },
    data: { name: input.name, phone: input.phone },
  });
  return ok({ user: publicUser(user) });
});

/** Permanently deletes the account. Past orders stay with their snapshots and lose the account link. */
export const DELETE = route(async (req) => {
  assertSameOrigin(req);
  const auth = await requireUser();
  const input = await readBody(req, deleteAccountSchema);
  const user = await db.user.findUniqueOrThrow({ where: { id: auth.id } });
  if (!(await verifyPassword(input.password, user.passwordHash))) throw errors.badRequest("Your password is incorrect");

  await db.user.delete({ where: { id: user.id } });
  const res = ok({ deleted: true });
  clearAuthCookies(res);
  return res;
});
