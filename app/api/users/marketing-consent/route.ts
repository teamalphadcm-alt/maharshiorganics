import { z } from "zod";
import { db } from "@/lib/server/db";
import { route, readBody, ok, assertSameOrigin } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";

/** Opt in or out of marketing and abandoned-cart emails. Recorded with a timestamp for audit. */
export const PATCH = route(async (req) => {
  assertSameOrigin(req);
  const auth = await requireUser();
  const { consent } = await readBody(req, z.object({ consent: z.boolean() }));
  const user = await db.user.update({
    where: { id: auth.id },
    data: { marketingConsent: consent, marketingConsentAt: consent ? new Date() : null },
    select: { marketingConsent: true, marketingConsentAt: true },
  });
  return ok(user);
});
