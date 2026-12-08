import { db } from "@/lib/server/db";
import { route, ok } from "@/lib/server/http";

/** Public category tree: active categories with their active subcategories. */
export const GET = route(async () => {
  const cats = await db.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, parentId: true, name: true, slug: true, description: true, imageUrl: true, seoTitle: true, seoDescription: true },
  });
  type Node = (typeof cats)[number] & { children: Node[] };
  const byId = new Map<string, Node>(cats.map((c) => [c.id, { ...c, children: [] }]));
  const roots: Node[] = [];
  for (const node of byId.values()) {
    const parent = node.parentId ? byId.get(node.parentId) : undefined;
    if (parent) parent.children.push(node);
    else roots.push(node);
  }
  return ok({ categories: roots });
});
