"use client";

import Link from "next/link";
import { BellOff, Clock, DollarSign, ExternalLink, Eye, Megaphone, Trophy, Video, Wallet } from "lucide-react";
import {
  campaignProgress, campaignStatus, formatCompact, formatDate, formatMoney, formatNumber, formatRange, postsThisWeek, profileCompletion, publishedPosts, summarize,
} from "@/lib/ambassador";
import { Skeleton } from "@/app/components/Skeleton";
import { cn } from "@/lib/utils";
import { useAmbassadorQuery } from "@/services/hooks/ambassador";
import type { Campaign, PortalData, Post, SupportInfo } from "@/services/dtos/ambassador";
import { getDocumentFile, getDocuments, getNotifications, getPortalData, getSupport } from "@/services/modules/ambassador";
import { useCreator } from "./CreatorContext";
import { NotificationItem } from "./NotificationItem";
import { PaymentRow } from "./PaymentsView";
import { PerformanceCharts } from "./PerformanceCharts";
import { Avatar, DownloadButton, EmptyState, focusRing, MetricCard, Panel, PlatformLabel, ProgressBar, QueryView, StatusBadge, Thumbnail } from "./ui";

const textLink = cn("rounded text-sm font-semibold text-brand-deep hover:underline", focusRing);

function ProfilePrompt() {
  const { creator } = useCreator();
  const { percent, next } = profileCompletion(creator);
  if (!next) return null;
  return (
    <Panel title={`Profile ${percent}% complete`} action={<Link href="/dashboard/settings" className={textLink}>Finish profile</Link>}>
      <ProgressBar percent={percent} label="Profile completion" />
      <p className="mt-2 text-sm text-ink-muted">Next: {next}</p>
    </Panel>
  );
}

function PeriodBanner({ campaign }: { campaign: Campaign }) {
  return (
    <p className="rounded-xl border border-line bg-surface-raised px-4 py-3 text-[15px] font-medium text-brand-deep">
      {campaign.name}: {formatRange(campaign.startDate, campaign.endDate)}. Post cutoff {formatDate(campaign.cutoffDate, false)}. Payment around {formatDate(campaign.paymentDate, false)}.
    </p>
  );
}

function ManagerCard({ manager }: { manager: NonNullable<SupportInfo["manager"]> }) {
  return (
    <div className="flex w-full items-center gap-3 rounded-xl border border-line bg-white p-2.5 sm:w-auto">
      <Avatar name={manager.name} className="size-10" />
      <div className="min-w-0 flex-1 text-sm sm:pr-4">
        <p className="font-semibold">{manager.name}</p>
        <p className="text-ink-muted">Your campaign manager</p>
      </div>
      <a href={`mailto:${manager.email}`} className={cn("flex h-10 items-center rounded-lg bg-ink px-4 text-sm font-semibold text-white hover:bg-ink/90", focusRing)}>
        Message
      </a>
    </div>
  );
}

function BonusBanner({ campaign, posts }: { campaign: Campaign; posts: Post[] }) {
  const earned = campaignProgress(campaign, posts).bonuses.filter((b) => b.earned);
  if (earned.length === 0) return null;
  const total = earned.reduce((sum, b) => sum + b.amount, 0);
  return (
    <div className="flex gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900 sm:px-5">
      <Trophy className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div>
        <p className="font-bold">Challenge complete! You&apos;ve earned a {formatMoney(total)} bonus on your {campaign.name} payment.</p>
        <p className="text-[15px]">{earned.map((b) => b.label).join(", ")}. It will show on your payment receipt.</p>
      </div>
    </div>
  );
}

