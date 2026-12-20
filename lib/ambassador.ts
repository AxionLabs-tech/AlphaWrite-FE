/**
 * Pure calculations and formatting for the ambassador portal.
 * Every figure on screen comes from posts, campaigns and payments through here.
 */
import type {
  Campaign,
  CampaignStatus,
  Creator,
  Payment,
  Post,
} from "../services/dtos/ambassador";

// --- Days ---
export function parseDay(day: string): Date {
  return new Date(`${day.slice(0, 10)}T00:00:00`);
}

export function toDay(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(day: string, n: number): string {
  const date = parseDay(day);
  date.setDate(date.getDate() + n);
  return toDay(date);
}

export const today = () => toDay(new Date());

// --- Formatting ---
export function formatMoney(cents: number): string {
  return (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export const formatNumber = (n: number) => n.toLocaleString("en-US");

export const formatCompact = (n: number) =>
  n.toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 1 });

export function formatDate(day: string, withYear = true): string {
  return parseDay(day).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(withYear && { year: "numeric" }),
  });
}

export const formatRange = (start: string, end: string) =>
  `${formatDate(start, start.slice(0, 4) !== end.slice(0, 4))} – ${formatDate(end)}`;

// --- Campaigns ---
export function campaignStatus(campaign: Campaign, now = today()): CampaignStatus {
  if (now < campaign.startDate) return "upcoming";
  return now > campaign.endDate ? "completed" : "active";
}

export function postEarnings(post: Post, campaign: Campaign | undefined): number {
  if (!campaign || post.status !== "approved") return 0;
  return campaign.ratePerPost + Math.round((post.views / 1000) * campaign.ratePerThousandViews);
}

export interface EarningEvent {
  date: string;
  amount: number;
  type: "post" | "bonus";
  bonusId?: string;
}

/** Earnings in date order. A bonus lands on the day of the post that crosses its threshold. */
export function earningEvents(campaign: Campaign, posts: Post[]): EarningEvent[] {
  const approved = posts
    .filter((p) => p.campaignId === campaign.id && p.status === "approved")
    .sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
  const events: EarningEvent[] = [];
  const open = new Set(campaign.bonuses);
  const totals = { posts: 0, views: 0 };
  for (const post of approved) {
    totals.posts += 1;
    totals.views += post.views;
    events.push({ date: post.publishedAt, amount: postEarnings(post, campaign), type: "post" });
    for (const bonus of open) {
      if (totals[bonus.metric] < bonus.threshold) continue;
      open.delete(bonus);
      events.push({ date: post.publishedAt, amount: bonus.amount, type: "bonus", bonusId: bonus.id });
    }
  }
  return events;
}

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

export function campaignProgress(campaign: Campaign, posts: Post[]) {
  const own = posts.filter((p) => p.campaignId === campaign.id);
  const approved = own.filter((p) => p.status === "approved");
  const events = earningEvents(campaign, posts);
  const views = sum(approved.map((p) => p.views));
  return {
    completed: approved.length,
    inReview: own.filter((p) => p.status === "pending").length,
    remaining: Math.max(0, campaign.requiredPosts - approved.length),
    percent: Math.min(100, Math.round((approved.length / campaign.requiredPosts) * 100)),
    views,
    earnings: sum(events.map((e) => e.amount)),
    bonuses: campaign.bonuses.map((bonus) => ({
      ...bonus,
      current: bonus.metric === "posts" ? approved.length : views,
      earned: events.some((e) => e.bonusId === bonus.id),
    })),
  };
}

/** Posts published since Monday. Posts in review count, rejected ones do not. */
export function postsThisWeek(campaign: Campaign, posts: Post[], now = today()): number {
  const monday = addDays(now, -((parseDay(now).getDay() + 6) % 7));
  return publishedPosts(posts).filter(
    (p) => p.campaignId === campaign.id && p.publishedAt >= monday && p.publishedAt <= now
  ).length;
}

// --- Payments ---
export const paymentAmount = (payment: Payment) => sum(payment.transactions.map((t) => t.amount));

