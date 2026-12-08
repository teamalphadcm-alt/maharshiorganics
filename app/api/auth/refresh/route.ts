import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { route, ok, assertSameOrigin, clientIp, errors, ApiError } from "@/lib/server/http";
import { REFRESH_COOKIE, rotateRefreshToken, setAuthCookies, clearAuthCookies } from "@/lib/server/auth";
import { consumeRateLimit } from "@/lib/server/rate-limit";
import { publicUser } from "@/lib/server/users";
import { db } from "@/lib/server/db";

export const POST = route(async (req) => {
  assertSameOrigin(req);
  await consumeRateLimit(`refresh:ip:${clientIp(req) ?? "unknown"}`, 120, 900);

  const refresh = (await cookies()).get(REFRESH_COOKIE)?.value;
  if (!refresh) throw errors.unauthorized("Please sign in to continue");

  try {
    const session = await rotateRefreshToken(refresh, {
      userAgent: req.headers.get("user-agent") ?? undefined,
      ip: clientIp(req),
    });
    const user = await db.user.findUniqueOrThrow({ where: { id: session.user.id } });
    const res = ok({ user: publicUser(user) });
    setAuthCookies(res, session.access, session.refresh);
    return res;
  } catch (err) {
    // Expired, revoked or reused token: clear the cookies so the browser stops retrying.
    if (err instanceof ApiError && err.status === 401) {
      const res = NextResponse.json({ error: { code: err.code, message: err.message } }, { status: 401 });
      clearAuthCookies(res);
      return res;
    }
    throw err;
  }
});
