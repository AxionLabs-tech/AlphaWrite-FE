"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import {
  AlertCircle, ArrowDownRight, ArrowUpRight, CheckCircle2, Clock, Instagram, Loader2, Music2, XCircle, Youtube,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/app/components/Skeleton";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AmbassadorQuery } from "@/services/hooks/ambassador";
import type { Platform } from "@/services/dtos/ambassador";

export const PLATFORMS: Record<Platform, { label: string; icon: LucideIcon }> = {
  tiktok: { label: "TikTok", icon: Music2 },
  instagram: { label: "Instagram", icon: Instagram },
  youtube: { label: "YouTube", icon: Youtube },
};

export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

/** The shared Button, restyled with the v3 brand tokens. */
export function PortalButton({ className, variant = "default", loading, children, disabled, ...props }: ButtonProps & { loading?: boolean }) {
  return (
    <Button
      type="button"
      variant={variant}
      disabled={disabled || loading}
      className={cn(
        "h-10 gap-2 whitespace-nowrap rounded-lg px-4 text-sm focus-visible:ring-brand",
        variant === "default" && "bg-brand shadow-none hover:bg-brand-deep",
        variant === "outline" && "border border-line text-ink hover:border-brand-light hover:bg-surface-raised",
        variant === "ghost" && "text-brand-deep hover:bg-surface-raised",
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </Button>
  );
}

export function PageHeader({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-serif text-[28px] font-semibold leading-tight tracking-[-0.01em] sm:text-[32px]">{title}</h1>
        <p className="mt-1 max-w-[60ch] text-[15px] text-ink-muted">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function Panel({ title, action, className, children }: { title?: string; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={cn("min-w-0 rounded-xl border border-line bg-white p-5", className)}>
      {title && (
        <div className="mb-4 flex min-h-8 flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

interface MetricCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  /** Percent change against the previous 30 days. */
  change?: number | null;
  note?: string;
}

export function MetricCard({ label, value, icon: Icon, change, note }: MetricCardProps) {
  const Arrow = (change ?? 0) < 0 ? ArrowDownRight : ArrowUpRight;
  return (
    <div className="min-w-0 rounded-xl border border-line bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2 text-sm font-medium text-ink-muted">
        {label}
        <Icon className="size-4 shrink-0 text-brand" aria-hidden />
      </div>
      <p className="mt-2 text-xl font-bold tabular-nums tracking-tight sm:text-[26px]">{value}</p>
      {change != null ? (
        <p className="mt-1 text-[13px] text-ink-muted">
          <span className={cn("inline-flex items-center gap-0.5 font-semibold", change < 0 ? "text-red-700" : "text-emerald-700")}>
            <Arrow className="size-3.5" aria-hidden />
            {change > 0 && "+"}
            {change}%
          </span>{" "}
          last 30 days vs. prior 30
        </p>
      ) : (
        note && <p className="mt-1 text-[13px] text-ink-muted">{note}</p>
      )}
    </div>
  );
}

const STATUS: Record<string, { label: string; tone: string; icon: LucideIcon }> = {
  paid: { label: "Paid", tone: "bg-emerald-50 text-emerald-800", icon: CheckCircle2 },
  approved: { label: "Approved", tone: "bg-emerald-50 text-emerald-800", icon: CheckCircle2 },
  resolved: { label: "Resolved", tone: "bg-emerald-50 text-emerald-800", icon: CheckCircle2 },
  active: { label: "Active", tone: "bg-emerald-50 text-emerald-800", icon: CheckCircle2 },
  processing: { label: "Processing", tone: "bg-sky-50 text-sky-800", icon: Loader2 },
  in_progress: { label: "In progress", tone: "bg-sky-50 text-sky-800", icon: Loader2 },
  upcoming: { label: "Upcoming", tone: "bg-sky-50 text-sky-800", icon: Clock },
  pending: { label: "Pending", tone: "bg-amber-50 text-amber-900", icon: Clock },
  open: { label: "Open", tone: "bg-amber-50 text-amber-900", icon: Clock },
  completed: { label: "Completed", tone: "bg-surface-raised text-ink-muted", icon: CheckCircle2 },
  failed: { label: "Failed", tone: "bg-red-50 text-red-800", icon: XCircle },
  rejected: { label: "Rejected", tone: "bg-red-50 text-red-800", icon: XCircle },
};

export function StatusBadge({ status }: { status: string }) {
  const { label, tone, icon: Icon } = STATUS[status];
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold", tone)}>
      <Icon className="size-3.5" aria-hidden />
      {label}
    </span>
  );
}

export function PlatformLabel({ platform }: { platform: Platform }) {
  const { label, icon: Icon } = PLATFORMS[platform];
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <Icon className="size-4 text-ink-muted" aria-hidden />
      {label}
    </span>
  );
}

export function ProgressBar({ percent, label }: { percent: number; label: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="h-2 overflow-hidden rounded-full bg-surface-raised">
      <div className="h-full rounded-full bg-brand" style={{ width: `${percent}%` }} />
    </div>
  );
}

export function Avatar({ name, src, className }: { name: string; src?: string; className?: string }) {
  const initials = name.split(" ").map((part) => part[0]).slice(0, 2).join("");
  return (
    <span className={cn("flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-raised text-xs font-bold text-brand-deep", className)} aria-hidden>
      {src ? <Image src={src} alt="" width={96} height={96} unoptimized className="size-full object-cover" /> : initials}
    </span>
  );
}

const COVER_TONE: Record<Platform, string> = {
  tiktok: "bg-ink text-white",
  instagram: "bg-brand-deep text-white",
  youtube: "bg-surface-raised text-ink",
};

/** Video cover. Falls back to the title on a brand tile until the API returns thumbnails. */
export function Thumbnail({ src, title, platform, className }: { src?: string; title: string; platform: Platform; className?: string }) {
  const Icon = PLATFORMS[platform].icon;
  if (src) return <Image src={src} alt="" width={240} height={320} unoptimized className={cn("shrink-0 rounded-lg object-cover", className)} />;
  return (
    <span aria-hidden className={cn("flex shrink-0 items-center justify-center rounded-lg p-3 text-center", COVER_TONE[platform], className)}>
      {title ? <span className="line-clamp-4 font-serif text-[17px] font-semibold leading-snug">{title}</span> : <Icon className="size-4" />}
    </span>
  );
}

export function EmptyState({ icon: Icon, title, body, action }: { icon: LucideIcon; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-4 py-10 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-surface-raised text-brand">
        <Icon className="size-5" aria-hidden />
      </span>
      <p className="mt-3 font-bold">{title}</p>
      <p className="mt-1 max-w-[44ch] text-sm text-ink-muted">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center rounded-xl border border-line bg-white px-4 py-12 text-center">
      <AlertCircle className="size-6 text-red-700" aria-hidden />
      <p className="mt-3 font-bold">This page did not load</p>
      <p className="mt-1 text-sm text-ink-muted">{message}</p>
      <PortalButton variant="outline" className="mt-4" onClick={onRetry}>Try again</PortalButton>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28 bg-surface-raised" />)}
      </div>
      <Skeleton className="h-64 bg-surface-raised" />
      <Skeleton className="h-40 bg-surface-raised" />
    </div>
  );
}

/** Skeleton, error with retry, or the loaded content. */
export function QueryView<T>({ query, children }: { query: AmbassadorQuery<T>; children: (data: T) => ReactNode }) {
  if (query.error) return <ErrorState message={query.error} onRetry={query.reload} />;
  if (query.data === null) return <PageSkeleton />;
  return children(query.data);
}

export const errorMessage = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong. Try again.");

export function DownloadButton({ label, fileName, getFile }: { label: string; fileName: string; getFile: () => Promise<Blob> }) {
  const [loading, setLoading] = useState(false);
  const download = async () => {
    setLoading(true);
    try {
      const url = URL.createObjectURL(await getFile());
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success(`${fileName} downloaded`);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };
  return <PortalButton variant="outline" className="h-9 px-3" loading={loading} onClick={download}>{label}</PortalButton>;
}