export function paymentTotals(payments: Payment[]) {
  const open = payments.filter((p) => p.status === "pending" || p.status === "processing");
  return {
    paid: sum(payments.filter((p) => p.status === "paid").map(paymentAmount)),
    pending: sum(open.map(paymentAmount)),
    next: open.sort((a, b) => a.expectedAt.localeCompare(b.expectedAt))[0] as Payment | undefined,
  };
}

// --- Overview ---
/** Rejected posts are not part of the program, so they never count as published. */
export const publishedPosts = (posts: Post[]) => posts.filter((p) => p.status !== "rejected");

/** Percent change, or null when there is nothing to compare with. */
export const percentChange = (current: number, previous: number) =>
  previous === 0 ? null : Math.round(((current - previous) / previous) * 100);

export function summarize(campaigns: Campaign[], posts: Post[], payments: Payment[], now = today()) {
  const events = campaigns.flatMap((c) => earningEvents(c, posts));
  const published = publishedPosts(posts);
  // Last 30 days against the 30 before them.
  const change = <T>(rows: T[], date: (row: T) => string, value: (row: T) => number) => {
    const between = (from: string, to: string) =>
      sum(rows.filter((r) => date(r) > from && date(r) <= to).map(value));
    const middle = addDays(now, -30);
    return percentChange(between(middle, now), between(addDays(now, -60), middle));
  };
  return {
    earnings: sum(events.map((e) => e.amount)),
    pending: paymentTotals(payments).pending,
    views: sum(published.map((p) => p.views)),
    posts: published.length,
    change: {
      earnings: change(events, (e) => e.date, (e) => e.amount),
      views: change(published, (p) => p.publishedAt, (p) => p.views),
      posts: change(published, (p) => p.publishedAt, () => 1),
    },
  };
}

export type ChartRange = "4w" | "12w" | "all";

export interface ChartPoint {
  date: string;
  /** Cumulative views, by the publication day of each post. */
  views: number;
  /** Posts published in this bucket. */
  posts: number;
  earned: number;
  paid: number;
}

/** Daily points for 4 weeks, weekly points for anything longer. */
export function chartSeries(
  campaigns: Campaign[],
  posts: Post[],
  payments: Payment[],
  range: ChartRange,
  now = today()
): ChartPoint[] {
  const published = publishedPosts(posts);
  const events = campaigns.flatMap((c) => earningEvents(c, posts));
  const paid = payments.filter((p) => p.status === "paid" && p.completedAt);
  const first = published.map((p) => p.publishedAt).sort()[0] ?? now;
  const step = range === "4w" ? 1 : 7;
  const start = range === "4w" ? addDays(now, -27) : range === "12w" ? addDays(now, -77) : first;

  const points: ChartPoint[] = [];
  for (let date = now; ; date = addDays(date, -step)) {
    const previous = addDays(date, -step);
    points.unshift({
      date,
      views: sum(published.filter((p) => p.publishedAt <= date).map((p) => p.views)),
      posts: published.filter((p) => p.publishedAt > previous && p.publishedAt <= date).length,
      earned: sum(events.filter((e) => e.date <= date).map((e) => e.amount)),
      paid: sum(paid.filter((p) => p.completedAt!.slice(0, 10) <= date).map(paymentAmount)),
    });
    if (date <= start) return points;
  }
}

// --- Creator ---
export function profileCompletion(creator: Creator) {
  const steps = [
    { label: "Add a profile picture", done: !!creator.avatarUrl },
    { label: "Write a short bio", done: !!creator.bio },
    { label: "Add your phone number", done: !!creator.phone },
    { label: "Add your location", done: !!creator.location },
    { label: "Connect a social account", done: Object.values(creator.socials).some(Boolean) },
    { label: "Add payment details", done: !!creator.payout.account },
  ];
  const done = steps.filter((s) => s.done).length;
  return {
    percent: Math.round((done / steps.length) * 100),
    next: steps.find((s) => !s.done)?.label,
  };
}
