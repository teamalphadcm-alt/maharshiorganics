import { z } from "zod";
import { db } from "@/lib/server/db";
import { route, readBody, ok, errors, assertSameOrigin } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { audit } from "@/lib/server/audit";
import { getSetting } from "@/lib/server/settings";
import { settingSchemas, type SettingKey } from "@/lib/validators/admin";

const DEFAULTS: Record<SettingKey, unknown> = {
  shipping: { flatPaise: 0, freeAbovePaise: null, pickupPincode: null },
  payments: { codEnabled: false, codMaxPaise: 0 },
};

const putSchema = z.object({ key: z.enum(["shipping", "payments"]), value: z.unknown() });

/** Reads the configurable settings. Only keys on the allowlist are ever returned or written. */
export const GET = route(async () => {
  await requireRole("ADMIN");
  const entries = await Promise.all(
    (Object.keys(DEFAULTS) as SettingKey[]).map(async (key) => [key, await getSetting(key, DEFAULTS[key])] as const),
  );
  return ok(Object.fromEntries(entries));
});

/** Writes one setting after validating its shape. Restricted to super admins because it changes money flows. */
export const PUT = route(async (req) => {
  assertSameOrigin(req);
  const actor = await requireRole("SUPER_ADMIN");
  const { key, value } = await readBody(req, putSchema);
  const schema = settingSchemas[key as SettingKey];
  if (!schema) throw errors.badRequest("Unknown setting");
  const parsed = schema.parse(value);
  await db.websiteSetting.upsert({
    where: { key },
    create: { key, value: parsed },
    update: { value: parsed },
  });
  await audit({ actorId: actor.id, action: "setting.update", entity: "WebsiteSetting", entityId: key, meta: { value: parsed } });
  return ok({ key, value: parsed });
});
