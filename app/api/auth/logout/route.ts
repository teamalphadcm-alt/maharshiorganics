import { cookies } from "next/headers";
import { db } from "@/lib/server/db";
import { route, ok, assertSameOrigin } from "@/lib/server/http";
import { REFRESH_COOKIE, clearAuthCookies, hashToken } from "@/lib/server/auth";

export const POST = route(async (req) => {
  assertSameOrigin(req);
  const refresh = (await cookies()).get(REFRESH_COOKIE)?.value;
  if (refresh) {
    await db.userSession.updateMany({
      where: { refreshTokenHash: hashToken(refresh), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
  const res = ok({ loggedOut: true });
  clearAuthCookies(res);
  return res;
});
