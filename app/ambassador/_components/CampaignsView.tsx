"use client";

import { useState } from "react";
import { Check, ChevronDown, Megaphone } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { campaignProgress, campaignStatus, formatCompact, formatDate, formatMoney, formatRange } from "@/lib/ambassador";
import { cn } from "@/lib/utils";
import type { Campaign, CampaignStatus, Post } from "@/services/dtos/ambassador";
import { useAmbassadorQuery } from "@/services/hooks/ambassador";
import { getPortalData } from "@/services/modules/ambassador";
import { EmptyState, PageHeader, Panel, PlatformLabel, PortalButton, ProgressBar, QueryView, StatusBadge } from "./ui";

const TABS: { value: CampaignStatus; label: string; empty: string }[] = [
  { value: "active", label: "Active", empty: "When you are added to a campaign, it will show here." },
  { value: "upcoming", label: "Upcoming", empty: "Campaigns you join before they start will show here." },
  { value: "completed", label: "Completed", empty: "Campaigns move here after their last day." },
];

function CampaignCard({ campaign, posts }: { campaign: Campaign; posts: Post[] }) {
  const status = campaignStatus(campaign);
  const [open, setOpen] = useState(status === "active");
  const progress = campaignProgress(campaign, posts);
  const facts = [
    ["Posts required", String(campaign.requiredPosts)],
    ["Frequency", `${campaign.postsPerWeek} posts a week`],
    ["Post cutoff", formatDate(campaign.cutoffDate)],
    [status === "completed" ? "Payment date" : "Expected payment", formatDate(campaign.paymentDate)],
  ];
  return (
    <Panel>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-serif text-xl font-semibold">{campaign.name}</h2>
          <p className="text-sm text-ink-muted">{formatRange(campaign.startDate, campaign.endDate)}</p>
        </div>
        <StatusBadge status={status} />
      </div>
      <p className="mt-3 max-w-[65ch] text-[15px]">{campaign.summary}</p>
      {status !== "upcoming" && (
        <div className="mt-4">
          <div className="mb-2 flex flex-wrap justify-between gap-2 text-sm font-semibold">
            <span>{progress.completed} of {campaign.requiredPosts} posts completed</span>
            <span className="tabular-nums">{formatMoney(progress.earnings)} earned</span>
          </div>
          <ProgressBar percent={progress.percent} label={`${campaign.name} progress`} />
        </div>
      )}
      <dl className="mt-5 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-ink-muted">{label}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <div id={`${campaign.id}-details`} hidden={!open} className="mt-5 border-t border-line pt-5">
        <div className="grid gap-6 text-sm md:grid-cols-3">
          <div>
            <h3 className="mb-2 font-bold">Requirements</h3>
            <ul className="space-y-1.5">
              {campaign.requirements.map((item) => (
                <li key={item} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-2 font-bold">Payment</h3>
            <ul className="space-y-1.5">
              <li>{formatMoney(campaign.ratePerPost)} per approved post</li>
              <li>{formatMoney(campaign.ratePerThousandViews)} per 1,000 organic views</li>
            </ul>
            <h3 className="mb-2 mt-5 font-bold">Platforms</h3>
            <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
              {campaign.platforms.map((p) => <li key={p}><PlatformLabel platform={p} /></li>)}
            </ul>
          </div>
          <div>
            <h3 className="mb-2 font-bold">Bonuses</h3>
            <ul className="space-y-2.5">
              {progress.bonuses.map((bonus) => (
                <li key={bonus.id}>
                  <span className="flex justify-between gap-3 font-semibold"><span>{bonus.label}</span><span className="tabular-nums">{formatMoney(bonus.amount)}</span></span>
                  <span className="text-ink-muted">
                    {bonus.earned ? "Earned" : status === "completed" ? "Not reached" : `${formatCompact(bonus.current)} of ${formatCompact(bonus.threshold)} ${bonus.metric}`}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <PortalButton variant="ghost" className="-ml-3 mt-3 px-3" aria-expanded={open} aria-controls={`${campaign.id}-details`} onClick={() => setOpen(!open)}>
        {open ? "Hide details" : "Show details"}
        <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden />
      </PortalButton>
    </Panel>
  );
}

export function CampaignsView() {
  const query = useAmbassadorQuery(getPortalData);
  return (
    <>
      <PageHeader title="Campaigns" description="What each campaign asks for, what it pays and when it closes." />
      <QueryView query={query}>
        {({ campaigns, posts }) => (
          <Tabs defaultValue="active">
            <TabsList className="rounded-lg bg-surface-raised text-ink-muted max-sm:flex">
              {TABS.map(({ value, label }) => (
                <TabsTrigger key={value} value={value} className="rounded-md font-semibold focus-visible:ring-brand data-[state=active]:text-ink max-sm:flex-1 max-sm:px-2">
                  {label} ({campaigns.filter((c) => campaignStatus(c) === value).length})
                </TabsTrigger>
              ))}
            </TabsList>
            {TABS.map(({ value, label, empty }) => {
              const list = campaigns.filter((c) => campaignStatus(c) === value).sort((a, b) => b.startDate.localeCompare(a.startDate));
              return (
                <TabsContent key={value} value={value} className="space-y-4">
                  {list.map((c) => <CampaignCard key={c.id} campaign={c} posts={posts} />)}
                  {list.length === 0 && <Panel><EmptyState icon={Megaphone} title={`No ${label.toLowerCase()} campaigns`} body={empty} /></Panel>}
                </TabsContent>
              );
            })}
          </Tabs>
        )}
      </QueryView>
    </>
  );
}
