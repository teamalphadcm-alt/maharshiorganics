import { route, ok, assertSameOrigin } from "@/lib/server/http";
import { requireUser, revokeAllSessions, clearAuthCookies } from "@/lib/server/auth";

export const POST = route(async (req) => {
  assertSameOrigin(req);
  const user = await requireUser();
  await revokeAllSessions(user.id);
  const res = ok({ loggedOutEverywhere: true });
  clearAuthCookies(res);
  return res;
});
