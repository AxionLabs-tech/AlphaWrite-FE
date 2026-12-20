"use client";

import { useCallback, useState } from "react";
import { Trophy } from "lucide-react";
import { Select } from "@/components/ui/input";
import { formatCompact, formatMoney, formatNumber } from "@/lib/ambassador";
import { cn } from "@/lib/utils";
import type { LeaderboardPeriod } from "@/services/dtos/ambassador";
import { useAmbassadorQuery } from "@/services/hooks/ambassador";
import { getLeaderboard, getLeaderboardCampaigns } from "@/services/modules/ambassador";
import { useCreator } from "./CreatorContext";
import { Avatar, EmptyState, PageHeader, Panel, QueryView } from "./ui";

export function LeaderboardView() {
  const { creator } = useCreator();
  const [campaignId, setCampaignId] = useState("");
  const [period, setPeriod] = useState<LeaderboardPeriod>("all");
  const campaigns = useAmbassadorQuery(getLeaderboardCampaigns);
  const query = useAmbassadorQuery(useCallback(() => getLeaderboard({ campaignId, period }), [campaignId, period]));

  return (
    <>
      <PageHeader
        title="Leaderboard"
        description="Ambassadors ranked by organic views."
        action={
          <div className="flex w-full gap-3 sm:w-auto">
            <Select aria-label="Campaign" value={campaignId} onChange={(e) => setCampaignId(e.target.value)} className="sm:w-48">
              <option value="">All campaigns</option>
              {campaigns.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
            <Select aria-label="Period" value={period} onChange={(e) => setPeriod(e.target.value as LeaderboardPeriod)} className="sm:w-40">
              <option value="all">All time</option>
              <option value="90d">Last 90 days</option>
              <option value="30d">Last 30 days</option>
            </Select>
          </div>
        }
      />
      <QueryView query={query}>
        {(rows) => (
          <Panel>
            {rows.length === 0 ? (
              <EmptyState icon={Trophy} title="No rankings for this view" body="Nobody published for this campaign in the period you picked." />
            ) : (
              <table className="-my-2 w-full text-left text-sm">
                <caption className="sr-only">Ambassadors ranked by organic views</caption>
                <thead className="text-[13px] text-ink-muted">
                  <tr className="border-b border-line">
                    <th scope="col" className="w-10 py-2 font-semibold sm:w-14">Rank</th>
                    <th scope="col" className="py-2 font-semibold">Creator</th>
                    <th scope="col" className="hidden py-2 text-right font-semibold sm:table-cell">Posts</th>
                    <th scope="col" className="py-2 text-right font-semibold">Views</th>
                    <th scope="col" className="py-2 pl-3 text-right font-semibold">Earnings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((row) => {
                    const me = row.creatorId === creator.id;
                    return (
                      <tr key={row.creatorId} className={cn(me && "bg-surface-raised")}>
                        <td className={cn("py-3 pl-2 font-bold tabular-nums", row.rank > 3 && "font-semibold text-ink-muted")}>{row.rank}</td>
                        <td className="py-3">
                          <span className="flex items-center gap-3">
                            <Avatar name={row.name} src={row.avatarUrl} className={cn("max-sm:hidden", me && "bg-white")} />
                            <span className="min-w-0">
                              <span className="block font-semibold">{row.name}{me && <span className="font-normal text-ink-muted"> (you)</span>}</span>
                              <span className="block truncate text-[13px] text-ink-muted max-sm:max-w-[110px]">@{row.handle}</span>
                              <span className="text-[13px] text-ink-muted sm:hidden">{row.posts} posts</span>
                            </span>
                          </span>
                        </td>
                        <td className="hidden py-3 text-right tabular-nums sm:table-cell">{row.posts}</td>
                        <td className="py-3 text-right font-semibold tabular-nums"><span className="sm:hidden">{formatCompact(row.views)}</span><span className="max-sm:hidden">{formatNumber(row.views)}</span></td>
                        <td className="py-3 pl-3 pr-2 text-right tabular-nums">{formatMoney(row.earnings)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
            <p className="mt-5 text-[13px] text-ink-muted">
              {creator.leaderboardVisible
                ? "Other ambassadors can see your name, handle, posts, views and earnings here. You can turn this off in Settings."
                : "You are hidden from other ambassadors. Only you can see your row."}
            </p>
          </Panel>
        )}
      </QueryView>
    </>
  );
}
