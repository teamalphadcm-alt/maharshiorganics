import { db } from "@/lib/server/db";
import { route, readBody, ok, noContent, assertSameOrigin, errors } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { audit } from "@/lib/server/audit";
import { categoryInputSchema } from "@/lib/validators/catalog";
import { destroyImage } from "@/lib/server/cloudinary";

/** Walks up from `parentId`. Refuses a parent that is the category itself or one of its descendants. */
async function wouldCreateCycle(categoryId: string, parentId: string): Promise<boolean> {
  let cursor: string | null = parentId;
  for (let depth = 0; cursor && depth < 20; depth++) {
    if (cursor === categoryId) return true;
    const row: { parentId: string | null } | null = await db.category.findUnique({ where: { id: cursor }, select: { parentId: true } });
    cursor = row?.parentId ?? null;
  }
  return false;
}

export const PATCH = route(async (req, ctx) => {
  assertSameOrigin(req);
  const actor = await requireRole("ADMIN");
  const { id } = await ctx.params;
  const existing = await db.category.findUnique({ where: { id } });
  if (!existing) throw errors.notFound("Category");
  const input = await readBody(req, categoryInputSchema.partial());

  if (input.parentId) {
    if (await wouldCreateCycle(id, input.parentId)) throw errors.unprocessable("A category cannot be placed under itself or its subcategories");
  }
  if (input.slug && input.slug !== existing.slug) {
    const taken = await db.category.findUnique({ where: { slug: input.slug }, select: { id: true } });
    if (taken) throw errors.conflict("That slug is already in use");
  }
  // Replacing the image removes the old one from Cloudinary so it does not linger.
  if (input.imagePublicId && existing.imagePublicId && input.imagePublicId !== existing.imagePublicId) {
    await destroyImage(existing.imagePublicId).catch(() => undefined);
  }

  const category = await db.category.update({ where: { id }, data: input });
  await audit({ actorId: actor.id, action: "category.update", entity: "Category", entityId: id, meta: { fields: Object.keys(input) } });
  return ok({ category });
});

export const DELETE = route(async (req, ctx) => {
  assertSameOrigin(req);
  const actor = await requireRole("ADMIN");
  const { id } = await ctx.params;
  const children = await db.category.count({ where: { parentId: id } });
  if (children > 0) throw errors.conflict("Move or delete the subcategories first");
  const existing = await db.category.findUnique({ where: { id }, select: { imagePublicId: true } });
  if (!existing) throw errors.notFound("Category");
  await db.category.delete({ where: { id } }); // products keep existing with categoryId cleared
  if (existing.imagePublicId) await destroyImage(existing.imagePublicId).catch(() => undefined);
  await audit({ actorId: actor.id, action: "category.delete", entity: "Category", entityId: id });
  return noContent();
});
