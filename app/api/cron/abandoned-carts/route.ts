import { timingSafeEqual } from "crypto";
import { db } from "@/lib/server/db";
import { route, ok, errors } from "@/lib/server/http";
import { requireEnv, siteUrl } from "@/lib/server/env";
import { notify } from "@/lib/server/mail";

const IDLE_MS = 24 * 3600_000; // cart untouched for a day
const REMINDER_GAP_MS = 7 * 86400_000; // at most one reminder a week per cart
const BATCH = 200;

/**
 * Scheduled job (daily). Emails a reminder to signed-in customers who gave marketing consent and
 * left items in their cart. Guests are never emailed: there is no consent record for them.
 * Requires `Authorization: Bearer <CRON_SECRET>`.
 */
export const GET = route(async (req) => {
  const secret = requireEnv("CRON_SECRET");
  const given = Buffer.from(req.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) throw errors.forbidden();

  const now = Date.now();
  const carts = await db.cart.findMany({
    where: {
      userId: { not: null },
      updatedAt: { lt: new Date(now - IDLE_MS) },
      items: { some: {} },
      OR: [{ reminderSentAt: null }, { reminderSentAt: { lt: new Date(now - REMINDER_GAP_MS) } }],
      user: { marketingConsent: true, role: "CUSTOMER" },
    },
    take: BATCH,
    include: { user: { select: { id: true, name: true, email: true } } },
  });

  let sent = 0;
  for (const cart of carts) {
    if (!cart.user) continue;
    if (!cart.user.email) continue; // WhatsApp-only accounts have no email to remind
    // Claim the reminder first so a retried job cannot email the same cart twice.
    const claimed = await db.cart.updateMany({
      where: { id: cart.id, OR: [{ reminderSentAt: null }, { reminderSentAt: { lt: new Date(now - REMINDER_GAP_MS) } }] },
      data: { reminderSentAt: new Date() },
    });
    if (claimed.count === 0) continue;
    await notify("abandoned_cart", cart.user.email, { name: cart.user.name, resumeUrl: `${siteUrl()}/cart` }, cart.user.id);
    sent++;
  }
  return ok({ considered: carts.length, sent });
});
