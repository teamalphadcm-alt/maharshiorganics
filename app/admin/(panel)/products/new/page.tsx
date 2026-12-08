import { db } from "@/lib/server/db";
import { PageTitle } from "@/components/admin/ui";
import ProductForm from "@/components/admin/ProductForm";

export default async function NewProductPage() {
  const categories = await db.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  return (
    <>
      <PageTitle title="Add product" subtitle="Add at least one variant (size, pack or colour) with its opening stock." />
      <ProductForm categories={categories} />
    </>
  );
}
