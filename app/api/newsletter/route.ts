import { db } from "@/lib/server/db";
import { route, readBody, ok, assertSameOrigin, clientIp } from "@/lib/server/http";
import { consumeRateLimit } from "@/lib/server/rate-limit";
import { newsletterSchema } from "@/lib/validators/content";

/**
 * Newsletter sign-up. The reply is the same whether or not the address was already subscribed,
 * so the endpoint cannot be used to discover subscribers.
 */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  await consumeRateLimit(`newsletter:${clientIp(req) ?? "unknown"}`, 10, 3600);
  const { email, source } = await readBody(req, newsletterSchema);

  await db.newsletter.upsert({
    where: { email },
    create: { email, source },
    update: { unsubscribedAt: null, source: source ?? undefined },
  });
  return ok({ subscribed: true });
});
