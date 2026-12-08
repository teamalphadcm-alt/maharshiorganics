import { route, readBody, readQuery, ok, created, assertSameOrigin } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { audit } from "@/lib/server/audit";
import { pagedQuery } from "@/lib/validators/admin";
import { assertCmsType, cmsCreateSchema, cmsDelegate, cmsOrderBy, toDates } from "@/lib/server/cms";

type Ctx = { params: Promise<{ type: string }> };

export const GET = route(async (req, ctx) => {
  await requireRole("STAFF");
  const type = assertCmsType((await ctx.params).type);
  const q = readQuery(req, pagedQuery);
  const items = await cmsDelegate(type).findMany({ skip: (q.page - 1) * 50, take: 50, orderBy: cmsOrderBy[type] });
  return ok({ items });
});

export const POST = route(async (req, ctx) => {
  assertSameOrigin(req);
  const actor = await requireRole("ADMIN");
  const type = assertCmsType((await ctx.params).type);
  const input = await readBody(req, cmsCreateSchema(type));
  const item = await cmsDelegate(type).create({ data: toDates(input as Record<string, unknown>) });
  await audit({ actorId: actor.id, action: "cms.create", entity: type });
  return created({ item });
});
