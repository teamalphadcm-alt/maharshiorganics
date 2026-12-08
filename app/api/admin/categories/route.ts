import { db } from "@/lib/server/db";
import { route, readBody, ok, created, assertSameOrigin, errors } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { audit } from "@/lib/server/audit";
import { slugify, uniqueSlug } from "@/lib/server/slug";
import { categoryInputSchema } from "@/lib/validators/catalog";

/** Full category tree (including inactive) for the admin. */
export const GET = route(async () => {
  await requireRole("STAFF");
  const categories = await db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });
  return ok({ categories });
});

export const POST = route(async (req) => {
  assertSameOrigin(req);
  const actor = await requireRole("ADMIN");
  const input = await readBody(req, categoryInputSchema);
  if (input.parentId) {
    const parent = await db.category.findUnique({ where: { id: input.parentId }, select: { id: true } });
    if (!parent) throw errors.badRequest("Parent category does not exist");
  }
  const slug = await uniqueSlug(input.slug ?? slugify(input.name), async (s) => !!(await db.category.findUnique({ where: { slug: s }, select: { id: true } })));
  const category = await db.category.create({ data: { ...input, slug, parentId: input.parentId ?? null } });
  await audit({ actorId: actor.id, action: "category.create", entity: "Category", entityId: category.id, meta: { name: category.name } });
  return created({ category });
});
