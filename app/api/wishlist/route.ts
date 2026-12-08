import { z } from "zod";
import { db } from "@/lib/server/db";
import { route, readBody, ok, created, errors, assertSameOrigin } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";

const addSchema = z.object({ productId: z.string().min(8).max(40) });

const productSelect = {
  id: true,
  name: true,
  slug: true,
  pricePaise: true,
  salePricePaise: true,
  status: true,
  deletedAt: true,
} as const;

export const GET = route(async () => {
  const auth = await requireUser();
  const wishlist = await db.wishlist.findUnique({
    where: { userId: auth.id },
    include: { items: { orderBy: { createdAt: "desc" }, include: { product: { select: productSelect } } } },
  });
  return ok({ items: (wishlist?.items ?? []).filter((i) => i.product.status === "ACTIVE" && !i.product.deletedAt) });
});

export const POST = route(async (req) => {
  assertSameOrigin(req);
  const auth = await requireUser();
  const { productId } = await readBody(req, addSchema);
  const product = await db.product.findFirst({ where: { id: productId, status: "ACTIVE", deletedAt: null }, select: { id: true } });
  if (!product) throw errors.notFound("Product");

  const wishlist = await db.wishlist.upsert({ where: { userId: auth.id }, create: { userId: auth.id }, update: {} });
  await db.wishlistItem.upsert({
    where: { wishlistId_productId: { wishlistId: wishlist.id, productId } },
    create: { wishlistId: wishlist.id, productId },
    update: {},
  });
  return created({ productId });
});
