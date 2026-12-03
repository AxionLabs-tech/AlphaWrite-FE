"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  ChevronDown,
  Coins,
  CreditCard,
  LogIn,
  Mail,
  Send,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import AdminLayout from "../../../components/admin/AdminLayout";
import {
  useAdminUser,
  useSendWelcomeEmail,
  useUpdateUserPlan,
} from "@/services/hooks/admin";

const PLAN_OPTIONS = ["free", "basic", "pro", "premium"];

function planBadge(plan: string) {
  const styles: Record<string, string> = {
    premium: "bg-violet-50 text-[#8B5CF6] ring-violet-200/60",
    pro: "bg-blue-50 text-blue-600 ring-blue-200/60",
    basic: "bg-slate-50 text-slate-600 ring-slate-200/60",
    free: "bg-slate-50 text-slate-500 ring-slate-200/60",
  };
  return styles[plan] || styles.free;
}

function statusBadge(status: string) {
  const styles: Record<string, string> = {
    active: "bg-emerald-50 text-emerald-600 ring-emerald-200/60",
    inactive: "bg-amber-50 text-amber-600 ring-amber-200/60",
    cancelled: "bg-red-50 text-red-600 ring-red-200/60",
    trialing: "bg-blue-50 text-blue-600 ring-blue-200/60",
  };
  return styles[status] || styles.inactive;
}

