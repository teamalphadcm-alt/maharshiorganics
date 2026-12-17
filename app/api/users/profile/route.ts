import { db } from "@/lib/server/db";
import { route, readBody, ok, assertSameOrigin } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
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

/**
 * Permanently deletes the local account. Past orders stay with their snapshots and lose the account link.
 * The request must confirm by sending { confirm: "DELETE" }.
 */
export const DELETE = route(async (req) => {
  assertSameOrigin(req);
  const auth = await requireUser();
  await readBody(req, deleteAccountSchema);

  await db.user.delete({ where: { id: auth.id } });
  return ok({ deleted: true });
});
