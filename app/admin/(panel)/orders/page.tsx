import Link from "next/link";
import { db } from "@/lib/server/db";
import { formatPaise } from "@/lib/server/money";
import { PageTitle, Table, Td, Badge, Empty, inputCls, btnCls } from "@/components/admin/ui";
import type { Prisma } from "@/lib/generated/prisma/client";

const STATUSES = ["PENDING", "CONFIRMED", "PROCESSING", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED", "RETURN_REQUESTED", "RETURNED", "REFUNDED"];

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; page?: string }> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const where: Prisma.OrderWhereInput = {};
  if (sp.status && STATUSES.includes(sp.status)) where.status = sp.status as Prisma.OrderWhereInput["status"];
  if (sp.q) {
    where.OR = [
      { orderNumber: { contains: sp.q, mode: "insensitive" } },
      { customerEmail: { contains: sp.q, mode: "insensitive" } },
      { customerPhone: { contains: sp.q } },
    ];
  }
  const [orders, total] = await Promise.all([
    db.order.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * 25, take: 25 }),
    db.order.count({ where }),
  ]);

  return (
    <>
      <PageTitle title="Orders" subtitle={`${total} matching orders`} />
      <form className="mb-6 flex flex-wrap gap-3">
        <input name="q" defaultValue={sp.q} placeholder="Order no., email or phone" className={`${inputCls} max-w-xs`} />
        <select name="status" defaultValue={sp.status ?? ""} className={`${inputCls} max-w-[200px]`}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s.replace(/_/g, " ").toLowerCase()}</option>
          ))}
        </select>
        <button className={btnCls}>Filter</button>
      </form>
      <div className="rounded-2xl border border-line bg-canvas p-4">
        {orders.length === 0 ? (
          <Empty>No orders match.</Empty>
        ) : (
          <Table head={["Order", "Date", "Customer", "Payment", "Status", "Total"]}>
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-chip/40">
                <Td><Link href={`/admin/orders/${o.id}`} className="font-semibold text-accent underline">{o.orderNumber}</Link></Td>
                <Td>{o.createdAt.toLocaleDateString("en-IN")}</Td>
                <Td>{o.customerName}<br /><span className="text-xs text-ink/50">{o.customerEmail}</span></Td>
                <Td>{o.paymentMethod} · {o.paymentStatus.toLowerCase().replace(/_/g, " ")}</Td>
                <Td><Badge tone={o.status === "CANCELLED" ? "bad" : o.status === "DELIVERED" ? "good" : "neutral"}>{o.status.replace(/_/g, " ").toLowerCase()}</Badge></Td>
                <Td>{formatPaise(o.totalPaise)}</Td>
              </tr>
            ))}
          </Table>
        )}
      </div>
      <div className="mt-6 flex justify-between text-sm">
        {page > 1 ? <Link className="font-semibold text-accent underline" href={`/admin/orders?page=${page - 1}`}>Previous</Link> : <span />}
        {page * 25 < total && <Link className="font-semibold text-accent underline" href={`/admin/orders?page=${page + 1}`}>Next</Link>}
      </div>
    </>
  );
}
