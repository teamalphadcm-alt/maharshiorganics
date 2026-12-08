import { db } from "@/lib/server/db";
import { route, readBody, ok, errors, assertSameOrigin } from "@/lib/server/http";
import { requireRole, revokeAllSessions } from "@/lib/server/auth";
import { audit } from "@/lib/server/audit";
import { roleSchema } from "@/lib/validators/admin";

/**
 * Changes a user's role. Super admins only. Super admins cannot change their own role, and
 * the target's sessions are revoked so the new role takes effect at once.
 */
export const PATCH = route(async (req, ctx) => {
  assertSameOrigin(req);
  const actor = await requireRole("SUPER_ADMIN");
  const { id } = await ctx.params;
  const { role } = await readBody(req, roleSchema);
  if (id === actor.id) throw errors.forbidden("You cannot change your own role");

  const target = await db.user.findUnique({ where: { id }, select: { id: true, role: true } });
  if (!target) throw errors.notFound("User");
  if (target.role === "SUPER_ADMIN") throw errors.forbidden("Super admin roles cannot be changed here");

  const updated = await db.user.update({
    where: { id },
    data: { role, tokenVersion: { increment: 1 } },
    select: { id: true, email: true, role: true },
  });
  await revokeAllSessions(id);
  await audit({ actorId: actor.id, action: "user.role", entity: "User", entityId: id, meta: { from: target.role, to: role } });
  return ok({ user: updated });
});