function formatDate(iso: string | null | undefined, fallback = "—"): string {
  if (!iso) return fallback;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return fallback;
  return d.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatBox({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-200/60 bg-white p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p className="mt-1.5 text-xl font-bold tabular-nums text-slate-900">{value}</p>
        </div>
        <span className="flex size-10 items-center justify-center rounded-xl bg-violet-50">
          <Icon className="size-5 text-[#8B5CF6]" />
        </span>
      </div>
    </div>
  );
}

export default function AdminUserDetailPage() {
  const router = useRouter();
  const params = useParams<{ email: string }>();
  const email = decodeURIComponent(params.email);

  const { data: user, isLoading, notFound, refetch } = useAdminUser(email);
  const { updatePlan, isLoading: planLoading } = useUpdateUserPlan();
  const { sendWelcome, isLoading: welcomeLoading } = useSendWelcomeEmail();

  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const pendingPlan = selectedPlan ?? user?.plan_type ?? "free";
  const hasPlanChange = user ? pendingPlan !== user.plan_type : false;

  const handlePlanSave = async () => {
    if (!user || !hasPlanChange) return;
    const ok = await updatePlan(user.email, pendingPlan);
    if (ok) {
      toast.success(`Plan updated to ${pendingPlan}`);
      setSelectedPlan(null);
      void refetch();
    } else {
      toast.error("Failed to update plan");
    }
  };

  const handleWelcome = async () => {
    if (!user) return;
    const ok = await sendWelcome(user.email);
    if (ok) {
      toast.success(`Welcome email sent to ${user.email}`);
    } else {
      toast.error("Failed to send welcome email");
    }
  };

  return (
    <AdminLayout title="User Details" subtitle={email}>
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-700"
        >
          <ArrowLeft className="size-3.5" />
          Back
        </button>

        {isLoading ? (
          <UserDetailSkeleton />
        ) : notFound || !user ? (
          <div className="rounded-xl border border-slate-200/60 bg-white p-8 text-center text-sm text-slate-500">
            No user found with email <span className="font-mono text-slate-800">{email}</span>.
          </div>
        ) : (
          <>
            <div className="rounded-xl border border-slate-200/60 bg-white p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <span className="flex size-14 items-center justify-center rounded-full bg-violet-50 text-xl font-bold text-[#8B5CF6]">
                    {user.email.charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <p className="text-lg font-bold text-slate-900">{user.email}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${planBadge(user.plan_type)}`}>
                        {user.plan_type}
                      </span>
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${statusBadge(user.subscription_status)}`}>
                        {user.subscription_status}
                      </span>
                      {user.billing_interval && (
                        <span className="inline-flex rounded-full bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200/60">
                          {user.billing_interval}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleWelcome}
                    disabled={welcomeLoading}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 disabled:opacity-60"
                  >
                    <Send className="size-3.5" />
                    {welcomeLoading ? "Sending…" : "Welcome Email"}
                  </button>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatBox icon={Coins} label="Remaining Credits" value={user.remaining_credits.toLocaleString()} />
              <StatBox icon={TrendingUp} label="Total Requests" value={user.total_requests.toLocaleString()} />
              <StatBox icon={TrendingUp} label="Requests Today" value={user.requests_today.toLocaleString()} />
              <StatBox icon={Calendar} label="Joined" value={formatDate(user.created_at)} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200/60 bg-white p-5">
                <div className="mb-3 flex items-center gap-2">
                  <LogIn className="size-4 text-slate-500" />
                  <h3 className="text-sm font-bold text-slate-900">Last login</h3>
                </div>
                <p className="text-sm text-slate-700">{formatDate(user.last_login, "Never")}</p>
              </div>

              <div className="rounded-xl border border-slate-200/60 bg-white p-5">
                <div className="mb-3 flex items-center gap-2">
                  <Mail className="size-4 text-slate-500" />
                  <h3 className="text-sm font-bold text-slate-900">Contact</h3>
                </div>
                <p className="break-all text-sm text-slate-700">{user.email}</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/60 bg-white p-5">
              <div className="mb-3 flex items-center gap-2">
                <CreditCard className="size-4 text-slate-500" />
                <h3 className="text-sm font-bold text-slate-900">Change plan</h3>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <select
                    value={pendingPlan}
                    onChange={(e) => setSelectedPlan(e.target.value)}
                    disabled={planLoading}
                    className="appearance-none rounded-xl border border-slate-200 bg-white px-3 py-2 pr-8 text-sm font-semibold text-slate-800 focus:border-[#8B5CF6] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/20"
                  >
                    {PLAN_OPTIONS.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                </div>
                <button
                  type="button"
                  onClick={handlePlanSave}
                  disabled={!hasPlanChange || planLoading}
                  className="rounded-xl bg-[#8B5CF6] px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {planLoading ? "Saving…" : "Save"}
                </button>
                {hasPlanChange && (
                  <button
                    type="button"
                    onClick={() => setSelectedPlan(null)}
                    disabled={planLoading}
                    className="text-xs font-medium text-slate-500 hover:text-slate-700"
                  >
                    Cancel
                  </button>
                )}
              </div>
              <p className="mt-2 text-[11px] text-slate-500">
                Current plan: <span className="font-semibold text-slate-700">{user.plan_type}</span>
              </p>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}

function SkeletonLine({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-slate-200 ${className}`} />;
}

function UserDetailSkeleton() {
  return (
    <>
      {/* Header card */}
      <div className="rounded-xl border border-slate-200/60 bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="size-14 animate-pulse rounded-full bg-slate-200" />
            <div className="space-y-2">
              <SkeletonLine className="h-5 w-48" />
              <div className="flex gap-2">
                <SkeletonLine className="h-5 w-14 rounded-full" />
                <SkeletonLine className="h-5 w-16 rounded-full" />
                <SkeletonLine className="h-5 w-12 rounded-full" />
              </div>
            </div>
          </div>
          <SkeletonLine className="h-8 w-32 rounded-xl" />
        </div>
      </div>

      {/* 4 stat tiles */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-slate-200/60 bg-white p-5">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <SkeletonLine className="h-3 w-24" />
                <SkeletonLine className="h-5 w-20" />
              </div>
              <div className="size-10 animate-pulse rounded-xl bg-slate-200" />
            </div>
          </div>
        ))}
      </div>

      {/* 2 info cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-slate-200/60 bg-white p-5">
            <SkeletonLine className="mb-3 h-4 w-24" />
            <SkeletonLine className="h-4 w-40" />
          </div>
        ))}
      </div>

      {/* Change plan card */}
      <div className="rounded-xl border border-slate-200/60 bg-white p-5">
        <SkeletonLine className="mb-3 h-4 w-28" />
        <div className="flex items-center gap-3">
          <SkeletonLine className="h-9 w-32 rounded-xl" />
          <SkeletonLine className="h-9 w-20 rounded-xl" />
        </div>
      </div>
    </>
  );
}

