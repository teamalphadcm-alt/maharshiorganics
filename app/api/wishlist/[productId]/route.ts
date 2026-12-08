import { db } from "@/lib/server/db";
import { route, noContent, assertSameOrigin } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";

export const DELETE = route(async (req, ctx) => {
  assertSameOrigin(req);
  const auth = await requireUser();
  const { productId } = await ctx.params;
  const wishlist = await db.wishlist.findUnique({ where: { userId: auth.id }, select: { id: true } });
  if (wishlist) await db.wishlistItem.deleteMany({ where: { wishlistId: wishlist.id, productId } });
  return noContent();
});
