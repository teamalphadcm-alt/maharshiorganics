import Link from "next/link";
import { db } from "@/lib/server/db";
import { formatPaise } from "@/lib/server/money";
import { PageTitle, Stat, Card, Badge, Table, Td, Empty } from "@/components/admin/ui";

const DAY = 86400_000;

export default async function DashboardPage() {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const since30 = new Date(now.getTime() - 30 * DAY);
  const counted = { OR: [{ paymentStatus: "PAID" as const }, { paymentMethod: "COD" as const, status: { not: "CANCELLED" as const } }] };

  const [ordersToday, pending, revenue, lowStock, openReturns, recent] = await Promise.all([
    db.order.count({ where: { createdAt: { gte: startOfToday } } }),
    db.order.count({ where: { status: { in: ["CONFIRMED", "PROCESSING", "PACKED"] } } }),
    db.order.aggregate({ where: { ...counted, createdAt: { gte: since30 } }, _sum: { totalPaise: true }, _count: true }),
    db.$queryRaw<{ n: bigint }[]>`SELECT COUNT(*)::bigint AS n FROM "ProductVariant" WHERE "isActive" = true AND ("stock" - "reservedStock") <= "lowStockThreshold"`,
    db.returnRequest.count({ where: { status: { in: ["REQUESTED", "APPROVED", "PICKED_UP", "RECEIVED"] } } }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 8, select: { id: true, orderNumber: true, status: true, totalPaise: true, customerName: true, createdAt: true } }),
  ]);

  return (
    <>
      <PageTitle title="Dashboard" subtitle="Today at a glance. Revenue covers the last 30 days and includes paid and cash-on-delivery orders." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Stat label="Orders today" value={ordersToday} />
        <Stat label="To fulfil" value={pending} />
        <Stat label="Orders (30 days)" value={revenue._count} />
        <Stat label="Revenue (30 days)" value={formatPaise(revenue._sum.totalPaise ?? 0)} />
        <Stat label="Low-stock items" value={Number(lowStock[0]?.n ?? 0)} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card title="Recent orders" action={<Link href="/admin/orders" className="text-sm font-semibold text-accent underline">All orders</Link>}>
          {recent.length === 0 ? (
            <Empty>No orders yet.</Empty>
          ) : (
            <Table head={["Order", "Customer", "Status", "Total"]}>
              {recent.map((o) => (
                <tr key={o.id} className="hover:bg-chip/40">
                  <Td><Link href={`/admin/orders/${o.id}`} className="font-semibold text-accent underline">{o.orderNumber}</Link></Td>
                  <Td>{o.customerName}</Td>
                  <Td><Badge>{o.status.replace(/_/g, " ").toLowerCase()}</Badge></Td>
                  <Td>{formatPaise(o.totalPaise)}</Td>
                </tr>
              ))}
            </Table>
          )}
        </Card>
        <Card title="Needs attention">
          <ul className="space-y-3 text-sm">
            <li className="flex justify-between"><span>Open return requests</span><strong>{openReturns}</strong></li>
            <li className="flex justify-between"><span>Low-stock variants</span><strong>{Number(lowStock[0]?.n ?? 0)}</strong></li>
            <li className="flex justify-between"><span>Orders waiting to ship</span><strong>{pending}</strong></li>
          </ul>
        </Card>
      </div>
    </>
  );
}
