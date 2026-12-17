import { z } from "zod";

const paise = z.number().int("Amount must be in whole paise").min(0).max(100_000_000);
const bps = z.number().int().min(0).max(3000);

export const variantInputSchema = z.object({
  sku: z.string().trim().min(2).max(64).regex(/^[A-Za-z0-9-_.]+$/, "SKU may use letters, numbers, - _ ."),
  title: z.string().trim().min(1).max(120),
  size: z.string().trim().max(40).optional(),
  color: z.string().trim().max(40).optional(),
  material: z.string().trim().max(60).optional(),
  pricePaise: paise.optional(),
  salePricePaise: paise.optional(),
  weightGrams: z.number().int().min(1).max(100_000).optional(),
  stock: z.number().int().min(0).max(1_000_000).default(0),
  lowStockThreshold: z.number().int().min(0).max(10_000).default(5),
  isDefault: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export const productBaseSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(90).regex(/^[a-z0-9-]+$/).optional(),
  sku: z.string().trim().min(2).max(64).regex(/^[A-Za-z0-9-_.]+$/, "SKU may use letters, numbers, - _ ."),
  shortDescription: z.string().trim().max(300).optional(),
  description: z.string().max(10_000).optional(),
  pricePaise: paise.refine((v) => v > 0, "Price must be greater than zero"),
  salePricePaise: paise.optional(),
  taxRateBps: bps.default(500),
  status: z.enum(["DRAFT", "ACTIVE", "INACTIVE"]).default("DRAFT"),
  isFeatured: z.boolean().default(false),
  isBestseller: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  categoryId: z.string().cuid().nullish(),
  seoTitle: z.string().trim().max(70).optional(),
  seoDescription: z.string().trim().max(170).optional(),
  attributes: z.array(z.object({ name: z.string().trim().min(1).max(60), value: z.string().trim().min(1).max(300) })).max(40).default([]),
  relatedProductIds: z.array(z.string().cuid()).max(12).default([]),
});

export const productCreateSchema = productBaseSchema
  .extend({ variants: z.array(variantInputSchema).max(60).default([]) })
  .refine((p) => p.salePricePaise === undefined || p.salePricePaise < p.pricePaise, {
    message: "Sale price must be lower than the regular price",
    path: ["salePricePaise"],
  });

export const productUpdateSchema = productBaseSchema.partial().refine(
  (p) => p.salePricePaise === undefined || p.pricePaise === undefined || p.salePricePaise < p.pricePaise,
  { message: "Sale price must be lower than the regular price", path: ["salePricePaise"] },
);

export const productListSchema = z.object({
  q: z.string().trim().max(120).optional(),
  status: z.enum(["DRAFT", "ACTIVE", "INACTIVE"]).optional(),
  categoryId: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const publicProductListSchema = z.object({
  q: z.string().trim().max(120).optional(),
  category: z.string().trim().max(90).optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  size: z.string().trim().max(40).optional(),
  color: z.string().trim().max(40).optional(),
  minRating: z.coerce.number().min(1).max(5).optional(),
  featured: z.enum(["true", "false"]).optional(),
  sort: z.enum(["newest", "price_asc", "price_desc", "popular", "rating"]).default("newest"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(48).default(12),
});

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(90).regex(/^[a-z0-9-]+$/).optional(),
  description: z.string().max(2000).optional(),
  parentId: z.string().cuid().nullish(),
  imageUrl: z.string().url().optional(),
  imagePublicId: z.string().max(200).optional(),
  seoTitle: z.string().trim().max(70).optional(),
  seoDescription: z.string().trim().max(170).optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(10_000).default(0),
});

export const inventoryAdjustSchema = z.object({
  variantId: z.string().cuid(),
  change: z.number().int().min(-100_000).max(100_000).refine((n) => n !== 0, "Change cannot be zero"),
  note: z.string().trim().max(300).optional(),
});
