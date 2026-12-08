import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/server/db";
import { formatPaise } from "@/lib/server/money";
import { PageTitle, Card, Badge, Table, Td } from "@/components/admin/ui";
import { getAuthUser, hasRole } from "@/lib/server/auth";
import OrderActions from "@/components/admin/OrderActions";

type Addr = { fullName?: string; phone?: string; line1?: string; line2?: string; city?: string; state?: string; pincode?: string };

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [order, me] = await Promise.all([
    db.order.findUnique({
      where: { id },
      include: {
        items: true,
        history: { orderBy: { createdAt: "asc" } },
        payments: { orderBy: { createdAt: "asc" } },
        refunds: { orderBy: { createdAt: "asc" } },
        shipments: { orderBy: { createdAt: "desc" } },
        returns: { orderBy: { createdAt: "desc" } },
      },
    }),
    getAuthUser(),
  ]);
  if (!order) notFound();
  const addr = (order.shippingAddress ?? {}) as Addr;
  const refunded = order.refunds.filter((r) => r.status !== "FAILED").reduce((s, r) => s + r.amountPaise, 0);

  return (
    <>
      <PageTitle
        title={order.orderNumber}
        subtitle={`Placed ${order.createdAt.toLocaleString("en-IN")} · ${order.paymentMethod} · payment ${order.paymentStatus.toLowerCase().replace(/_/g, " ")}`}
        action={<Link href="/admin/orders" className="text-sm font-semibold text-accent underline">← All orders</Link>}
      />
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <Card title="Items">
            <Table head={["Product", "Qty", "Unit", "Discount", "GST incl.", "Total"]}>
              {order.items.map((i) => (
                <tr key={i.id}>
                  <Td>{i.productName}<br /><span className="text-xs text-ink/50">{i.variantTitle} · {i.sku}</span></Td>
                  <Td>{i.quantity}</Td>
                  <Td>{formatPaise(i.unitPaise)}</Td>
                  <Td>{formatPaise(i.discountPaise)}</Td>
                  <Td>{formatPaise(i.taxPaise)}</Td>
                  <Td>{formatPaise(i.lineTotalPaise)}</Td>
                </tr>
              ))}
            </Table>
            <dl className="mt-6 ml-auto grid max-w-xs grid-cols-2 gap-y-1 text-sm">
              <dt>Subtotal</dt><dd className="text-right">{formatPaise(order.subtotalPaise)}</dd>
              <dt>Discount{order.couponCode ? ` (${order.couponCode})` : ""}</dt><dd className="text-right">−{formatPaise(order.discountPaise)}</dd>
              <dt>Shipping</dt><dd className="text-right">{formatPaise(order.shippingPaise)}</dd>
              <dt className="font-bold">Total</dt><dd className="text-right font-bold">{formatPaise(order.totalPaise)}</dd>
              <dt>Refunded</dt><dd className="text-right">{formatPaise(refunded)}</dd>
            </dl>
          </Card>
          <Card title="Timeline">
            <ol className="space-y-2 text-sm">
              {order.history.map((h) => (
                <li key={h.id} className="flex gap-3">
                  <span className="w-44 shrink-0 text-ink/50">{h.createdAt.toLocaleString("en-IN")}</span>
                  <span><strong>{h.toStatus.replace(/_/g, " ").toLowerCase()}</strong>{h.note ? ` — ${h.note}` : ""}</span>
                </li>
              ))}
            </ol>
          </Card>
          <Card title="Payments & refunds">
            <Table head={["When", "Type", "Amount", "Status"]}>
              {order.payments.map((p) => (
                <tr key={p.id}><Td>{p.createdAt.toLocaleDateString("en-IN")}</Td><Td>Payment</Td><Td>{formatPaise(p.amountPaise)}</Td><Td><Badge>{p.status.toLowerCase()}</Badge></Td></tr>
              ))}
              {order.refunds.map((r) => (
                <tr key={r.id}><Td>{r.createdAt.toLocaleDateString("en-IN")}</Td><Td>Refund · {r.reason ?? ""}</Td><Td>{formatPaise(r.amountPaise)}</Td><Td><Badge>{r.status.toLowerCase()}</Badge></Td></tr>
              ))}
            </Table>
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="Customer">
            <p className="font-semibold">{order.customerName}</p>
            <p className="text-sm">{order.customerEmail}</p>
            <p className="text-sm">{order.customerPhone}</p>
            <p className="mt-4 text-sm text-ink/70">
              {addr.fullName}<br />{addr.line1}{addr.line2 ? `, ${addr.line2}` : ""}<br />{addr.city}, {addr.state} {addr.pincode}
            </p>
            {order.deliveryInstructions && <p className="mt-3 text-sm italic text-ink/60">“{order.deliveryInstructions}”</p>}
          </Card>
          <Card title="Shipment">
            {order.shipments.length === 0 ? <p className="text-sm text-ink/60">No shipment yet.</p> : (
              <ul className="space-y-2 text-sm">
                {order.shipments.map((s) => (
                  <li key={s.id}>AWB <strong>{s.awb ?? "—"}</strong> · {s.courierName ?? "courier pending"} · {s.status}{s.labelUrl && <> · <a className="underline" href={s.labelUrl} target="_blank" rel="noreferrer">label</a></>}</li>
                ))}
              </ul>
            )}
          </Card>
          <OrderActions
            orderId={order.id}
            status={order.status}
            paymentMethod={order.paymentMethod}
            paymentStatus={order.paymentStatus}
            refundablePaise={order.totalPaise - refunded}
            canRefund={hasRole(me?.role ?? "CUSTOMER", "ADMIN")}
            canManage={hasRole(me?.role ?? "CUSTOMER", "STAFF")}
          />
        </div>
      </div>
    </>
  );
}
