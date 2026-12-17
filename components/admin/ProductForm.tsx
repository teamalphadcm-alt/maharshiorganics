"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, fromPaise, toPaise } from "@/lib/client/api";
import { Card, btnCls, inputCls } from "@/components/admin/ui";

type Initial = {
  id: string; name: string; sku: string; shortDescription: string; description: string;
  pricePaise: number; salePricePaise: number | null; taxRateBps: number; status: string;
  categoryId: string; tags: string[]; isFeatured: boolean; isBestseller: boolean; isNewArrival: boolean;
  seoTitle: string; seoDescription: string;
};

export default function ProductForm({ categories, product }: { categories: { id: string; name: string }[]; product?: Initial }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [variants, setVariants] = useState([{ sku: "", title: "", stock: "0", weight: "" }]);
  const editing = Boolean(product);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const sale = String(f.get("salePrice") ?? "").trim();
    const body = {
      name: String(f.get("name") ?? ""),
      sku: String(f.get("sku") ?? ""),
      shortDescription: String(f.get("shortDescription") ?? "") || undefined,
      description: String(f.get("description") ?? "") || undefined,
      pricePaise: toPaise(String(f.get("price") ?? "0")),
      salePricePaise: sale ? toPaise(sale) : null,
      taxRateBps: Math.round(Number(f.get("taxPercent") ?? 5) * 100),
      status: String(f.get("status") ?? "DRAFT"),
      categoryId: String(f.get("categoryId") ?? "") || null,
      tags: String(f.get("tags") ?? "").split(",").map((t) => t.trim()).filter(Boolean),
      isFeatured: f.get("isFeatured") === "on",
      isBestseller: f.get("isBestseller") === "on",
      isNewArrival: f.get("isNewArrival") === "on",
      seoTitle: String(f.get("seoTitle") ?? "") || undefined,
      seoDescription: String(f.get("seoDescription") ?? "") || undefined,
    };
    setBusy(true);
    setMsg(null);
    try {
      if (editing) {
        await api("PATCH", `/api/admin/products/${product!.id}`, body);
        setMsg({ ok: true, text: "Saved." });
        router.refresh();
      } else {
        const created = await api<{ product: { id: string } }>("POST", "/api/admin/products", {
          ...body,
          variants: variants
            .filter((v) => v.sku && v.title)
            .map((v) => ({ sku: v.sku, title: v.title, stock: Number(v.stock) || 0, weightGrams: Number(v.weight) > 0 ? Math.round(Number(v.weight)) : undefined })),
        });
        router.replace(`/admin/products/${created.product.id}`);
      }
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Failed" });
    } finally {
      setBusy(false);
    }
  }

  const p = product;
  return (
    <form onSubmit={submit} className="space-y-6">
      <Card title="Details">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm font-semibold">Name<input name="name" required defaultValue={p?.name} className={`${inputCls} mt-1`} /></label>
          <label className="text-sm font-semibold">SKU<input name="sku" required defaultValue={p?.sku} className={`${inputCls} mt-1`} /></label>
          <label className="text-sm font-semibold">Price (₹, incl. GST)<input name="price" required inputMode="decimal" defaultValue={p ? fromPaise(p.pricePaise) : ""} className={`${inputCls} mt-1`} /></label>
          <label className="text-sm font-semibold">Sale price (₹, optional)<input name="salePrice" inputMode="decimal" defaultValue={p ? fromPaise(p.salePricePaise) : ""} className={`${inputCls} mt-1`} /></label>
          <label className="text-sm font-semibold">GST %<input name="taxPercent" type="number" step="0.01" min="0" max="30" defaultValue={p ? p.taxRateBps / 100 : 5} className={`${inputCls} mt-1`} /></label>
          <label className="text-sm font-semibold">Status
            <select name="status" defaultValue={p?.status ?? "DRAFT"} className={`${inputCls} mt-1`}>
              <option value="DRAFT">Draft (hidden)</option>
              <option value="ACTIVE">Active (on sale)</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </label>
          <label className="text-sm font-semibold">Category
            <select name="categoryId" defaultValue={p?.categoryId ?? ""} className={`${inputCls} mt-1`}>
              <option value="">None</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold">Tags (comma separated)<input name="tags" defaultValue={p?.tags.join(", ")} className={`${inputCls} mt-1`} /></label>
        </div>
        <label className="mt-4 block text-sm font-semibold">Short description<input name="shortDescription" maxLength={300} defaultValue={p?.shortDescription} className={`${inputCls} mt-1`} /></label>
        <label className="mt-4 block text-sm font-semibold">Description<textarea name="description" rows={5} maxLength={10000} defaultValue={p?.description} className={`${inputCls} mt-1`} /></label>
        <div className="mt-4 flex flex-wrap gap-6 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" name="isFeatured" defaultChecked={p?.isFeatured} /> Featured</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="isBestseller" defaultChecked={p?.isBestseller} /> Bestseller</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="isNewArrival" defaultChecked={p?.isNewArrival} /> New arrival</label>
        </div>
      </Card>

      <Card title="Search & SEO">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm font-semibold">SEO title (max 70)<input name="seoTitle" maxLength={70} defaultValue={p?.seoTitle} className={`${inputCls} mt-1`} /></label>
          <label className="text-sm font-semibold">SEO description (max 170)<input name="seoDescription" maxLength={170} defaultValue={p?.seoDescription} className={`${inputCls} mt-1`} /></label>
        </div>
      </Card>

      {!editing && (
        <Card title="Variants">
          {variants.map((v, i) => (
            <div key={i} className="mb-3 grid gap-3 md:grid-cols-[1fr_1fr_120px_160px]">
              <input placeholder="Variant SKU" value={v.sku} onChange={(e) => setVariants(variants.map((x, j) => (j === i ? { ...x, sku: e.target.value } : x)))} className={inputCls} />
              <input placeholder="Title, e.g. 500 g" value={v.title} onChange={(e) => setVariants(variants.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} className={inputCls} />
              <input placeholder="Opening stock" inputMode="numeric" value={v.stock} onChange={(e) => setVariants(variants.map((x, j) => (j === i ? { ...x, stock: e.target.value } : x)))} className={inputCls} />
              <input placeholder="Weight in grams (packed)" inputMode="numeric" value={v.weight} onChange={(e) => setVariants(variants.map((x, j) => (j === i ? { ...x, weight: e.target.value } : x)))} className={inputCls} />
            </div>
          ))}
          <button type="button" className="text-sm font-semibold text-accent underline" onClick={() => setVariants([...variants, { sku: "", title: "", stock: "0", weight: "" }])}>+ Add variant</button>
        </Card>
      )}

      {msg && <p role="status" className={`rounded-lg px-3 py-2 text-sm ${msg.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>{msg.text}</p>}
      <button className={btnCls} disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Create product"}</button>
    </form>
  );
}
