import { db } from "@/lib/server/db";
import { route, errors } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { loadOrderFor } from "@/lib/server/order-access";
import { formatPaise } from "@/lib/server/money";
import { generateInvoiceNumber } from "@/lib/server/orders";

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

type Addr = { fullName?: string; line1?: string; line2?: string; city?: string; state?: string; pincode?: string };

/**
 * Printable HTML invoice (open and use the browser's Save as PDF). An invoice number is issued the
 * first time an invoice is requested for a confirmed order.
 */
export const GET = route(async (_req, ctx) => {
  const auth = await requireUser();
  const { id } = await ctx.params;
  const order = await loadOrderFor(id, auth);
  if (order.status === "PENDING" || order.status === "CANCELLED") {
    throw errors.conflict("An invoice is available once the order is confirmed");
  }

  const invoice = await db.invoice.upsert({
    where: { orderId: order.id },
    create: { orderId: order.id, invoiceNumber: generateInvoiceNumber() },
    update: {},
  });
  const addr = (order.shippingAddress ?? {}) as Addr;

  const rows = order.items
    .map(
      (i) => `<tr><td>${esc(i.productName)}<br/><small>${esc(i.variantTitle)} · SKU ${esc(i.sku)}</small></td>
<td>${i.quantity}</td><td>${formatPaise(i.unitPaise)}</td><td>${formatPaise(i.discountPaise)}</td>
<td>${formatPaise(i.taxPaise)}</td><td>${formatPaise(i.lineTotalPaise)}</td></tr>`,
    )
    .join("");

  const html = `<!doctype html><html><head><meta charset="utf-8"/><title>Invoice ${esc(invoice.invoiceNumber)}</title>
<style>body{font-family:Arial,Helvetica,sans-serif;color:#1f2619;margin:40px;font-size:14px}
h1{color:#3b4a2f;margin:0 0 4px}table{width:100%;border-collapse:collapse;margin-top:20px}
th,td{padding:8px;border-bottom:1px solid #e3e8d6;text-align:left;vertical-align:top}
th:not(:first-child),td:not(:first-child){text-align:right}.tot td{border:0}
@media print{body{margin:16px}}</style></head><body>
<h1>Tax invoice</h1>
<p>Maharshi Organics<br/>Invoice ${esc(invoice.invoiceNumber)} · Order ${esc(order.orderNumber)}<br/>Date ${invoice.issuedAt.toISOString().slice(0, 10)}</p>
<p><strong>Ship to</strong><br/>${esc(addr.fullName)}<br/>${esc(addr.line1)}${addr.line2 ? `, ${esc(addr.line2)}` : ""}<br/>${esc(addr.city)}, ${esc(addr.state)} ${esc(addr.pincode)}</p>
<table><thead><tr><th>Item</th><th>Qty</th><th>Unit price</th><th>Discount</th><th>GST included</th><th>Total</th></tr></thead>
<tbody>${rows}</tbody>
<tfoot>
<tr class="tot"><td colspan="5">Subtotal</td><td>${formatPaise(order.subtotalPaise)}</td></tr>
<tr class="tot"><td colspan="5">Discount${order.couponCode ? ` (${esc(order.couponCode)})` : ""}</td><td>−${formatPaise(order.discountPaise)}</td></tr>
<tr class="tot"><td colspan="5">Shipping</td><td>${formatPaise(order.shippingPaise)}</td></tr>
<tr class="tot"><td colspan="5"><strong>Total paid (GST included)</strong></td><td><strong>${formatPaise(order.totalPaise)}</strong></td></tr>
</tfoot></table>
<p style="margin-top:24px;font-size:12px;color:#6b6b5e">Prices are inclusive of GST. Tax included: ${formatPaise(order.taxPaise)}.</p>
</body></html>`;

  return new Response(html, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "content-disposition": `inline; filename="invoice-${invoice.invoiceNumber}.html"`,
      "cache-control": "private, no-store",
    },
  });
});
