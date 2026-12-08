import { db } from "@/lib/server/db";
import { formatPaise } from "@/lib/server/money";
import { PageTitle, Card, Table, Td, Badge, Empty } from "@/components/admin/ui";
import ReturnActions from "@/components/admin/ReturnActions";

export default async function ReturnsPage() {
  const returns = await db.returnRequest.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { order: { select: { id: true, orderNumber: true, totalPaise: true, customerName: true, customerEmail: true } } },
  });
  return (
    <>
      <PageTitle title="Returns" subtitle="Requests from delivered orders. Returns can be requested within 7 days of delivery." />
      <Card>
        {returns.length === 0 ? <Empty>No return requests.</Empty> : (
          <Table head={["Order", "Customer", "Reason", "Status", "Action"]}>
            {returns.map((r) => (
              <tr key={r.id}>
                <Td><a className="font-semibold text-accent underline" href={`/admin/orders/${r.order.id}`}>{r.order.orderNumber}</a><br /><span className="text-xs text-ink/50">{formatPaise(r.order.totalPaise)}</span></Td>
                <Td>{r.order.customerName}<br /><span className="text-xs text-ink/50">{r.order.customerEmail}</span></Td>
                <Td className="max-w-xs whitespace-normal">{r.reason}{r.adminNote && <p className="mt-1 text-xs text-ink/50">Note: {r.adminNote}</p>}</Td>
                <Td><Badge>{r.status.replace(/_/g, " ").toLowerCase()}</Badge></Td>
                <Td><ReturnActions id={r.id} status={r.status} maxPaise={r.order.totalPaise} /></Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
