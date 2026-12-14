"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAuthOptional } from "@/services/hooks";
import { useSubscriptionStatus } from "@/services/hooks";
import { Skeleton } from "@/app/components/Skeleton";

const PLAN_WORDS: Record<string, string> = {
  basic: "500 words per request",
  pro: "2,000 words per request",
  premium: "4,000 words per request",
};

export default function AccountSummaryCard() {
  const auth = useAuthOptional();
  const { data: subscription, isLoading: subscriptionLoading } =
    useSubscriptionStatus({
      enabled:
        !!auth?.initialRefreshDone &&
        !!auth?.isAuthenticated &&
        !!auth?.accessToken &&
        !auth?.isLoading,
    });

  if (auth?.isLoading || !auth?.isAuthenticated) return null;

  const email = auth?.user?.email ?? "";
  const plan = (
    subscription?.plan_type ??
    auth?.user?.plan_type ??
    "free"
  ).toLowerCase();
  const isPaidPlan = ["basic", "pro", "premium"].includes(plan);
  const headingLabel = isPaidPlan
    ? `${plan.charAt(0).toUpperCase() + plan.slice(1)} Account`
    : "No active plan";
  const wordsLabel = PLAN_WORDS[plan] ?? "Subscribe to unlock all features";
  const credits = subscription?.remaining_credits ?? null;
  const showUpgrade =
    !isPaidPlan || (typeof credits === "number" && credits <= 0);
  const initial = (auth?.user?.name?.trim()?.[0] ??
    email.trim()[0] ??
    "?").toUpperCase();

  return (
    <section
      className="mx-auto max-w-[1180px] px-4 pt-6 pb-2 sm:px-6"
      aria-label="Account summary"
    >
      <div
        className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border bg-white px-5 py-3.5 shadow-[0_8px_24px_-12px_rgba(26,18,51,0.12)]"
        style={{ borderColor: "#efeaff" }}
      >
        <div className="flex min-w-0 items-center gap-4">
          <div
            className="flex size-10 shrink-0 items-center justify-center rounded-full font-semibold text-white"
            style={{ background: "#1a1233" }}
            aria-hidden
          >
            {initial}
          </div>
          <div className="min-w-0 space-y-0.5">
            <p className="m-0 text-[15px] font-bold text-ink">
              {headingLabel}
            </p>
            <p className="m-0 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-ink-muted">
              {email && (
                <span className="truncate" title={email}>
                  {email}
                </span>
              )}
              <span aria-hidden>·</span>
              <span>{wordsLabel}</span>
              <span aria-hidden>·</span>
              {subscriptionLoading ? (
                <Skeleton className="h-4 w-24 rounded-full" />
              ) : (
                <span>{credits ?? 0} credits remaining</span>
              )}
            </p>
          </div>
        </div>
        {showUpgrade && (
          <Link
            href="/#pricing"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-ink py-1.5 pl-1.5 pr-5 text-[13px] font-bold text-white transition hover:bg-ink/90"
          >
            <span
              className="flex size-7 items-center justify-center rounded-full"
              style={{ background: "#a88cf7" }}
              aria-hidden
            >
              <ArrowRight
                className="size-3.5"
                strokeWidth={2.5}
                style={{ color: "#1a1233" }}
              />
            </span>
            Upgrade to Pro
          </Link>
        )}
      </div>
    </section>
  );
}
