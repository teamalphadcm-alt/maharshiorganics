import { route, readBody, ok, noContent, assertSameOrigin } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { audit } from "@/lib/server/audit";
import { assertCmsType, cmsDelegate, cmsPatchSchema, toDates } from "@/lib/server/cms";

export const PATCH = route(async (req, ctx) => {
  assertSameOrigin(req);
  const actor = await requireRole("ADMIN");
  const { type: rawType, id } = await ctx.params;
  const type = assertCmsType(rawType);
  const input = await readBody(req, cmsPatchSchema(type));
  const item = await cmsDelegate(type).update({ where: { id }, data: toDates(input) });
  await audit({ actorId: actor.id, action: "cms.update", entity: type, entityId: id });
  return ok({ item });
});

export const DELETE = route(async (req, ctx) => {
  assertSameOrigin(req);
  const actor = await requireRole("ADMIN");
  const { type: rawType, id } = await ctx.params;
  const type = assertCmsType(rawType);
  await cmsDelegate(type).delete({ where: { id } });
  await audit({ actorId: actor.id, action: "cms.delete", entity: type, entityId: id });
  return noContent();
});
