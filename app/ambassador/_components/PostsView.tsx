"use client";

import { useState } from "react";
import { CheckCircle2, Clock, ExternalLink, Eye, SearchX, Video, XCircle } from "lucide-react";
import { Select } from "@/components/ui/input";
import { addDays, formatDate, formatMoney, formatNumber, postEarnings, publishedPosts, today } from "@/lib/ambassador";
import { cn } from "@/lib/utils";
import type { Campaign, PortalData, Post } from "@/services/dtos/ambassador";
import { useAmbassadorQuery } from "@/services/hooks/ambassador";
import { getPortalData } from "@/services/modules/ambassador";
import { SubmitPostDialog } from "./SubmitPostDialog";
import { EmptyState, focusRing, MetricCard, PageHeader, Panel, PlatformLabel, PLATFORMS, PortalButton, QueryView, StatusBadge, Thumbnail } from "./ui";

const PAGE_SIZE = 12;
const NO_FILTERS = { platform: "", campaign: "", status: "", days: "" };

function PostRow({ post, campaign }: { post: Post; campaign?: Campaign }) {
  const earnings = post.status === "approved" ? formatMoney(postEarnings(post, campaign)) : "–";
  return (
    <li className="grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-2 px-5 py-4 lg:grid-cols-[auto_minmax(0,1fr)_110px_100px_90px_80px_110px]">
      <Thumbnail src={post.thumbnailUrl} title="" platform={post.platform} className="h-14 w-11 p-0 max-lg:row-span-2 max-lg:self-start" />
      <div className="min-w-0 max-lg:col-span-2">
        <a href={post.url} target="_blank" rel="noopener noreferrer" className={cn("block rounded font-semibold hover:text-brand-deep hover:underline", focusRing)}>
          {post.title}
        </a>
        <p className="flex items-center gap-1 text-[13px] text-ink-muted">
          <span className="truncate">{post.url.replace(/^https:\/\/(www\.)?/, "")}</span>
          <ExternalLink className="size-3 shrink-0" aria-hidden />
        </p>
        <p className="text-[13px] text-ink-muted">{campaign?.name}</p>
        {post.rejectionReason && <p className="mt-1 text-[13px] text-red-800">{post.rejectionReason}</p>}
      </div>
      <dl className="flex flex-wrap gap-x-4 gap-y-1 text-sm lg:contents">
        <div><dt className="sr-only">Platform</dt><dd><PlatformLabel platform={post.platform} /></dd></div>
        <div><dt className="sr-only">Published</dt><dd className="text-ink-muted">{formatDate(post.publishedAt)}</dd></div>
        <div className="lg:text-right"><dt className="sr-only">Organic views</dt><dd className="tabular-nums">{formatNumber(post.views)}<span className="lg:hidden"> views</span></dd></div>
        <div className={cn("lg:text-right", post.status !== "approved" && "max-lg:hidden")}><dt className="sr-only">Earnings</dt><dd className="font-semibold tabular-nums">{earnings}</dd></div>
      </dl>
      <div className="self-start justify-self-end lg:self-center"><StatusBadge status={post.status} /></div>
    </li>
  );
}

function Posts({ posts, campaigns, reload }: PortalData & { reload: () => void }) {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const count = (status: Post["status"]) => formatNumber(posts.filter((p) => p.status === status).length);

  const since = filters.days && addDays(today(), -Number(filters.days));
  const shown = posts.filter(
    (p) =>
      (!filters.platform || p.platform === filters.platform) &&
      (!filters.campaign || p.campaignId === filters.campaign) &&
      (!filters.status || p.status === filters.status) &&
      p.publishedAt >= since
  );

  const select = (key: keyof typeof NO_FILTERS, label: string, all: string, options: [string, string][]) => (
    <Select
      aria-label={label}
      value={filters[key]}
      onChange={(e) => {
        setFilters({ ...filters, [key]: e.target.value });
        setLimit(PAGE_SIZE);
      }}
    >
      <option value="">{all}</option>
      {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
    </Select>
  );

  return (
    <>
      <PageHeader title="My posts" description="Every post you submitted, its review status and what it earned." action={<SubmitPostDialog campaigns={campaigns} onSubmitted={reload} />} />
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          <MetricCard label="Submitted" value={formatNumber(posts.length)} icon={Video} />
          <MetricCard label="Approved" value={count("approved")} icon={CheckCircle2} />
          <MetricCard label="In review" value={count("pending")} icon={Clock} />
          <MetricCard label="Rejected" value={count("rejected")} icon={XCircle} />
          <MetricCard label="Organic views" value={formatNumber(publishedPosts(posts).reduce((sum, p) => sum + p.views, 0))} icon={Eye} />
        </div>
        <Panel>
          {posts.length === 0 ? (
            <EmptyState icon={Video} title="No posts yet" body="Publish your first campaign video, then submit its link here for review." />
          ) : (
            <>
              <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {select("platform", "Platform", "All platforms", Object.entries(PLATFORMS).map(([value, { label }]) => [value, label]))}
                {select("campaign", "Campaign", "All campaigns", campaigns.filter((c) => posts.some((p) => p.campaignId === c.id)).map((c) => [c.id, c.name]))}
                {select("status", "Review status", "All statuses", [["approved", "Approved"], ["pending", "Pending"], ["rejected", "Rejected"]])}
                {select("days", "Date", "Any date", [["7", "Last 7 days"], ["30", "Last 30 days"], ["90", "Last 90 days"]])}
              </div>
              {shown.length === 0 ? (
                <EmptyState
                  icon={SearchX}
                  title="No posts match these filters"
                  body="Try a wider date range or another status."
                  action={<PortalButton variant="outline" onClick={() => setFilters(NO_FILTERS)}>Clear filters</PortalButton>}
                />
              ) : (
                <>
                  <div aria-hidden className="-mx-5 hidden grid-cols-[44px_minmax(0,1fr)_110px_100px_90px_80px_110px] gap-x-4 border-b border-line px-5 pb-2 text-[13px] font-semibold text-ink-muted lg:grid">
                    <span className="col-span-2">Post</span><span>Platform</span><span>Published</span>
                    <span className="text-right">Views</span><span className="text-right">Earned</span><span className="text-right">Status</span>
                  </div>
                  <ul className="-mx-5 divide-y divide-line">
                    {shown.slice(0, limit).map((p) => <PostRow key={p.id} post={p} campaign={campaigns.find((c) => c.id === p.campaignId)} />)}
                  </ul>
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 text-sm text-ink-muted">
                    <p role="status">Showing {Math.min(limit, shown.length)} of {shown.length}</p>
                    {shown.length > limit && <PortalButton variant="outline" onClick={() => setLimit(limit + PAGE_SIZE)}>Show more</PortalButton>}
                  </div>
                </>
              )}
            </>
          )}
        </Panel>
      </div>
    </>
  );
}

export function PostsView() {
  const query = useAmbassadorQuery(getPortalData);
  return <QueryView query={query}>{(data) => <Posts {...data} reload={query.reload} />}</QueryView>;
}