function CampaignProgressPanel({ campaign, posts }: { campaign: Campaign; posts: Post[] }) {
  const progress = campaignProgress(campaign, posts);
  const week = postsThisWeek(campaign, posts);
  const counts = [
    ["Completed", progress.completed],
    ["In review", progress.inReview],
    ["Remaining", progress.remaining],
    ["Earned so far", formatMoney(progress.earnings)],
    ["Approved views", formatNumber(progress.views)],
  ];
  return (
    <Panel title="Campaign progress" className="lg:col-span-3" action={<Link href="/dashboard/campaigns" className={textLink}>View campaign</Link>}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <p className="font-serif text-xl font-semibold">{campaign.name}</p>
        <StatusBadge status={campaignStatus(campaign)} />
      </div>
      <p className="mt-1 text-sm text-ink-muted">{formatRange(campaign.startDate, campaign.endDate)}</p>
      <p className="mb-2 mt-5 text-sm font-semibold">{progress.completed} of {campaign.requiredPosts} posts completed</p>
      <ProgressBar percent={progress.percent} label={`${campaign.name} progress`} />
      <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-5">
        {counts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-[13px] text-ink-muted">{label}</dt>
            <dd className="text-lg font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 border-t border-line pt-4">
        <p className="text-sm font-semibold">This week: {week} of {campaign.postsPerWeek} posts</p>
        <p className="text-[13px] text-ink-muted">Monday to Sunday. Posts in review count.</p>
      </div>
    </Panel>
  );
}

function BonusPanel({ campaign, posts }: { campaign: Campaign; posts: Post[] }) {
  const { bonuses } = campaignProgress(campaign, posts);
  return (
    <Panel title="Bonuses" className="lg:col-span-2">
      <ul className="space-y-4">
        {bonuses.map((bonus) => (
          <li key={bonus.id}>
            <div className="mb-1.5 flex justify-between gap-3 text-sm">
              <span className="font-semibold">{bonus.label}</span>
              <span className="font-semibold tabular-nums">{formatMoney(bonus.amount)}</span>
            </div>
            <ProgressBar percent={Math.min(100, Math.floor((bonus.current / bonus.threshold) * 100))} label={bonus.label} />
            <p className="mt-1 text-[13px] text-ink-muted">
              {bonus.earned ? "Earned" : `${formatCompact(bonus.current)} of ${formatCompact(bonus.threshold)} ${bonus.metric}`}
            </p>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function TopPosts({ posts }: { posts: Post[] }) {
  const top = publishedPosts(posts).sort((a, b) => b.views - a.views).slice(0, 6);
  return (
    <Panel title="Top performing posts" action={<Link href="/dashboard/posts" className={textLink}>View all posts</Link>}>
      {top.length === 0 ? (
        <EmptyState icon={Video} title="No posts yet" body="Your most viewed posts will show here once you submit some." />
      ) : (
        <ul className="relative -mx-5 flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 lg:grid lg:grid-cols-6">
          {top.map((post) => (
            <li key={post.id} className="w-40 shrink-0 snap-start lg:w-auto">
              <a href={post.url} target="_blank" rel="noopener noreferrer" className={cn("group block rounded-lg", focusRing)}>
                <Thumbnail src={post.thumbnailUrl} title={post.title} platform={post.platform} className="aspect-[9/16] w-full" />
                <span className="sr-only">{post.title}</span>
                <span className="mt-2 flex items-center justify-between text-[13px] text-ink-muted">
                  <PlatformLabel platform={post.platform} />
                  <ExternalLink className="size-3.5 group-hover:text-brand" aria-label="Opens the original post" />
                </span>
                <span className="mt-1 block font-bold tabular-nums">{formatNumber(post.views)} views</span>
                <span className="block text-[13px] text-ink-muted">{formatDate(post.publishedAt)}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function RecentActivity() {
  const query = useAmbassadorQuery(getNotifications);
  return (
    <Panel title="Recent activity">
      {query.error ? (
        <p role="alert" className="text-sm">
          {query.error} <button type="button" onClick={query.reload} className={textLink}>Try again</button>
        </p>
      ) : !query.data ? (
        <Skeleton className="h-48 bg-surface-raised" />
      ) : query.data.length === 0 ? (
        <EmptyState icon={BellOff} title="Nothing here yet" body="Post reviews, payments and bonuses will show up here." />
      ) : (
        <ul className="-my-3 divide-y divide-line">
          {query.data.slice(0, 5).map((item) => <NotificationItem key={item.id} item={item} />)}
        </ul>
      )}
    </Panel>
  );
}

function LatestPayments({ payments, campaigns }: PortalData) {
  return (
    <Panel title="Payments" action={<Link href="/dashboard/payments" className={textLink}>View all payments</Link>}>
      {payments.length === 0 ? (
        <EmptyState icon={Wallet} title="No payments yet" body="Your first payment will show here after your first campaign closes." />
      ) : (
        <ul className="-mx-5 -mb-5 divide-y divide-line border-t border-line">
          {payments.slice(0, 3).map((p) => <PaymentRow key={p.id} payment={p} campaign={campaigns.find((c) => c.id === p.campaignId)?.name ?? "Campaign"} />)}
        </ul>
      )}
    </Panel>
  );
}

function ContractPanel() {
  const contract = useAmbassadorQuery(getDocuments).data?.find((d) => d.category === "Contract");
  return (
    <Panel title="Your documents" action={<Link href="/dashboard/documents" className={textLink}>View all</Link>}>
      {contract ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm">
            <p className="font-semibold">{contract.name}</p>
            <p className="text-ink-muted">Uploaded {formatDate(contract.uploadedAt)}</p>
          </div>
          <DownloadButton label="Download" fileName={contract.fileName} getFile={() => getDocumentFile(contract)} />
        </div>
      ) : (
        <p className="text-sm text-ink-muted">Guidelines and brand files are ready to download.</p>
      )}
    </Panel>
  );
}

function Overview({ data }: { data: PortalData }) {
  const { campaigns, posts, payments } = data;
  const { creator } = useCreator();
  const manager = useAmbassadorQuery(getSupport).data?.manager;
  const current = campaigns.find((c) => campaignStatus(c) === "active");
  const summary = summarize(campaigns, posts, payments);
  return (
    <div className="space-y-6">
      {current && <PeriodBanner campaign={current} />}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-[28px] font-semibold leading-tight tracking-[-0.01em] sm:text-[34px]">Welcome back, {creator.name.split(" ")[0]}</h1>
          <p className="mt-1 text-[15px] text-ink-muted">{current ? "Here is what you have earned so far." : "You have no active campaign right now."}</p>
        </div>
        {manager && <ManagerCard manager={manager} />}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <MetricCard label="Total earnings" value={formatMoney(summary.earnings)} icon={DollarSign} change={summary.change.earnings} note="Approved posts and bonuses" />
        <MetricCard label="Pending earnings" value={formatMoney(summary.pending)} icon={Clock} note="Estimate until we review the payment" />
        <MetricCard label="Total views" value={formatNumber(summary.views)} icon={Eye} change={summary.change.views} note="Organic views on your posts" />
        <MetricCard label="Published posts" value={formatNumber(summary.posts)} icon={Video} change={summary.change.posts} note="Across all campaigns" />
      </div>

      {current ? (
        <>
          <BonusBanner campaign={current} posts={posts} />
          <div className="grid gap-5 lg:grid-cols-5">
            <CampaignProgressPanel campaign={current} posts={posts} />
            <BonusPanel campaign={current} posts={posts} />
          </div>
        </>
      ) : (
        <Panel>
          <EmptyState icon={Megaphone} title="No active campaign" body="When you are added to a campaign, its targets, deadlines and bonuses will show here." />
        </Panel>
      )}

      <LatestPayments {...data} />
      {posts.length > 0 && <PerformanceCharts {...data} />}
      <TopPosts posts={posts} />

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <RecentActivity />
        <div className="min-w-0 space-y-5">
          <ProfilePrompt />
          <ContractPanel />
          <Panel title="Got a question?" action={<Link href="/dashboard/support" className={textLink}>Contact support</Link>}>
            <p className="text-sm text-ink-muted">Ask about payments, campaign rules, post reviews or your account.</p>
          </Panel>
        </div>
      </div>
    </div>
  );
}

export function OverviewView() {
  return <QueryView query={useAmbassadorQuery(getPortalData)}>{(data) => <Overview data={data} />}</QueryView>;
}
