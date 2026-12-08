import { db } from "@/lib/server/db";
import { route, ok } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";

/** Active sessions for the signed-in account, so users can see and end devices. */
export const GET = route(async () => {
  const auth = await requireUser();
  const sessions = await db.userSession.findMany({
    where: { userId: auth.id, revokedAt: null, expiresAt: { gt: new Date() } },
    select: { id: true, userAgent: true, ipAddress: true, createdAt: true, expiresAt: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return ok({ sessions: sessions.map((s) => ({ ...s, current: s.id === auth.sessionId })) });
});
