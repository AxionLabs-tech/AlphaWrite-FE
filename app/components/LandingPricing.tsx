"use client";

import { useState } from "react";
import Link from "next/link";
import { useCreateCheckoutSession } from "@/services/hooks";
import { Reveal, StaggerGroup, StaggerItem } from "./motion/Reveal";

function PlanCheck({
  circleFill,
  strokeColor,
}: {
  circleFill: string;
  strokeColor: string;
}) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      style={{ flex: "none" }}
    >
      <circle cx="12" cy="12" r="11" fill={circleFill} />
      <path
        d="M7 12.5l3.2 3L17 9"
        fill="none"
        stroke={strokeColor}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// --- Types (match backend / checkout) ---
type PlanId = "basic" | "pro" | "premium";
type BillingInterval = "weekly" | "monthly" | "yearly";

export interface CheckoutPayload {
  plan: "basic" | "pro" | "premium";
  billing_interval: BillingInterval;
}

// --- Plan data (single source of truth: limits + prices + copy) ---
interface PlanData {
  id: PlanId;
  name: string;
  tagline: string;
  priceUsd: number | null;
  priceCad: number | null;
  interval: BillingInterval | null;
  intervalsAvailable: BillingInterval[];
  // yearly display (per-month equivalent for label)
  priceYearlyUsd: number | null;
  priceYearlyCad: number | null;
  yearlyPerMonthUsd: number | null;
  yearlyPerMonthCad: number | null;
  wordsPerRequest: number;
  creditsPerPeriod: number;
  dailyRequests: number;
  features: string[];
}

