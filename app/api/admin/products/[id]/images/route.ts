import { db } from "@/lib/server/db";
import { route, created, assertSameOrigin, errors, ok } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { audit } from "@/lib/server/audit";
import { uploadImage } from "@/lib/server/cloudinary";

/** Uploads one image (multipart field "file") and attaches it to the product. */
export const POST = route(async (req, ctx) => {
  assertSameOrigin(req);
  const actor = await requireRole("ADMIN");
  const { id } = await ctx.params;
  const product = await db.product.findFirst({ where: { id, deletedAt: null }, select: { id: true, name: true } });
  if (!product) throw errors.notFound("Product");

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) throw errors.badRequest("Attach an image in the 'file' field");
  const buf = Buffer.from(await file.arrayBuffer());
  const uploaded = await uploadImage(buf, `maharshi/products/${product.id}`);

  const count = await db.productImage.count({ where: { productId: id } });
  if (count >= 12) throw errors.conflict("A product can have up to 12 images");
  const isPrimary = count === 0 || form.get("isPrimary") === "true";
  const image = await db.$transaction(async (tx) => {
    if (isPrimary) await tx.productImage.updateMany({ where: { productId: id }, data: { isPrimary: false } });
    return tx.productImage.create({
      data: { productId: id, url: uploaded.url, publicId: uploaded.publicId, alt: String(form.get("alt") ?? product.name).slice(0, 160), sortOrder: count, isPrimary },
    });
  });

  await audit({ actorId: actor.id, action: "product.image.add", entity: "Product", entityId: id, meta: { publicId: uploaded.publicId } });
  return created({ image });
});

export const GET = route(async (_req, ctx) => {
  await requireRole("STAFF");
  const { id } = await ctx.params;
  const images = await db.productImage.findMany({ where: { productId: id }, orderBy: { sortOrder: "asc" } });
  return ok({ images });
});
