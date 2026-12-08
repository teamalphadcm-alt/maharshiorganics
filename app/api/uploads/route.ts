import { route, created, assertSameOrigin, errors } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { uploadImage } from "@/lib/server/cloudinary";
import { audit } from "@/lib/server/audit";

const FOLDERS = new Set(["categories", "banners", "blog", "testimonials", "reviews"]);

/**
 * General image upload for admin content (category, banner, blog and review images).
 * Multipart fields: `file` (image) and `folder` (one of the allowed folder names).
 * The stored URL and public id are returned for use in the relevant record.
 */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  const actor = await requireRole("ADMIN");
  const form = await req.formData();
  const file = form.get("file");
  const folder = String(form.get("folder") ?? "");
  if (!(file instanceof File)) throw errors.badRequest("Attach an image in the 'file' field");
  if (!FOLDERS.has(folder)) throw errors.badRequest("Choose a valid upload folder");

  const uploaded = await uploadImage(Buffer.from(await file.arrayBuffer()), `maharshi/${folder}`);
  await audit({ actorId: actor.id, action: "upload.create", entity: "Upload", entityId: uploaded.publicId, meta: { folder } });
  return created(uploaded);
});
