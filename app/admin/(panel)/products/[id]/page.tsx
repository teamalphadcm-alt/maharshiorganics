import { notFound } from "next/navigation";
import { db } from "@/lib/server/db";
import { PageTitle, Card, Table, Td, Badge } from "@/components/admin/ui";
import ProductForm from "@/components/admin/ProductForm";
import StockAdjuster from "@/components/admin/StockAdjuster";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    db.product.findFirst({ where: { id, deletedAt: null }, include: { variants: { orderBy: { createdAt: "asc" } }, attributes: { orderBy: { sortOrder: "asc" } } } }),
    db.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!product) notFound();

  return (
    <>
      <PageTitle title={product.name} subtitle={`SKU ${product.sku}`} />
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <ProductForm
          categories={categories}
          product={{
            id: product.id,
            name: product.name,
            sku: product.sku,
            shortDescription: product.shortDescription ?? "",
            description: product.description ?? "",
            pricePaise: product.pricePaise,
            salePricePaise: product.salePricePaise,
            taxRateBps: product.taxRateBps,
            status: product.status,
            categoryId: product.categoryId ?? "",
            tags: product.tags,
            isFeatured: product.isFeatured,
            isBestseller: product.isBestseller,
            isNewArrival: product.isNewArrival,
            seoTitle: product.seoTitle ?? "",
            seoDescription: product.seoDescription ?? "",
          }}
        />
        <Card title="Variants & stock">
          <Table head={["Variant", "On hand", "Held", "Active"]}>
            {product.variants.map((v) => (
              <tr key={v.id}>
                <Td>{v.title}<br /><span className="text-xs text-ink/50">{v.sku}</span></Td>
                <Td>{v.stock}</Td>
                <Td>{v.reservedStock}</Td>
                <Td><Badge tone={v.isActive ? "good" : "neutral"}>{v.isActive ? "yes" : "no"}</Badge></Td>
              </tr>
            ))}
          </Table>
          <div className="mt-6 space-y-6">
            {product.variants.map((v) => (
              <StockAdjuster key={v.id} variantId={v.id} label={v.title} />
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
