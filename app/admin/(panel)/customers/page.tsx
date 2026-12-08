import Link from "next/link";
import { db } from "@/lib/server/db";
import { PageTitle, Card, Table, Td, Empty, btnCls, inputCls } from "@/components/admin/ui";

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const customers = await db.user.findMany({
    where: { role: "CUSTOMER", ...(q ? { OR: [{ email: { contains: q, mode: "insensitive" } }, { name: { contains: q, mode: "insensitive" } }] } : {}) },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: { id: true, name: true, email: true, phone: true, createdAt: true, marketingConsent: true, _count: { select: { orders: true } } },
  });
  return (
    <>
      <PageTitle title="Customers" />
      <form className="mb-6 flex gap-3">
        <input name="q" defaultValue={q} placeholder="Name or email" className={`${inputCls} max-w-xs`} />
        <button className={btnCls}>Search</button>
      </form>
      <Card>
        {customers.length === 0 ? <Empty>No customers found.</Empty> : (
          <Table head={["Name", "Email", "Phone", "Orders", "Marketing", "Joined", ""]}>
            {customers.map((c) => (
              <tr key={c.id}>
                <Td className="font-semibold">{c.name}</Td>
                <Td>{c.email}</Td>
                <Td>{c.phone ?? "—"}</Td>
                <Td>{c._count.orders}</Td>
                <Td>{c.marketingConsent ? "opted in" : "—"}</Td>
                <Td>{c.createdAt.toLocaleDateString("en-IN")}</Td>
                <Td className="text-right"><Link href={`/admin/customers/${c.id}`} className="font-semibold text-accent underline">View</Link></Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