const PLANS: PlanData[] = [
  {
    id: "basic",
    name: "Basic",
    tagline: "For students and casual writers.",
    priceUsd: 5.99,
    priceCad: 8.15,
    interval: "weekly",
    intervalsAvailable: ["weekly"],
    priceYearlyUsd: null,
    priceYearlyCad: null,
    yearlyPerMonthUsd: null,
    yearlyPerMonthCad: null,
    wordsPerRequest: 500,
    creditsPerPeriod: 10_000,
    dailyRequests: 10,
    features: [
      "500 words per request",
      "10,000 words per period",
      "10 requests per day",
      "Bypass AI detectors",
      "Basic Humanization Engine",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "For authors, educators, marketers, and learners.",
    priceUsd: 15.99,
    priceCad: 21.75,
    interval: null,
    intervalsAvailable: ["monthly", "yearly"],
    priceYearlyUsd: 167.88,
    priceYearlyCad: 228.32,
    yearlyPerMonthUsd: 13.99,
    yearlyPerMonthCad: 19.03,
    wordsPerRequest: 2_000,
    creditsPerPeriod: 20_000,
    dailyRequests: 20,
    features: [
      "2,000 words per request",
      "20,000 words per period",
      "20 requests per day",
      "Advanced AI detection & humanizing",
      "20 languages",
      "Plagiarism-free, error-free rewriting",
      "Unlimited AI detection",
      "Standard support",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    tagline: "For power users.",
    priceUsd: 30.99,
    priceCad: 42.15,
    interval: null,
    intervalsAvailable: ["monthly", "yearly"],
    priceYearlyUsd: 347.88,
    priceYearlyCad: 473.12,
    yearlyPerMonthUsd: 28.99,
    yearlyPerMonthCad: 39.43,
    wordsPerRequest: 4_000,
    creditsPerPeriod: 40_000,
    dailyRequests: 20,
    features: [
      "4,000 words per request",
      "40,000 words per period",
      "20 requests per day",
      "Advanced Turnitin Bypass",
      "Priority support",
      "Everything in Pro",
      "Fastest processing",
      "Undetectable results",
    ],
  },
];

// --- Display helpers (Stripe will show user's local currency at checkout) ---
function formatPrice(
  plan: PlanData,
  interval: BillingInterval
): { main: string; sub?: string } {
  if (plan.id === "basic") {
    const p = plan.priceUsd!;
    return {
      main: `$${p.toFixed(2)}/week`,
      sub: "Billed weekly",
    };
  }

  if (plan.id === "pro" || plan.id === "premium") {
    if (interval === "monthly") {
      const p = plan.priceUsd!;
      return { main: `$${p.toFixed(2)}/month` };
    }
    const perMo = plan.yearlyPerMonthUsd!;
    const total = plan.priceYearlyUsd!;
    return {
      main: `$${perMo.toFixed(2)}/month`,
      sub: `Billed annually ($${total.toFixed(2)}/year)`,
    };
  }

  return { main: "" };
}

/** Build payload for checkout API. Only for paid plans; do not send monthly/yearly for basic. */
export function buildCheckoutPayload(
  plan: "basic" | "pro" | "premium",
  billingInterval: BillingInterval
): CheckoutPayload {
  if (plan === "basic" && billingInterval !== "weekly") {
    throw new Error("Backend only supports basic + weekly");
  }
  return { plan, billing_interval: billingInterval };
}

export default function LandingPricing() {
  const [interval, setInterval] = useState<BillingInterval>("monthly");
  const { createCheckoutSession, isLoading, error, resetError } = useCreateCheckoutSession();
  const [checkingOutPlan, setCheckingOutPlan] = useState<PlanId | null>(null);

  const handleCheckout = async (planId: PlanId) => {
    resetError();
    const billingInterval = planId === "basic" ? "weekly" : interval;
    const payload = buildCheckoutPayload(planId, billingInterval);
    setCheckingOutPlan(planId);
    const result = await createCheckoutSession({
      plan: payload.plan,
      billing_interval: payload.billing_interval,
    });
    setCheckingOutPlan(null);
    if (result?.url) {
      window.location.href = result.url;
    }
  };

  return (
    <section id="pricing" style={{ background: "#fcfbff" }}>
      <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-9 px-6 py-24">
        <Reveal
          as="header"
          className="flex max-w-[520px] flex-col items-center gap-3.5 text-center"
        >
          <span className="inline-flex items-center rounded-full border border-line bg-white px-3 py-[5px] text-[12px] font-bold text-ink">
            Pricing
          </span>
          <h2 className="m-0 font-serif text-[clamp(2rem,5vw,3rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-ink">
            Simple,{" "}
            <span className="italic" style={{ color: "#6642b6" }}>
              transparent
            </span>{" "}
            pricing.
          </h2>
          <p className="m-0 text-[17px] leading-[26px] text-ink-muted">
            Choose the plan that fits your needs. Limits match what the product
            enforces.
          </p>
        </Reveal>

        {error && (
          <div
            className="mx-auto mt-6 max-w-xl rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-700"
            role="alert"
          >
            {error}
          </div>
        )}

        {/* Monthly / Yearly toggle */}
        <div className="mt-10 flex justify-center">
          <div
            role="group"
            aria-label="Billing period"
            className="inline-flex items-center rounded-full border border-line bg-white p-1"
          >
            <button
              type="button"
              onClick={() => setInterval("monthly")}
              aria-pressed={interval === "monthly"}
              className={`rounded-full px-[22px] py-2.5 text-[14px] font-semibold transition ${
                interval === "monthly"
                  ? "bg-ink text-white"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setInterval("yearly")}
              aria-pressed={interval === "yearly"}
              className={`flex items-center gap-2 rounded-full px-[18px] py-2.5 text-[14px] font-bold transition ${
                interval === "yearly"
                  ? "bg-ink text-white"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              Annual
              <span
                className="rounded-full px-2 py-[3px] text-[11px] font-extrabold"
                style={{ background: "#c9b8ff", color: "#120d22" }}
              >
                Save 20%
              </span>
            </button>
          </div>
        </div>

        <StaggerGroup className="mt-9 grid w-full grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PLANS.map((plan) => {
            const effectiveInterval =
              plan.id === "basic"
                ? "weekly"
                : plan.intervalsAvailable.includes(interval)
                  ? interval
                  : "monthly";
            const { main, sub } = formatPrice(plan, effectiveInterval);
            const isPopular = plan.id === "pro";
            const showSave =
              (plan.id === "pro" || plan.id === "premium") &&
              interval === "yearly";

            const priceMain = main.split("/")[0];
            const pricePer = main.includes("/") ? "/" + main.split("/")[1] : "";

            if (isPopular) {
              return (
                <StaggerItem
                  key={plan.id}
                  className="v3-lift -my-1.5 flex min-h-[640px] flex-col gap-8 rounded-[28px] p-10 text-white shadow-[0_24px_60px_-20px_rgba(26,18,51,0.5)]"
                  style={{ background: "#1a1233" }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="m-0 text-[22px] font-extrabold">
                        {plan.name}
                      </h3>
                      <div
                        className="mt-2 text-[14px]"
                        style={{ color: "#b5aecb" }}
                      >
                        {plan.tagline}
                      </div>
                    </div>
                    <span
                      className="rounded-full px-3 py-1.5 text-[11px] font-extrabold tracking-[0.04em]"
                      style={{ background: "#c9b8ff", color: "#120d22" }}
                    >
                      MOST POPULAR
                    </span>
                  </div>

                  <div>
                    <div className="flex items-baseline gap-1">
                      <span className="font-serif text-[52px] font-extrabold leading-[56px] tracking-[-0.03em]">
                        {priceMain}
                      </span>
                      {pricePer && (
                        <span
                          className="text-[15px]"
                          style={{ color: "#b5aecb" }}
                        >
                          {pricePer}
                        </span>
                      )}
                    </div>
                    <div
                      className="mt-2 flex items-center gap-2 text-[13px]"
                      style={{ color: "#b5aecb" }}
                    >
                      {sub ?? "Cancel anytime"}
                      {showSave && (
                        <span
                          className="rounded-full px-2 py-[3px] text-[12px] font-bold"
                          style={{ background: "#2e2552", color: "#c9b8ff" }}
                        >
                          Save 20%
                        </span>
                      )}
                    </div>
                  </div>

                  <ul
                    className="m-0 flex flex-1 list-none flex-col gap-3.5 border-t pt-6 text-[15px] leading-[21px]"
                    style={{ borderColor: "#2e2552" }}
                  >
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-3">
                        <PlanCheck
                          circleFill="#c9b8ff"
                          strokeColor="#120d22"
                        />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => handleCheckout(plan.id)}
                    className="rounded-full py-4 text-center text-[15px] font-extrabold transition hover:opacity-90 disabled:opacity-70"
                    style={{ background: "#c9b8ff", color: "#120d22" }}
                  >
                    {checkingOutPlan === plan.id && isLoading
                      ? "Redirecting…"
                      : "Subscribe"}
                  </button>
                </StaggerItem>
              );
            }

            return (
              <StaggerItem
                key={plan.id}
                className="v3-lift flex min-h-[620px] flex-col gap-8 rounded-[28px] border bg-white p-10"
                style={{ borderColor: "#ece6fb" }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="m-0 text-[22px] font-extrabold text-ink">
                      {plan.name}
                    </h3>
                    <div className="mt-2 text-[14px] text-ink-muted">
                      {plan.tagline}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline gap-1">
                    <span className="font-serif text-[52px] font-extrabold leading-[56px] tracking-[-0.03em] text-ink">
                      {priceMain}
                    </span>
                    {pricePer && (
                      <span className="text-[15px] text-ink-muted">
                        {pricePer}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-[13px] text-ink-muted">
                    {sub ?? "Cancel anytime"}
                    {showSave && (
                      <span
                        className="rounded-full px-2 py-[3px] text-[12px] font-bold"
                        style={{ background: "#f3effd", color: "#6642b6" }}
                      >
                        Save 20%
                      </span>
                    )}
                  </div>
                </div>

                <ul
                  className="m-0 flex flex-1 list-none flex-col gap-3.5 border-t pt-6 text-[15px] leading-[21px] text-ink"
                  style={{ borderColor: "#ece6fb" }}
                >
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-3">
                      <PlanCheck circleFill="#1a1233" strokeColor="#ffffff" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleCheckout(plan.id)}
                  className="rounded-full bg-ink py-4 text-center text-[15px] font-bold text-white transition hover:bg-ink/90 disabled:opacity-70"
                >
                  {checkingOutPlan === plan.id && isLoading
                    ? "Redirecting…"
                    : "Subscribe"}
                </button>
              </StaggerItem>
            );
          })}
        </StaggerGroup>

        <p className="mt-9 text-center text-[15px] text-ink-muted">
          Cancel anytime. Need a custom plan?{" "}
          <Link href="#cta" className="font-bold text-ink hover:underline">
            Contact our sales team
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
