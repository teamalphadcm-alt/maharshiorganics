import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { db } from "@/lib/server/db";
import { env, requireEnv } from "@/lib/server/env";
import { logError } from "@/lib/server/log";
import { renderEmail, type EmailTemplate, type EmailData } from "@/lib/server/emails";

let transporter: Transporter | undefined;

function transport(): Transporter {
  if (!transporter) {
    const port = Number(env().SMTP_PORT ?? 587);
    transporter = nodemailer.createTransport({
      host: requireEnv("SMTP_HOST"),
      port,
      secure: port === 465,
      auth: { user: requireEnv("SMTP_USER"), pass: requireEnv("SMTP_PASSWORD") },
    });
  }
  return transporter;
}

/** Sends one email over SMTP. Throws on failure; callers that must not fail use `notify`. */
export async function sendEmail(to: string, subject: string, html: string, text: string): Promise<void> {
  const fromName = env().SMTP_FROM_NAME ?? "Maharshi Organics";
  await transport().sendMail({
    from: `"${fromName}" <${requireEnv("SMTP_FROM_EMAIL")}>`,
    to,
    subject,
    html,
    text,
  });
}

/**
 * Sends a templated email and records the outcome. It never throws, so a mail outage
 * cannot roll back an order or payment. Failures are kept on the Notification row for retry.
 */
export async function notify<T extends EmailTemplate>(template: T, to: string, data: EmailData<T>, userId?: string): Promise<void> {
  let recordId: string | undefined;
  try {
    const record = await db.notification.create({ data: { template, recipient: to, userId, status: "QUEUED" } });
    recordId = record.id;
    const msg = renderEmail(template, data);
    await sendEmail(to, msg.subject, msg.html, msg.text);
    await db.notification.update({ where: { id: recordId }, data: { status: "SENT" } });
  } catch (err) {
    logError("email", err);
    if (recordId) {
      const message = err instanceof Error ? err.message : "Unknown error";
      await db.notification
        .update({ where: { id: recordId }, data: { status: "FAILED", error: message.slice(0, 300) } })
        .catch(() => undefined);
    }
  }
}
