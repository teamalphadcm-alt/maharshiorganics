import { db } from "@/lib/server/db";
import { route, readBody, ok, assertSameOrigin, errors } from "@/lib/server/http";
import { hashPassword, issueSession, passwordPolicyError, requireUser, revokeAllSessions, setAuthCookies, verifyPassword } from "@/lib/server/auth";
import { changePasswordSchema } from "@/lib/validators/auth";

export const POST = route(async (req) => {
  assertSameOrigin(req);
  const auth = await requireUser();
  const input = await readBody(req, changePasswordSchema);

  const user = await db.user.findUniqueOrThrow({ where: { id: auth.id } });
  if (!(await verifyPassword(input.currentPassword, user.passwordHash))) {
    throw errors.badRequest("Your current password is incorrect");
  }
  const policy = passwordPolicyError(input.newPassword);
  if (policy) throw errors.badRequest(policy);
  if (input.currentPassword === input.newPassword) throw errors.badRequest("Choose a password you have not used here before");

  await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(input.newPassword) } });
  // Other devices are signed out; this one gets a fresh session.
  await revokeAllSessions(user.id);
  const session = await issueSession(user.id, { userAgent: req.headers.get("user-agent") ?? undefined });

  const res = ok({ message: "Password changed. Other devices have been signed out." });
  setAuthCookies(res, session.access, session.refresh);
  return res;
});
