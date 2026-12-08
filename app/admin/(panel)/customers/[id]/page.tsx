import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/server/db";
import { formatPaise } from "@/lib/server/money";
import { PageTitle, Card, Table, Td, Badge, Empty } from "@/components/admin/ui";

export default async function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await db.user.findFirst({
    where: { id, role: "CUSTOMER" },
    select: {
      name: true, email: true, phone: true, emailVerifiedAt: true, createdAt: true, marketingConsent: true,
      addresses: { orderBy: { createdAt: "asc" } },
      orders: { orderBy: { createdAt: "desc" }, take: 50, select: { id: true, orderNumber: true, status: true, totalPaise: true, createdAt: true } },
    },
  });
  if (!user) notFound();
  return (
    <>
      <PageTitle title={user.name} subtitle={`${user.email}${user.phone ? ` · ${user.phone}` : ""}`} action={<Link href="/admin/customers" className="text-sm font-semibold text-accent underline">← All customers</Link>} />
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card title="Orders">
          {user.orders.length === 0 ? <Empty>No orders yet.</Empty> : (
            <Table head={["Order", "Date", "Status", "Total"]}>
              {user.orders.map((o) => (
                <tr key={o.id}>
                  <Td><Link href={`/admin/orders/${o.id}`} className="font-semibold text-accent underline">{o.orderNumber}</Link></Td>
                  <Td>{o.createdAt.toLocaleDateString("en-IN")}</Td>
                  <Td><Badge>{o.status.replace(/_/g, " ").toLowerCase()}</Badge></Td>
                  <Td>{formatPaise(o.totalPaise)}</Td>
                </tr>
              ))}
            </Table>
          )}
        </Card>
        <Card title="Profile">
          <ul className="space-y-2 text-sm">
            <li>Email verified: {user.emailVerifiedAt ? "yes" : "no"}</li>
            <li>Marketing emails: {user.marketingConsent ? "opted in" : "not opted in"}</li>
            <li>Joined: {user.createdAt.toLocaleDateString("en-IN")}</li>
          </ul>
          <h3 className="mt-6 font-semibold">Addresses</h3>
          {user.addresses.length === 0 ? <p className="mt-2 text-sm text-ink/60">None saved.</p> : (
            <ul className="mt-2 space-y-3 text-sm text-ink/70">
              {user.addresses.map((a) => (
                <li key={a.id}>{a.fullName}, {a.line1}{a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} {a.pincode}</li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
