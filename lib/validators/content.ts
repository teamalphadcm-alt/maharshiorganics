import { z } from "zod";

export const reviewBodySchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional(),
  body: z.string().trim().min(10).max(2000),
});

export const reviewPatchSchema = reviewBodySchema.partial();

export const reportSchema = z.object({
  reason: z.string().trim().min(3).max(300),
});

export const reviewModerationSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED", "PENDING"]),
});

export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(160),
  source: z.string().trim().max(40).optional(),
});

const slug = z.string().trim().min(1).max(120).regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens");
const isoDateTime = z.iso.datetime().optional();

export const cmsSchemas = {
  pages: z.object({
    slug,
    title: z.string().trim().min(1).max(200),
    body: z.string().min(1).max(100_000),
    seoTitle: z.string().trim().max(70).optional(),
    seoDescription: z.string().trim().max(170).optional(),
  }),
  banners: z.object({
    title: z.string().trim().min(1).max(160),
    subtitle: z.string().trim().max(300).optional(),
    imageUrl: z.url().max(2000),
    imagePublicId: z.string().max(200).optional(),
    linkUrl: z.string().trim().max(2000).optional(),
    placement: z.string().trim().min(1).max(60).default("home-hero"),
    sortOrder: z.number().int().min(0).max(1000).default(0),
    isActive: z.boolean().default(true),
    startsAt: isoDateTime,
    endsAt: isoDateTime,
  }),
  blog: z.object({
    slug,
    title: z.string().trim().min(1).max(200),
    excerpt: z.string().trim().max(300).optional(),
    body: z.string().min(1).max(100_000),
    coverUrl: z.url().max(2000).optional(),
    seoTitle: z.string().trim().max(70).optional(),
    seoDescription: z.string().trim().max(170).optional(),
    isPublished: z.boolean().default(false),
  }),
  faqs: z.object({
    group: z.string().trim().min(1).max(60).default("General"),
    question: z.string().trim().min(3).max(300),
    answer: z.string().trim().min(3).max(2000),
    sortOrder: z.number().int().min(0).max(1000).default(0),
    isActive: z.boolean().default(true),
  }),
  testimonials: z.object({
    quote: z.string().trim().min(10).max(600),
    authorName: z.string().trim().min(2).max(80),
    authorPlace: z.string().trim().max(80).optional(),
    isApproved: z.boolean().default(false),
    sortOrder: z.number().int().min(0).max(1000).default(0),
  }),
} as const;

export type CmsType = keyof typeof cmsSchemas;
export const CMS_TYPES = Object.keys(cmsSchemas) as CmsType[];

/** Settings the storefront may read without signing in. Anything else stays private. */
export const PUBLIC_SETTING_KEYS = ["announcements", "footer", "nav", "whatsapp"] as const;
