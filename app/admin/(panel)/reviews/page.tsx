import { db } from "@/lib/server/db";
import { PageTitle, Card, Table, Td, Badge, Empty } from "@/components/admin/ui";
import ModerationButtons from "@/components/admin/ModerationButtons";

const TABS = ["PENDING", "APPROVED", "REJECTED"] as const;

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const sp = await searchParams;
  const status = (TABS as readonly string[]).includes(sp.status ?? "") ? (sp.status as (typeof TABS)[number]) : "PENDING";
  const reviews = await db.review.findMany({
    where: { status },
    orderBy: [{ reportCount: "desc" }, { createdAt: "desc" }],
    take: 50,
    include: { product: { select: { name: true } }, user: { select: { name: true, email: true } } },
  });
  return (
    <>
      <PageTitle title="Reviews" subtitle="Approve reviews before they appear on the site. Reported reviews are listed first." />
      <div className="mb-6 flex gap-2">
        {TABS.map((t) => (
          <a key={t} href={`/admin/reviews?status=${t}`} className={`rounded-full px-4 py-2 text-sm font-semibold ${t === status ? "bg-accent text-white" : "bg-canvas text-ink hover:bg-chip"}`}>
            {t.toLowerCase()}
          </a>
        ))}
      </div>
      <Card>
        {reviews.length === 0 ? <Empty>Nothing here.</Empty> : (
          <Table head={["Product", "Review", "Author", "Flags", "Action"]}>
            {reviews.map((r) => (
              <tr key={r.id}>
                <Td>{r.product.name}<br /><span className="text-xs text-ink/50">{r.rating}★ {r.verifiedPurchase ? "· verified" : ""}</span></Td>
                <Td className="max-w-md whitespace-normal">{r.title && <strong>{r.title}. </strong>}{r.body}</Td>
                <Td>{r.user.name}<br /><span className="text-xs text-ink/50">{r.user.email}</span></Td>
                <Td>{r.reportCount > 0 ? <Badge tone="warn">{r.reportCount} reports</Badge> : "—"}</Td>
                <Td><ModerationButtons id={r.id} status={r.status} /></Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
