import Link from "next/link";
import { db } from "@/lib/server/db";
import { formatPaise } from "@/lib/server/money";
import { PageTitle, Table, Td, Badge, Card, Empty, btnCls, inputCls } from "@/components/admin/ui";

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const products = await db.product.findMany({
    where: { deletedAt: null, ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { sku: { contains: q, mode: "insensitive" } }] } : {}) },
    orderBy: { updatedAt: "desc" },
    take: 100,
    include: { variants: { select: { stock: true, reservedStock: true, isActive: true } } },
  });
  return (
    <>
      <PageTitle
        title="Products"
        subtitle="Prices include GST. Stock changes are logged in the inventory history."
        action={<Link href="/admin/products/new" className={btnCls}>Add product</Link>}
      />
      <form className="mb-6 flex gap-3">
        <input name="q" defaultValue={q} placeholder="Search name or SKU" className={`${inputCls} max-w-xs`} />
        <button className={btnCls}>Search</button>
      </form>
      <Card>
        {products.length === 0 ? <Empty>No products yet.</Empty> : (
          <Table head={["Product", "SKU", "Price", "Status", "Stock", ""]}>
            {products.map((p) => {
              const stock = p.variants.reduce((s, v) => s + v.stock, 0);
              return (
                <tr key={p.id}>
                  <Td className="font-semibold">{p.name}</Td>
                  <Td>{p.sku}</Td>
                  <Td>{formatPaise(p.salePricePaise ?? p.pricePaise)}{p.salePricePaise && <span className="ml-2 text-xs text-ink/40 line-through">{formatPaise(p.pricePaise)}</span>}</Td>
                  <Td><Badge tone={p.status === "ACTIVE" ? "good" : "neutral"}>{p.status.toLowerCase()}</Badge></Td>
                  <Td>{stock}</Td>
                  <Td className="text-right"><Link href={`/admin/products/${p.id}`} className="font-semibold text-accent underline">Edit</Link></Td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
    </>
  );
}
