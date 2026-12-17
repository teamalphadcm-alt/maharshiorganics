import { beforeAll, describe, expect, it } from "vitest";
import { normalizeIndianMobile } from "@/lib/phone";

describe("normalizeIndianMobile", () => {
  it("accepts common Indian formats and returns E.164", () => {
    expect(normalizeIndianMobile("9876543210")).toBe("+919876543210");
    expect(normalizeIndianMobile("98765 43210")).toBe("+919876543210");
    expect(normalizeIndianMobile("+91 98765-43210")).toBe("+919876543210");
    expect(normalizeIndianMobile("919876543210")).toBe("+919876543210");
    expect(normalizeIndianMobile("09876543210")).toBe("+919876543210");
  });

  it("rejects numbers that are not valid Indian mobiles", () => {
    expect(normalizeIndianMobile("1234567890")).toBeNull(); // does not start with 6-9
    expect(normalizeIndianMobile("98765")).toBeNull();
    expect(normalizeIndianMobile("98765432101")).toBeNull();
    expect(normalizeIndianMobile("abcdefghij")).toBeNull();
    expect(normalizeIndianMobile("")).toBeNull();
  });
});

describe("OTP codes", () => {
  let gen: () => string;
  let hash: (phone: string, code: string, secret: string) => string;
  let same: (a: string, b: string) => boolean;

  beforeAll(async () => {
    ({ generateOtpCode: gen, hashOtpCode: hash, sameHash: same } = await import("@/lib/server/otp-code"));
  });

  it("generates six-digit codes", () => {
    for (let i = 0; i < 50; i++) expect(gen()).toMatch(/^\d{6}$/);
  });

  it("hashes deterministically and binds the hash to phone and secret", () => {
    const base = hash("+919876543210", "123456", "secret-one-that-is-long-enough-for-tests");
    expect(hash("+919876543210", "123456", "secret-one-that-is-long-enough-for-tests")).toBe(base);
    expect(hash("+919876543211", "123456", "secret-one-that-is-long-enough-for-tests")).not.toBe(base);
    expect(hash("+919876543210", "123457", "secret-one-that-is-long-enough-for-tests")).not.toBe(base);
    expect(hash("+919876543210", "123456", "a-different-secret-that-is-long-enough")).not.toBe(base);
    expect(base).not.toContain("123456");
  });

  it("compares hashes in constant time and rejects different lengths", () => {
    expect(same("abcd", "abcd")).toBe(true);
    expect(same("abcd", "abce")).toBe(false);
    expect(same("abcd", "abc")).toBe(false);
  });
});

describe("MSG91 WhatsApp client", () => {
  beforeAll(() => {
    process.env.MSG91_AUTH_KEY = "test-auth-key";
    process.env.MSG91_INTEGRATED_NUMBER = "919999999999";
    process.env.MSG91_WHATSAPP_TEMPLATE_ID = "otp_auth_template";
    process.env.MSG91_WHATSAPP_TEMPLATE_NAMESPACE = "test_namespace";
    process.env.MSG91_WHATSAPP_LANGUAGE_CODE = "en";
  });

  it("posts an authentication template to the official WhatsApp endpoint with the code", async () => {
    const { sendWhatsAppOtp } = await import("@/lib/server/msg91");
    const calls: { url: string; init: RequestInit }[] = [];
    const fakeFetch = (async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      return new Response(JSON.stringify({ type: "success" }), { status: 200 });
    }) as typeof fetch;

    await sendWhatsAppOtp("+919876543210", "482913", fakeFetch);

    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe("https://api.msg91.com/api/v5/whatsapp/whatsapp-outbound-message/bulk/");
    const headers = calls[0].init.headers as Record<string, string>;
    expect(headers.authkey).toBe("test-auth-key");
    const body = JSON.parse(String(calls[0].init.body));
    expect(body.integrated_number).toBe("919999999999");
    expect(body.content_type).toBe("template");
    const template = body.payload.template;
    expect(template.name).toBe("otp_auth_template");
    expect(template.namespace).toBe("test_namespace");
    expect(template.to_and_components[0].to).toEqual(["919876543210"]);
    expect(template.to_and_components[0].components.body_1.value).toBe("482913");
  });

  it("reports rejected credentials without exposing the code or the key", async () => {
    const { sendWhatsAppOtp, MessagingError } = await import("@/lib/server/msg91");
    const fakeFetch = (async () => new Response("denied", { status: 401 })) as typeof fetch;
    const err = await sendWhatsAppOtp("+919876543210", "482913", fakeFetch).catch((e) => e);
    expect(err).toBeInstanceOf(MessagingError);
    expect(err.reason).toBe("credentials");
    expect(String(err.message)).not.toContain("482913");
    expect(String(err.message)).not.toContain("test-auth-key");
  });

  it("treats a network failure as an unavailable provider", async () => {
    const { sendWhatsAppOtp, MessagingError } = await import("@/lib/server/msg91");
    const fakeFetch = (async () => {
      throw new TypeError("fetch failed");
    }) as unknown as typeof fetch;
    const err = await sendWhatsAppOtp("+919876543210", "482913", fakeFetch).catch((e) => e);
    expect(err).toBeInstanceOf(MessagingError);
    expect(err.reason).toBe("unavailable");
  });
});
