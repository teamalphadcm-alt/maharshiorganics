import "server-only";
import { siteUrl } from "@/lib/server/env";
import { formatPaise } from "@/lib/server/money";

/** Each template and the data it needs. Add a template here and in `renderEmail`. */
export type EmailMap = {
  welcome: { name: string };
  email_verification: { name: string; code: string };
  login_otp: { name: string; code: string };
  password_reset: { name: string; code: string };
  order_confirmation: { name: string; orderNumber: string; totalPaise: number; itemsText: string };
  payment_confirmation: { name: string; orderNumber: string; totalPaise: number };
  payment_failure: { name: string; orderNumber: string };
  order_shipped: { name: string; orderNumber: string; awb?: string; trackingUrl?: string };
  order_delivered: { name: string; orderNumber: string };
  order_cancelled: { name: string; orderNumber: string };
  refund_confirmation: { name: string; orderNumber: string; amountPaise: number };
  return_confirmation: { name: string; orderNumber: string };
  abandoned_cart: { name: string; resumeUrl: string };
  promotional: { name: string; headline: string; body: string; unsubscribeUrl: string };
  low_stock_admin: { productName: string; sku: string; available: number };
  return_request_admin: { orderNumber: string; reason: string };
};

export type EmailTemplate = keyof EmailMap;
export type EmailData<T extends EmailTemplate> = EmailMap[T];

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

function layout(title: string, bodyHtml: string): string {
  return `<!doctype html><html><body style="margin:0;background:#f6f1e7;font-family:Arial,Helvetica,sans-serif;color:#1f2619">
<div style="max-width:560px;margin:0 auto;padding:32px 20px">
<div style="background:#fffdf8;border-radius:16px;padding:32px;border:1px solid #e3e8d6">
<p style="margin:0 0 8px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#6f8160">Maharshi Organics</p>
<h1 style="margin:0 0 16px;font-size:22px;color:#3b4a2f">${esc(title)}</h1>
${bodyHtml}
</div>
<p style="font-size:12px;color:#6b6b5e;text-align:center;margin-top:20px">Maharshi Organics · Rajajinagar, Bengaluru<br/><a href="${siteUrl()}" style="color:#6b6b5e">${siteUrl()}</a></p>
</div></body></html>`;
}

const p = (t: string) => `<p style="margin:0 0 14px;line-height:1.6;font-size:15px">${t}</p>`;
const code = (c: string) =>
  `<p style="margin:20px 0;font-size:28px;font-weight:bold;letter-spacing:.3em;color:#3b4a2f;text-align:center">${esc(c)}</p>`;

export function renderEmail<T extends EmailTemplate>(template: T, d: EmailMap[T]): { subject: string; html: string; text: string } {
  const data = d as Record<string, unknown>;
  const name = esc(String(data.name ?? "there"));
  const order = esc(String(data.orderNumber ?? ""));

  switch (template) {
    case "welcome": {
      const title = "Welcome to Maharshi Organics";
      const html = layout(title, p(`Hello ${name}, thank you for joining us.`) + p("Your account is ready. Explore our range and order on WhatsApp or online."));
      return { subject: title, html, text: `Hello ${name}, welcome to Maharshi Organics.` };
    }
    case "email_verification":
    case "login_otp":
    case "password_reset": {
      const titles = {
        email_verification: "Verify your email",
        login_otp: "Your sign-in code",
        password_reset: "Reset your password",
      } as const;
      const title = titles[template as "email_verification" | "login_otp" | "password_reset"];
      const c = String(data.code);
      const html = layout(title, p(`Hello ${name}, use this code. It expires in 5 minutes.`) + code(c) + p("If you did not request this, you can ignore this email."));
      return { subject: `${title} — ${c}`, html, text: `${title}. Your code is ${c}. It expires in 5 minutes.` };
    }
    case "order_confirmation": {
      const title = `Order ${order} confirmed`;
      const html = layout(title, p(`Hello ${name}, thank you for your order.`) + `<pre style="white-space:pre-wrap;font-family:inherit;background:#f6f1e7;padding:12px;border-radius:10px">${esc(String(data.itemsText))}</pre>` + p(`<strong>Total: ${formatPaise(Number(data.totalPaise))}</strong>`));
      return { subject: title, html, text: `${title}. Total ${formatPaise(Number(data.totalPaise))}.` };
    }
    case "payment_confirmation": {
      const title = `Payment received for ${order}`;
      const html = layout(title, p(`Hello ${name}, we have received ${formatPaise(Number(data.totalPaise))}. Thank you.`));
      return { subject: title, html, text: title };
    }
    case "payment_failure": {
      const title = `Payment not completed for ${order}`;
      const html = layout(title, p(`Hello ${name}, your payment for order ${order} did not go through. No amount was charged. You can try again from your orders page.`));
      return { subject: title, html, text: title };
    }
    case "order_shipped": {
      const title = `Order ${order} has shipped`;
      const tracking = data.trackingUrl ? p(`<a href="${esc(String(data.trackingUrl))}" style="color:#3b4a2f">Track your shipment</a>${data.awb ? ` (AWB ${esc(String(data.awb))})` : ""}`) : "";
      return { subject: title, html: layout(title, p(`Hello ${name}, your order is on its way.`) + tracking), text: title };
    }
    case "order_delivered": {
      const title = `Order ${order} delivered`;
      return { subject: title, html: layout(title, p(`Hello ${name}, your order has been delivered. We hope you enjoy it.`)), text: title };
    }
    case "order_cancelled": {
      const title = `Order ${order} cancelled`;
      return { subject: title, html: layout(title, p(`Hello ${name}, order ${order} has been cancelled.`)), text: title };
    }
    case "refund_confirmation": {
      const title = `Refund for ${order}`;
      const html = layout(title, p(`Hello ${name}, a refund of ${formatPaise(Number(data.amountPaise))} has been initiated. It usually reaches your account within 5 to 7 working days.`));
      return { subject: title, html, text: title };
    }
    case "return_confirmation": {
      const title = `Return request received for ${order}`;
      return { subject: title, html: layout(title, p(`Hello ${name}, we have received your return request. Our team will be in touch.`)), text: title };
    }
    case "abandoned_cart": {
      const title = "You left something in your cart";
      const html = layout(title, p(`Hello ${name}, your items are still waiting for you.`) + p(`<a href="${esc(String(data.resumeUrl))}" style="color:#3b4a2f;font-weight:bold">Return to your cart</a>`));
      return { subject: title, html, text: `${title}: ${String(data.resumeUrl)}` };
    }
    case "promotional": {
      const headline = esc(String(data.headline));
      const html = layout(headline, p(esc(String(data.body)).replace(/\n/g, "<br/>")) + p(`<a href="${esc(String(data.unsubscribeUrl))}" style="font-size:12px;color:#6b6b5e">Unsubscribe</a>`));
      return { subject: String(data.headline), html, text: `${String(data.body)}\n\nUnsubscribe: ${String(data.unsubscribeUrl)}` };
    }
    case "low_stock_admin": {
      const title = `Low stock: ${esc(String(data.productName))}`;
      const html = layout(title, p(`SKU ${esc(String(data.sku))} has ${Number(data.available)} units available.`));
      return { subject: title, html, text: `Low stock: ${String(data.productName)} (${String(data.sku)}): ${String(data.available)} available.` };
    }
    case "return_request_admin": {
      const title = `Return requested for ${order}`;
      const html = layout(title, p(`Reason: ${esc(String(data.reason))}`));
      return { subject: title, html, text: `${title}. Reason: ${String(data.reason)}` };
    }
  }
  throw new Error(`Unknown email template: ${template}`);
}
