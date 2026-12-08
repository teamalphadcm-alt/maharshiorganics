import { db } from "@/lib/server/db";
import { route, readQuery, ok, errors } from "@/lib/server/http";
import { verifyUnsubscribeToken } from "@/lib/server/unsubscribe";
import { z } from "zod";

/** One-click unsubscribe from the link in marketing emails. */
export const GET = route(async (req) => {
  const { token } = readQuery(req, z.object({ token: z.string().min(10).max(400) }));
  const email = verifyUnsubscribeToken(token);
  if (!email) throw errors.badRequest("This link is not valid");
  await db.newsletter.updateMany({ where: { email, unsubscribedAt: null }, data: { unsubscribedAt: new Date() } });
  return ok({ unsubscribed: true });
});
