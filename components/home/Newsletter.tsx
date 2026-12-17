"use client";

import { useId, useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { FadeIn } from "@/components/client";
import { waLink } from "@/lib/site";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Newsletter sign-up. There is no mailing-list backend in this project yet, so the
 * form validates the address and opens WhatsApp with a ready-to-send request to the
 * team, so nothing is lost. Swap the handler for an email provider when one is chosen.
 */
export default function Newsletter() {
  const inputId = useId();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = email.trim();
    if (!EMAIL_PATTERN.test(value)) {
      setError("Please enter a valid email address.");
      setStatus(null);
      return;
    }
    setError(null);
    window.open(waLink(`Hello Maharshi Organics! Please add me to your updates list: ${value}`), "_blank", "noopener,noreferrer");
    setStatus("WhatsApp is open with your request. Send the message to confirm your sign-up.");
    setEmail("");
  }

  return (
    <section className="container-x pb-16 md:pb-32" aria-labelledby="newsletter">
      <FadeIn className="grid items-center gap-8 rounded-3xl bg-chip px-5 py-10 sm:px-7 sm:py-12 md:grid-cols-2 md:gap-10 md:px-14 md:py-16">
        <div>
          <p className="eyebrow">Newsletter</p>
          <h2 id="newsletter" className="display-lg mt-4">Stay close to natural living.</h2>
          <p className="mt-5 max-w-md leading-relaxed text-ink/70">
            Be the first to hear about new products and store news from Rajajinagar.
          </p>
        </div>

        <form onSubmit={onSubmit} noValidate className="w-full">
          <label htmlFor={inputId} className="text-xs font-bold uppercase tracking-[0.14em] text-ink/60">
            Email address
          </label>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
              id={inputId}
              type="email"
              name="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              placeholder="you@example.com"
              aria-invalid={error ? true : undefined}
              aria-describedby={`${inputId}-msg`}
              className="min-h-12 flex-1 rounded-full border border-line bg-canvas px-5 text-sm text-ink placeholder:text-ink/40 focus:border-accent focus:outline-none"
            />
            <button type="submit" className="btn-primary min-h-12 px-7">
              Subscribe
              <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
          <p id={`${inputId}-msg`} role="status" aria-live="polite" className={`mt-3 min-h-5 text-sm ${error ? "text-red-700" : "text-ink/60"}`}>
            {error ?? status ?? "Submitting opens WhatsApp so our team can confirm your sign-up."}
          </p>
        </form>
      </FadeIn>
    </section>
  );
}
