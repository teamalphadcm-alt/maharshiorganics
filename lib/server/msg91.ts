import "server-only";
import { env, requireEnv } from "@/lib/server/env";

/** Delivery failure. `status` is the HTTP status from MSG91 (if any). The code and the key are never included. */
export class MessagingError extends Error {
  constructor(
    readonly reason: "unavailable" | "credentials" | "rejected",
    readonly status?: number,
  ) {
    super(reason);
    this.name = "MessagingError";
  }
}

const DEFAULT_BASE_URL = "https://api.msg91.com";
const ENDPOINT = "/api/v5/whatsapp/whatsapp-outbound-message/bulk/";

/**
 * Sends the OTP as a WhatsApp authentication template through MSG91's official WhatsApp API.
 * MSG91 only delivers the message here; the code is generated and verified by this app.
 */
export async function sendWhatsAppOtp(phoneE164: string, code: string, fetchImpl: typeof fetch = fetch): Promise<void> {
  const authKey = requireEnv("MSG91_AUTH_KEY");
  const integratedNumber = requireEnv("MSG91_INTEGRATED_NUMBER");
  const templateName = requireEnv("MSG91_WHATSAPP_TEMPLATE_ID");
  const namespace = requireEnv("MSG91_WHATSAPP_TEMPLATE_NAMESPACE");
  const languageCode = env().MSG91_WHATSAPP_LANGUAGE_CODE ?? "en";
  const baseUrl = (env().MSG91_API_BASE_URL ?? DEFAULT_BASE_URL).replace(/\/$/, "");

  const body = {
    integrated_number: integratedNumber,
    content_type: "template",
    payload: {
      messaging_product: "whatsapp",
      type: "template",
      template: {
        name: templateName,
        language: { code: languageCode, policy: "deterministic" },
        namespace,
        to_and_components: [
          {
            to: [phoneE164.replace(/^\+/, "")],
            components: {
              body_1: { type: "text", value: code },
              button_1: { subtype: "url", type: "text", value: code },
            },
          },
        ],
      },
    },
  };

  let res: Response;
  try {
    res = await fetchImpl(`${baseUrl}${ENDPOINT}`, {
      method: "POST",
      headers: { "content-type": "application/json", authkey: authKey },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new MessagingError("unavailable");
  }
  if (res.ok) return;
  if (res.status === 401 || res.status === 403) throw new MessagingError("credentials", res.status);
  if (res.status >= 500) throw new MessagingError("unavailable", res.status);
  throw new MessagingError("rejected", res.status);
}
