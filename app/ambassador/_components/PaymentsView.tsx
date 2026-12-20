"use client";

import { useState } from "react";
import { CalendarClock, CheckCircle2, ChevronDown, Clock, Wallet } from "lucide-react";
import { formatDate, formatMoney, formatRange, paymentAmount, paymentTotals } from "@/lib/ambassador";
import { cn } from "@/lib/utils";
import type { Payment, PayoutMethod } from "@/services/dtos/ambassador";
import { useAmbassadorQuery } from "@/services/hooks/ambassador";
import { getPortalData, getReceipt } from "@/services/modules/ambassador";
import { DownloadButton, EmptyState, focusRing, MetricCard, PageHeader, Panel, QueryView, StatusBadge } from "./ui";

export const PAYOUT_METHODS: Record<PayoutMethod, string> = {
  paypal: "PayPal",
  wise: "Wise",
  bank_transfer: "Bank transfer",
};

export function PaymentRow({ payment, campaign }: { payment: Payment; campaign: string }) {
  const [open, setOpen] = useState(false);
  const details = [
    ["Payment method", PAYOUT_METHODS[payment.method]],
    ["Initiated", payment.initiatedAt ? formatDate(payment.initiatedAt) : "Not started"],
    ["Completed", payment.completedAt ? formatDate(payment.completedAt) : payment.status === "failed" ? "Not completed" : `Expected ${formatDate(payment.expectedAt)}`],
  ];
  return (
    <li>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls={`${payment.id}-details`}
        className={cn("flex w-full items-center gap-3 rounded-lg px-5 py-4 text-left hover:bg-surface-raised/50 sm:gap-4", focusRing)}
      >
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{campaign}</span>
          <span className="block text-sm text-ink-muted">{formatRange(payment.periodStart, payment.periodEnd)}</span>
        </span>
        <span className="flex flex-col items-end gap-1.5 sm:flex-row-reverse sm:items-center sm:gap-5">
          <span className="font-bold tabular-nums sm:w-24 sm:text-right">{formatMoney(paymentAmount(payment))}</span>
          <StatusBadge status={payment.status} />
        </span>
        <ChevronDown className={cn("size-4 shrink-0 text-ink-muted transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      <div id={`${payment.id}-details`} hidden={!open} className="px-5 pb-5">
        <div className="rounded-lg bg-background p-4 text-sm">
          <p>{payment.description}</p>
          <dl className="mt-4 grid gap-3 sm:grid-cols-3">
            {details.map(([label, value]) => (
              <div key={label}>
                <dt className="text-ink-muted">{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <ul className="mt-4 border-t border-line pt-3">
            {payment.transactions.map((line) => (
              <li key={line.id} className="flex justify-between gap-4 py-1">
                <span>{line.description}</span>
                <span className="font-semibold tabular-nums">{formatMoney(line.amount)}</span>
              </li>
            ))}
          </ul>
          {payment.receiptAvailable && (
            <div className="mt-4">
              <DownloadButton label="Download receipt" fileName={`receipt-${payment.id}.txt`} getFile={() => getReceipt(payment.id)} />
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

export function PaymentsView() {
  const query = useAmbassadorQuery(getPortalData);
  return (
    <>
      <PageHeader title="Payments" description="What you have been paid, what is on the way and what each payment covers." />
      <QueryView query={query}>
        {({ payments, campaigns }) => {
          const { paid, pending, next } = paymentTotals(payments);
          return (
            <div className="space-y-5">
              <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
                <MetricCard label="Total paid" value={formatMoney(paid)} icon={CheckCircle2} note="Since you joined" />
                <MetricCard label="Pending payments" value={formatMoney(pending)} icon={Clock} note="Processing and upcoming" />
                <MetricCard
                  label="Next expected payment"
                  value={next ? formatMoney(paymentAmount(next)) : "None"}
                  icon={CalendarClock}
                  note={next ? `Expected ${formatDate(next.expectedAt)}` : "Nothing is scheduled"}
                />
              </div>
              <Panel title="Payment history">
                {payments.length === 0 ? (
                  <EmptyState icon={Wallet} title="No payments yet" body="Your first payment will show here after your first campaign closes." />
                ) : (
                  <ul className="-mx-5 -mb-5 divide-y divide-line border-t border-line">
                    {payments.map((p) => <PaymentRow key={p.id} payment={p} campaign={campaigns.find((c) => c.id === p.campaignId)?.name ?? "Campaign"} />)}
                  </ul>
                )}
              </Panel>
            </div>
          );
        }}
      </QueryView>
    </>
  );
}
