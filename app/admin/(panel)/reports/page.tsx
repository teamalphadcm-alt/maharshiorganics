import { PageTitle, Card } from "@/components/admin/ui";
import { inputCls, btnCls } from "@/components/admin/ui";

export default function ReportsPage() {
  const today = new Date().toISOString().slice(0, 10);
  const monthStart = `${today.slice(0, 7)}-01`;
  return (
    <>
      <PageTitle title="Reports" subtitle="Downloads are CSV files. The date range can be up to one year." />
      <div className="grid gap-6 md:grid-cols-2">
        {[
          { type: "sales", title: "Sales", desc: "Every paid or COD order: totals, GST, discounts and coupon." },
          { type: "products", title: "Product sales", desc: "Units and revenue per SKU, highest first." },
        ].map((r) => (
          <Card key={r.type} title={r.title}>
            <p className="mb-4 text-sm text-ink/60">{r.desc}</p>
            <form action="/api/admin/reports" method="GET" className="grid gap-3">
              <input type="hidden" name="type" value={r.type} />
              <div className="grid grid-cols-2 gap-3">
                <label className="text-sm font-semibold">From<input name="from" type="date" required defaultValue={monthStart} className={`${inputCls} mt-1`} /></label>
                <label className="text-sm font-semibold">To<input name="to" type="date" required defaultValue={today} className={`${inputCls} mt-1`} /></label>
              </div>
              <button className={btnCls}>Download CSV</button>
            </form>
          </Card>
        ))}
      </div>
    </>
  );
}
