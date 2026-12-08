import { db } from "@/lib/server/db";
import { route, ok } from "@/lib/server/http";
import { PUBLIC_SETTING_KEYS } from "@/lib/validators/content";

/** Storefront settings (announcement bar, footer, navigation, WhatsApp number). Other keys are never exposed. */
export const GET = route(async () => {
  const rows = await db.websiteSetting.findMany({ where: { key: { in: [...PUBLIC_SETTING_KEYS] } } });
  return ok(Object.fromEntries(rows.map((r) => [r.key, r.value])));
});
