import { db } from "@/lib/server/db";
import { formatPaise } from "@/lib/server/money";
import { PageTitle, Card, Table, Td, Badge, Empty } from "@/components/admin/ui";
import CouponForm from "@/components/admin/CouponForm";
import CouponToggle from "@/components/admin/CouponToggle";

export default async function CouponsPage() {
  const coupons = await db.coupon.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  const describe = (c: (typeof coupons)[number]) =>
    c.type === "PERCENT" ? `${c.value / 100}% off` : c.type === "FIXED" ? `${formatPaise(c.value)} off` : `Buy ${c.buyQuantity} get ${c.getQuantity} free`;
  return (
    <>
      <PageTitle title="Coupons" subtitle="Codes apply at checkout. Changing a coupon's discount terms is not allowed once created; deactivate it instead." />
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card>
          {coupons.length === 0 ? <Empty>No coupons yet.</Empty> : (
            <Table head={["Code", "Offer", "Used", "Ends", "Status", ""]}>
              {coupons.map((c) => (
                <tr key={c.id}>
                  <Td className="font-semibold">{c.code}{c.isAutomatic && <span className="ml-2"><Badge>auto</Badge></span>}</Td>
                  <Td>{describe(c)}{c.minOrderPaise > 0 && <p className="text-xs text-ink/50">Min {formatPaise(c.minOrderPaise)}</p>}</Td>
                  <Td>{c.usedCount}{c.usageLimit ? ` / ${c.usageLimit}` : ""}</Td>
                  <Td>{c.endsAt ? c.endsAt.toLocaleDateString("en-IN") : "—"}</Td>
                  <Td><Badge tone={c.isActive ? "good" : "neutral"}>{c.isActive ? "active" : "off"}</Badge></Td>
                  <Td><CouponToggle id={c.id} isActive={c.isActive} /></Td>
                </tr>
              ))}
            </Table>
          )}
        </Card>
        <Card title="New coupon">
          <CouponForm />
        </Card>
      </div>
    </>
  );
}
