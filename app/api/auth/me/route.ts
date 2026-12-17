import { db } from "@/lib/server/db";
import { route, ok } from "@/lib/server/http";
import { getAuthUser } from "@/lib/server/auth";
import { publicUser } from "@/lib/server/users";

/** Who is signed in, for the header and account pages. Answers `user: null` when nobody is. */
export const GET = route(async () => {
  const auth = await getAuthUser();
  if (!auth) return ok({ user: null });
  const user = await db.user.findUnique({
    where: { id: auth.id },
    select: { id: true, email: true, name: true, phone: true, role: true, emailVerifiedAt: true, createdAt: true },
  });
  return ok({ user: user ? publicUser(user) : null });
});
