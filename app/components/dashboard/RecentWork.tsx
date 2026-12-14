"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FileText, ChevronDown, Copy, Check, ArrowRight } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { useUserHistory } from "@/services/hooks/history";
import type { HistoryItem } from "@/services/dtos/history";
import { Skeleton } from "@/app/components/Skeleton";

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", {
    month: "numeric",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

function truncate(str: string, maxLen: number) {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen).trimEnd() + "…";
}

export default function RecentWork() {
  const { data, isLoading, error, fetchHistory } = useUserHistory();
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    void fetchHistory({ page: 1, limit: 5 });
  }, [fetchHistory]);

  const items: HistoryItem[] = data?.history ?? [];
  const totalCount = data?.total_count ?? items.length;

  return (
    <section className="rounded-3xl bg-white p-8 shadow-[0_4px_24px_-4px_rgba(26,18,51,0.08),0_8px_16px_-6px_rgba(26,18,51,0.04)]">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-[22px] font-semibold tracking-[-0.015em] text-ink">
            Recent work
          </h2>
          <p className="mt-1 text-[14px] text-ink-muted">
            Your latest humanized texts
          </p>
        </div>
        <span
          className="inline-flex min-w-9 items-center justify-center rounded-full border px-3 py-1 text-[12px] font-bold text-ink"
          style={{ borderColor: "#e2dbf7", background: "#f3effd" }}
        >
          {totalCount}
        </span>
      </header>

      <div className="mt-6">
        {isLoading && items.length === 0 ? (
          <ul className="space-y-2.5">
            {Array.from({ length: 3 }).map((_, i) => (
              <li key={i}>
                <Skeleton className="h-16 w-full rounded-2xl" />
              </li>
            ))}
          </ul>
        ) : error ? (
          <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
            {error}
          </p>
        ) : items.length === 0 ? (
          <EmptyState />
        ) : (
          <ul className="space-y-2.5">
            {items.map((item) => (
              <RecentWorkRow
                key={item.id}
                item={item}
                open={openId === item.id}
                onToggle={() => setOpenId((prev) => (prev === item.id ? null : item.id))}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function EmptyState() {
  return (
    <div
      className="flex flex-col items-center gap-3 rounded-2xl border bg-surface-raised/40 px-6 py-10 text-center"
      style={{ borderColor: "#e2dbf7" }}
    >
      <span
        className="flex size-12 items-center justify-center rounded-2xl"
        style={{ background: "#e9e0ff", color: "#6642b6" }}
      >
        <FileText className="size-5" aria-hidden />
      </span>
      <p className="m-0 text-[15px] font-semibold text-ink">
        Nothing here yet
      </p>
      <p className="m-0 max-w-xs text-[13px] text-ink-muted">
        Humanize or check a piece of text and it will show up here.
      </p>
      <Link
        href="/#humanizer"
        className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-ink/90"
      >
        Try it now
        <ArrowRight className="size-3.5" strokeWidth={2.5} aria-hidden />
      </Link>
    </div>
  );
}

function RecentWorkRow({
  item,
  open,
  onToggle,
}: {
  item: HistoryItem;
  open: boolean;
  onToggle: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const result =
    item.type === "paraphrase" && item.paraphrased_texts?.length
      ? item.paraphrased_texts[0]
      : null;

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Couldn't copy");
    }
  };

  return (
    <li
      className="overflow-hidden rounded-2xl border bg-white transition"
      style={{ borderColor: open ? "#c9bdf0" : "#e2dbf7" }}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-surface-raised/40"
      >
        <span
          className="flex size-10 shrink-0 items-center justify-center rounded-xl"
          style={{ background: "#f3effd", color: "#6642b6" }}
          aria-hidden
        >
          <FileText className="size-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="m-0 text-[14px] font-semibold text-ink">
            {formatDate(item.created_at)}
          </p>
          <p className="m-0 text-[12px] text-ink-muted">
            {formatTime(item.created_at)}
          </p>
        </div>
        <span
          className="hidden items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold text-ink-muted sm:inline-flex"
          style={{ borderColor: "#e2dbf7" }}
        >
          {item.word_count} words · {item.type === "detection" ? "Detect" : "Humanize"}
        </span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="flex size-8 items-center justify-center rounded-full text-ink-muted"
          aria-hidden
        >
          <ChevronDown className="size-4" strokeWidth={2.2} />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div
              className="grid gap-4 border-t px-4 py-4 sm:grid-cols-2"
              style={{ borderColor: "#efeaff" }}
            >
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <p className="m-0 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-muted">
                    Original
                  </p>
                </div>
                <p
                  className="m-0 rounded-xl border p-3 text-[13px] leading-[20px] text-ink-muted"
                  style={{ borderColor: "#e2dbf7", background: "#fcfbff" }}
                >
                  {truncate(item.original_text, 280)}
                </p>
              </div>

              {result ? (
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <p
                      className="m-0 text-[11px] font-bold uppercase tracking-[0.14em]"
                      style={{ color: "#6642b6" }}
                    >
                      Humanized
                    </p>
                    <button
                      type="button"
                      onClick={() => handleCopy(result)}
                      className="inline-flex items-center gap-1 text-[12px] font-semibold text-ink-muted transition hover:text-ink"
                    >
                      {copied ? (
                        <>
                          <Check className="size-3.5" aria-hidden />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="size-3.5" aria-hidden />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <p
                    className="m-0 rounded-xl border p-3 text-[13px] leading-[20px] text-ink"
                    style={{ borderColor: "#c9bdf0", background: "#f3effd" }}
                  >
                    {truncate(result, 280)}
                  </p>
                </div>
              ) : (
                <div>
                  <p
                    className="m-0 text-[11px] font-bold uppercase tracking-[0.14em]"
                    style={{ color: "#6642b6" }}
                  >
                    Result
                  </p>
                  <p
                    className="mt-1.5 m-0 rounded-xl border p-3 text-[13px] leading-[20px] text-ink"
                    style={{ borderColor: "#c9bdf0", background: "#f3effd" }}
                  >
                    {item.type === "detection"
                      ? `Detection: ${item.prediction ?? "—"}${
                          typeof item.confidence === "number"
                            ? ` (${Math.round(item.confidence)}% confidence)`
                            : ""
                        }`
                      : "No result available."}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
