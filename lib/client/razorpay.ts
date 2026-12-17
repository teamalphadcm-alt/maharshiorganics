import { api } from "@/lib/client/api";

/** What the server returns from POST /api/checkout (Razorpay orders) or POST /api/orders/[id]/pay. */
export type RazorpayPaymentDetails = {
  keyId: string;
  razorpayOrderId: string;
  amountPaise: number;
  currency: string;
  orderId: string;
  orderNumber: string;
  prefill: { name: string; email: string; contact: string };
};

export type PaymentOutcome =
  /** The server verified the signature and recorded the payment (or it is still being captured). */
  | { kind: "verified"; status: "PAID" | "PENDING"; orderId: string }
  /** The customer closed the sheet without completing payment. The order stays unpaid and can be retried. */
  | { kind: "dismissed" }
  /** Verification failed on our side. */
  | { kind: "failed"; message: string };

type RazorpayResponse = { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string };
type RazorpayInstance = {
  on: (event: "payment.failed", cb: (r: { error?: { description?: string } }) => void) => void;
  open: () => void;
};
type RazorpayCtor = new (options: Record<string, unknown>) => RazorpayInstance;

declare global {
  interface Window {
    Razorpay?: RazorpayCtor;
  }
}

const SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";
let scriptPromise: Promise<void> | null = null;

/** Loads Razorpay's checkout.js once per page. */
export function loadRazorpayScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("Payment can only start in the browser"));
  if (window.Razorpay) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = SCRIPT_SRC;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        scriptPromise = null;
        reject(new Error("Could not load the payment window. Check your connection and try again."));
      };
      document.body.appendChild(script);
    });
  }
  return scriptPromise;
}

/**
 * Opens the Razorpay sheet for an order and resolves once the customer finishes, closes it, or we
 * have verified the result. The browser's success callback is never trusted on its own: the signature
 * is sent to /api/payments/verify, which checks it and fetches the payment from Razorpay.
 */
export async function payWithRazorpay(details: RazorpayPaymentDetails, onFailureNotice?: (message: string) => void): Promise<PaymentOutcome> {
  await loadRazorpayScript();
  const Razorpay = window.Razorpay;
  if (!Razorpay) throw new Error("Payment window did not load. Please try again.");

  return new Promise<PaymentOutcome>((resolve) => {
    let settled = false;
    const settle = (outcome: PaymentOutcome) => {
      if (settled) return;
      settled = true;
      resolve(outcome);
    };

    const rzp = new Razorpay({
      key: details.keyId,
      amount: details.amountPaise,
      currency: details.currency,
      name: "Maharshi Organics",
      description: `Order ${details.orderNumber}`,
      order_id: details.razorpayOrderId,
      prefill: details.prefill,
      theme: { color: "#2F5D3A" },
      handler: async (response: RazorpayResponse) => {
        try {
          const data = await api<{ status: "PAID" | "PENDING"; orderId: string }>("POST", "/api/payments/verify", {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
          settle({ kind: "verified", status: data.status, orderId: data.orderId ?? details.orderId });
        } catch (err) {
          settle({ kind: "failed", message: err instanceof Error ? err.message : "Payment could not be verified." });
        }
      },
      modal: {
        // Closing the sheet is not a failure: the order stays unpaid and can be retried.
        ondismiss: () => settle({ kind: "dismissed" }),
        escape: true,
        backdropclose: false,
      },
    });

    // A failed attempt can be retried inside the same sheet, so this only reports it and does not settle.
    rzp.on("payment.failed", (r) => onFailureNotice?.(r.error?.description ?? "The payment did not go through. You can try again."));
    rzp.open();
  });
}

export function describeOutcome(outcome: PaymentOutcome): string | null {
  if (outcome.kind === "dismissed") return "Payment was not completed. Your order is saved; you can pay for it below.";
  if (outcome.kind === "failed") return outcome.message;
  return null;
}
