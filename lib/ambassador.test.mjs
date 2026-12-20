// Run with: npm run test:ambassador
import test from "node:test";
import assert from "node:assert/strict";
import {
  addDays, campaignProgress, campaignStatus, chartSeries, earningEvents, paymentTotals, postsThisWeek, summarize,
} from "./ambassador.ts";

const campaign = {
  id: "c", startDate: "2026-03-01", endDate: "2026-03-31", requiredPosts: 4,
  ratePerPost: 1000, ratePerThousandViews: 50,
  bonuses: [
    { id: "b1", metric: "posts", threshold: 2, amount: 5000 },
    { id: "b2", metric: "views", threshold: 100000, amount: 9000 },
  ],
};
const post = (publishedAt, views, status = "approved") => ({ campaignId: "c", publishedAt, views, status });
const posts = [
  post("2026-03-10", 4000), post("2026-03-02", 2000),
  post("2026-03-11", 8000, "pending"), post("2026-03-12", 99000, "rejected"),
];
const pay = (status, amount, completedAt = null, expectedAt = "2026-04-10") => ({
  status, completedAt, expectedAt, transactions: [{ amount }],
});

test("only approved posts earn, and a bonus lands on the post that crosses it", () => {
  const events = earningEvents(campaign, posts);
  assert.deepEqual(events.map((e) => [e.date, e.amount]), [
    ["2026-03-02", 1100], ["2026-03-10", 1200], ["2026-03-10", 5000],
  ]);
});

test("progress counts approved posts only", () => {
  const p = campaignProgress(campaign, posts);
  assert.deepEqual([p.completed, p.inReview, p.remaining, p.percent, p.earnings], [2, 1, 2, 50, 7300]);
  assert.deepEqual(p.bonuses.map((b) => b.earned), [true, false]);
});

test("campaign status includes its first and last day", () => {
  assert.equal(campaignStatus(campaign, "2026-02-28"), "upcoming");
  assert.equal(campaignStatus(campaign, "2026-03-01"), "active");
  assert.equal(campaignStatus(campaign, "2026-03-31"), "active");
  assert.equal(campaignStatus(campaign, "2026-04-01"), "completed");
});

test("failed payments count as neither paid nor pending", () => {
  const t = paymentTotals([pay("paid", 100, "2026-03-05"), pay("failed", 100), pay("pending", 30), pay("processing", 20, null, "2026-04-01")]);
  assert.deepEqual([t.paid, t.pending, t.next.status], [100, 50, "processing"]);
});

test("the last chart point equals the summary totals in every range", () => {
  const payments = [pay("paid", 1100, "2026-03-05T09:00:00")];
  const s = summarize([campaign], posts, payments, "2026-03-20");
  assert.equal(s.change.views, null);
  for (const range of ["4w", "12w", "all"]) {
    const last = chartSeries([campaign], posts, payments, range, "2026-03-20").at(-1);
    assert.deepEqual([last.views, last.earned, last.paid], [s.views, s.earnings, 1100], range);
  }
  assert.equal(chartSeries([campaign], posts, payments, "4w", "2026-03-20").length, 28);
  assert.equal(chartSeries([], [], [], "all", "2026-03-20").length, 1);
});

test("the posting week runs Monday to Sunday and skips rejected posts", () => {
  // 2026-03-09 is a Monday, 2026-03-15 the Sunday after it.
  assert.equal(postsThisWeek(campaign, posts, "2026-03-15"), 2);
  assert.equal(postsThisWeek(campaign, posts, "2026-03-09"), 0);
  assert.equal(postsThisWeek(campaign, posts, "2026-03-16"), 0);
  assert.equal(postsThisWeek(campaign, posts, "2026-03-08"), 1);
});

test("addDays survives month ends and clock changes", () => {
  assert.equal(addDays("2026-03-01", -1), "2026-02-28");
  assert.equal(addDays("2026-10-24", 2), "2026-10-26");
});
