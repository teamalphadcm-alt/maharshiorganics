import "server-only";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { requireEnv } from "@/lib/server/env";
import { errors } from "@/lib/server/http";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function configure(): typeof cloudinary {
  cloudinary.config({
    cloud_name: requireEnv("CLOUDINARY_CLOUD_NAME"),
    api_key: requireEnv("CLOUDINARY_API_KEY"),
    api_secret: requireEnv("CLOUDINARY_API_SECRET"),
    secure: true,
  });
  return cloudinary;
}

/** Recognises JPEG, PNG and WebP by their file signatures, ignoring whatever the client claims. */
export function detectImageType(buf: Buffer): "jpeg" | "png" | "webp" | null {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpeg";
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.length > 12 && buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return "webp";
  return null;
}

export async function uploadImage(buf: Buffer, folder: string): Promise<{ url: string; publicId: string; width: number; height: number }> {
  if (buf.length > MAX_IMAGE_BYTES) throw errors.badRequest("Image must be 5 MB or smaller");
  if (!detectImageType(buf)) throw errors.badRequest("Upload a JPEG, PNG or WebP image");

  const api = configure();
  const result = await new Promise<UploadApiResponse>((resolve, reject) => {
    const stream = api.uploader.upload_stream(
      { folder, resource_type: "image", unique_filename: true, overwrite: false, use_filename: false },
      (err, res) => (err || !res ? reject(err ?? new Error("Upload failed")) : resolve(res)),
    );
    stream.end(buf);
  });
  return { url: result.secure_url, publicId: result.public_id, width: result.width, height: result.height };
}

export async function destroyImage(publicId: string): Promise<void> {
  await configure().uploader.destroy(publicId, { resource_type: "image", invalidate: true });
}

/** Delivery URL with automatic format (WebP/AVIF where supported) and quality, resized to `width`. */
export function optimizedUrl(publicId: string, width = 1200): string {
  return configure().url(publicId, { secure: true, width, crop: "limit", fetch_format: "auto", quality: "auto" });
}

/** Square thumbnail for product cards and admin lists. */
export function thumbnailUrl(publicId: string, size = 400): string {
  return configure().url(publicId, { secure: true, width: size, height: size, crop: "fill", gravity: "auto", fetch_format: "auto", quality: "auto" });
}

/** Signed parameters for direct browser uploads. The API secret never leaves the server. */
export function uploadSignature(folder: string): { timestamp: number; signature: string; apiKey: string; cloudName: string; folder: string } {
  const api = configure();
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = api.utils.api_sign_request({ timestamp, folder }, requireEnv("CLOUDINARY_API_SECRET"));
  return { timestamp, signature, apiKey: requireEnv("CLOUDINARY_API_KEY"), cloudName: requireEnv("CLOUDINARY_CLOUD_NAME"), folder };
}
