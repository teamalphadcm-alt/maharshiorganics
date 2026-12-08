import { z } from "zod";
import { db } from "@/lib/server/db";
import { route, readBody, ok, noContent, assertSameOrigin, errors } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { audit } from "@/lib/server/audit";
import { destroyImage } from "@/lib/server/cloudinary";

const patchSchema = z.object({
  isPrimary: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(100).optional(),
  alt: z.string().trim().max(160).optional(),
});

async function ownImage(productId: string, imageId: string) {
  const img = await db.productImage.findFirst({ where: { id: imageId, productId } });
  if (!img) throw errors.notFound("Image");
  return img;
}

export const PATCH = route(async (req, ctx) => {
  assertSameOrigin(req);
  const actor = await requireRole("ADMIN");
  const { id, imageId } = await ctx.params;
  await ownImage(id, imageId);
  const input = await readBody(req, patchSchema);
  const image = await db.$transaction(async (tx) => {
    if (input.isPrimary) {
      await tx.productImage.updateMany({ where: { productId: id }, data: { isPrimary: false } });
    }
    return tx.productImage.update({ where: { id: imageId }, data: { ...input, ...(input.isPrimary ? { isPrimary: true } : {}) } });
  });
  await audit({ actorId: actor.id, action: "product.image.update", entity: "Product", entityId: id });
  return ok({ image });
});

/** Removes the image from Cloudinary, then from the database. If it was primary, the next image is promoted. */
export const DELETE = route(async (req, ctx) => {
  assertSameOrigin(req);
  const actor = await requireRole("ADMIN");
  const { id, imageId } = await ctx.params;
  const img = await ownImage(id, imageId);
  await destroyImage(img.publicId);
  await db.$transaction(async (tx) => {
    await tx.productImage.delete({ where: { id: imageId } });
    if (img.isPrimary) {
      const next = await tx.productImage.findFirst({ where: { productId: id }, orderBy: { sortOrder: "asc" } });
      if (next) await tx.productImage.update({ where: { id: next.id }, data: { isPrimary: true } });
    }
  });
  await audit({ actorId: actor.id, action: "product.image.delete", entity: "Product", entityId: id, meta: { publicId: img.publicId } });
  return noContent();
});
