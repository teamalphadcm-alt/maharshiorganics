import "server-only";
import type { z } from "zod";
import { db } from "@/lib/server/db";
import { errors } from "@/lib/server/http";
import { cmsSchemas, type CmsType } from "@/lib/validators/content";

/** Minimal shape shared by the CMS tables, so one admin handler can serve them all. */
export type CmsDelegate = {
  findMany(args: { orderBy?: unknown; skip?: number; take?: number }): Promise<unknown[]>;
  create(args: { data: Record<string, unknown> }): Promise<unknown>;
  update(args: { where: { id: string }; data: Record<string, unknown> }): Promise<unknown>;
  delete(args: { where: { id: string } }): Promise<unknown>;
};

/**
 * Each CMS type's Prisma model. Resolved per call, not at import time, so the database client is
 * never touched while Next.js collects route metadata during the build.
 */
export function cmsDelegate(type: CmsType): CmsDelegate {
  switch (type) {
    case "pages":
      return db.cmsPage as unknown as CmsDelegate;
    case "banners":
      return db.banner as unknown as CmsDelegate;
    case "blog":
      return db.blogPost as unknown as CmsDelegate;
    case "faqs":
      return db.faqItem as unknown as CmsDelegate;
    case "testimonials":
      return db.testimonial as unknown as CmsDelegate;
  }
}

/** Default list order per type. Not every table has createdAt, so each gets a sort it actually has. */
export const cmsOrderBy: Record<CmsType, Record<string, "asc" | "desc">> = {
  pages: { slug: "asc" },
  banners: { sortOrder: "asc" },
  blog: { createdAt: "desc" },
  faqs: { sortOrder: "asc" },
  testimonials: { sortOrder: "asc" },
};

export function cmsCreateSchema(type: CmsType): z.ZodType<Record<string, unknown>> {
  return cmsSchemas[type] as unknown as z.ZodType<Record<string, unknown>>;
}

/** Partial schema for PATCH. Every key stays optional so a single field can change. */
export function cmsPatchSchema(type: CmsType): z.ZodType<Record<string, unknown>> {
  return (cmsSchemas[type] as unknown as { partial(): z.ZodType<Record<string, unknown>> }).partial();
}

export function assertCmsType(value: string): CmsType {
  if (!(value in cmsSchemas)) throw errors.notFound("Content type");
  return value as CmsType;
}

/** Turns ISO date strings into Date values for Prisma. */
export function toDates(data: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) {
    out[k] = (k === "startsAt" || k === "endsAt") && typeof v === "string" ? new Date(v) : v;
  }
  return out;
}
