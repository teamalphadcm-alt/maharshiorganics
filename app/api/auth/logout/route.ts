import { cookies } from "next/headers";
import { route, ok, assertSameOrigin } from "@/lib/server/http";
import { clearSessionCookie, revokeSession, SESSION_COOKIE } from "@/lib/server/auth";

/** Ends the current session on the server and clears the cookie. */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (token) await revokeSession(token);
  const res = ok({ signedOut: true });
  clearSessionCookie(res);
  return res;
});
