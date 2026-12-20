/**
 * Demo data for the ambassador portal. Fictional people and numbers.
 * Dates are relative to today so there is always an active campaign.
 * Only services/modules/ambassador.ts may import this file.
 */
import { addDays, campaignProgress, earningEvents, postEarnings, today } from "@/lib/ambassador";
import type {
  Campaign,
  CampaignParticipation,
  Creator,
  Document,
  Notification,
  Payment,
  PaymentStatus,
  Platform,
  Post,
  SupportInfo,
  SupportRequest,
  Transaction,
} from "../dtos/ambassador";

const now = today();
const day = (offset: number) => addDays(now, offset);
const at = (offset: number, time: string) => `${day(offset)}T${time}:00`;

export const DEMO_PASSWORD = "demo-ambassador";

export const creators: Creator[] = [
  {
    id: "cr_maya",
    name: "Maya Okafor",
    email: "maya@demo.alphawrite.ai",
    handle: "maya.writes.demo",
    phone: "",
    location: "Manchester, UK",
    bio: "Final-year history student. Study routines, essay planning and library vlogs.",
    joinedAt: day(-152),
    socials: {
      tiktok: "https://www.tiktok.com/@maya.writes.demo",
      instagram: "https://www.instagram.com/maya.writes.demo",
      youtube: "",
    },
    payout: { method: "paypal", account: "maya@demo.alphawrite.ai" },
    notifications: { payments: true, campaigns: true, postReviews: true, productNews: false },
    leaderboardVisible: true,
  },
  {
    // No campaigns, posts or payments: shows every empty state.
    id: "cr_jordan",
    name: "Jordan Ellis",
    email: "jordan@demo.alphawrite.ai",
    handle: "jordan.ellis.demo",
    phone: "",
    location: "",
    bio: "",
    joinedAt: day(-1),
    socials: { tiktok: "", instagram: "", youtube: "" },
    payout: { method: "paypal", account: "" },
    notifications: { payments: true, campaigns: true, postReviews: true, productNews: true },
    leaderboardVisible: true,
  },
];

const baseRequirements = [
  "Show AlphaWrite on screen for at least 5 seconds",
  "Label every post as a paid partnership",
  "Keep the post public for at least 60 days",
];

export const campaigns: Campaign[] = [
  {
    id: "cp_campus",
    name: "Back to Campus",
    summary: "Show how AlphaWrite fits into a first-week study setup.",
    startDate: day(-146),
    endDate: day(-112),
    cutoffDate: day(-110),
    paymentDate: day(-96),
    requiredPosts: 16,
    postsPerWeek: 4,
    platforms: ["tiktok", "instagram"],
    requirements: ["Feature your own desk or campus", ...baseRequirements],
    ratePerPost: 1200,
    ratePerThousandViews: 40,
    bonuses: [{ id: "campus_all", label: "Publish all 16 posts", metric: "posts", threshold: 16, amount: 7500 }],
  },
  {
    id: "cp_midterm",
    name: "Midterm Season",
    summary: "Honest revision content: from messy notes to a clear first draft.",
    startDate: day(-104),
    endDate: day(-68),
    cutoffDate: day(-66),
    paymentDate: day(-52),
    requiredPosts: 20,
    postsPerWeek: 4,
    platforms: ["tiktok", "instagram", "youtube"],
    requirements: ["Start from your own notes or outline", ...baseRequirements],
    ratePerPost: 1500,
    ratePerThousandViews: 45,
    bonuses: [
      { id: "mid_all", label: "Publish all 20 posts", metric: "posts", threshold: 20, amount: 10000 },
      { id: "mid_views", label: "Reach 250K organic views", metric: "views", threshold: 250000, amount: 10000 },
    ],
  },
  {
    id: "cp_essay",
    name: "Essay Week Sprint",
    summary: "Editing walkthroughs that show the before and after of a paragraph.",
    startDate: day(-60),
    endDate: day(-26),
    cutoffDate: day(-24),
    paymentDate: day(3),
    requiredPosts: 20,
    postsPerWeek: 4,
    platforms: ["tiktok", "instagram", "youtube"],
    requirements: ["Show one paragraph before and after editing", ...baseRequirements],
    ratePerPost: 1500,
    ratePerThousandViews: 50,
    bonuses: [
      { id: "essay_all", label: "Publish all 20 posts", metric: "posts", threshold: 20, amount: 10000 },
    ],
  },
  {
    id: "cp_finals",
    name: "Finals Focus",
    summary: "Help students get through finals with calmer, clearer writing sessions.",
    startDate: day(-21),
    endDate: day(9),
    cutoffDate: day(11),
    paymentDate: day(25),
    requiredPosts: 25,
    postsPerWeek: 6,
    platforms: ["tiktok", "instagram", "youtube"],
    requirements: [
      "Open with the hook in the first 2 seconds",
      "Mention one AlphaWrite feature by name",
      ...baseRequirements,
    ],
    ratePerPost: 1500,
    ratePerThousandViews: 50,
    bonuses: [
      { id: "finals_15", label: "Publish 15 posts", metric: "posts", threshold: 15, amount: 5000 },
      { id: "finals_all", label: "Publish all 25 posts", metric: "posts", threshold: 25, amount: 15000 },
      { id: "finals_views", label: "Reach 1M organic views", metric: "views", threshold: 1000000, amount: 25000 },
    ],
  },
  {
    id: "cp_newterm",
    name: "New Term Kickoff",
    summary: "Fresh-start routines and planning content for the first weeks of term.",
    startDate: day(18),
    endDate: day(48),
    cutoffDate: day(50),
    paymentDate: day(64),
    requiredPosts: 20,
    postsPerWeek: 5,
    platforms: ["tiktok", "instagram", "youtube"],
    requirements: ["Film at least 3 posts outside your home", ...baseRequirements],
    ratePerPost: 1800,
    ratePerThousandViews: 50,
    bonuses: [
      { id: "new_all", label: "Publish all 20 posts", metric: "posts", threshold: 20, amount: 12500 },
      { id: "new_views", label: "Reach 500K organic views", metric: "views", threshold: 500000, amount: 15000 },
    ],
  },
];

const TITLES = [
  "My 25-minute essay outline routine",
  "Turning lecture notes into a first draft",
  "Three edits that make a paragraph sound like you",
  "Study with me: library until closing",
  "Why my introductions kept getting marked down",
  "Reading your draft out loud actually works",
  "The topic sentence test",
  "How I plan 2,000 words without panicking",
  "Before and after: one clunky paragraph",
  "Sunday reset, student edition",
  "What my tutor wrote on my last essay",
  "Cutting 300 words without losing the point",
  "A calmer way to start a dissertation chapter",
  "Five phrases I stopped using in essays",
  "Finals week desk setup",
  "How I keep my own voice when I edit",
  "Citations first, writing second",
  "The messy draft nobody shows you",
  "One hour, one page: a realistic writing session",
  "Asking my flatmate to read my conclusion",
];

/** Small seeded generator so the demo numbers are the same on every load. */
function random(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

function postUrl(platform: Platform, handle: string, n: number) {
  const id = `demo${String(n).padStart(6, "0")}`;
  if (platform === "tiktok") return `https://www.tiktok.com/@${handle}/video/${id}`;
  if (platform === "instagram") return `https://www.instagram.com/reel/${id}/`;
  return `https://www.youtube.com/shorts/${id}`;
}

function makePosts(creator: { id: string; handle: string }, campaign: Campaign, count: number, seed: number, reach: number): Post[] {
  const next = random(seed);
  const last = campaign.endDate < now ? campaign.endDate : addDays(now, -1);
  const span = Math.round((Date.parse(last) - Date.parse(campaign.startDate)) / 86400000);
  return Array.from({ length: count }, (_, i) => {
    const platform = campaign.platforms[Math.floor(next() * campaign.platforms.length)];
    const hit = next() > 0.88 ? 5 : 1;
    return {
      id: `${creator.id}_${campaign.id}_${i + 1}`,
      creatorId: creator.id,
      campaignId: campaign.id,
      platform,
      url: postUrl(platform, creator.handle, seed * 100 + i),
      title: TITLES[(i * 7 + seed) % TITLES.length],
      publishedAt: addDays(campaign.startDate, Math.round(((i + next() * 0.6) / count) * span)),
      views: Math.round((1800 + next() * 16000) * hit * reach),
      status: "approved" as const,
    };
  });
}

const maya = creators[0];
const [campus, midterm, essay, finals] = campaigns;

const finalsPosts = makePosts(maya, finals, 21, 17, 1.1).map((post, i): Post => {
  if (i === 9) return { ...post, status: "rejected", rejectionReason: "The paid partnership label is missing. Add it and submit the post again." };
  return i >= 19 ? { ...post, status: "pending" } : post;
});

const peers: [name: string, handle: string, reach: number, visible: boolean][] = [
  ["Theo Lindqvist", "theo.studies.demo", 1.6, true],
  ["Amara Nwosu", "amara.notes.demo", 1.35, true],
  ["Priya Raman", "priya.drafts.demo", 1.2, true],
  ["Lucas Ferreira", "lucas.library.demo", 0.95, true],
  ["Hana Sato", "hana.essays.demo", 0.85, true],
  ["Callum Reid", "callum.campus.demo", 0.75, false],
  ["Zainab Yusuf", "zainab.writes.demo", 0.7, true],
  ["Elise Moreau", "elise.studies.demo", 0.6, true],
  ["Mateo Vargas", "mateo.notes.demo", 0.5, true],
];

export const peerCreators = peers.map(([name, handle, , leaderboardVisible], i) => ({
  id: `cr_peer_${i + 1}`,
  name,
  handle,
  avatarUrl: undefined as string | undefined,
  leaderboardVisible,
}));

export const posts: Post[] = [
  ...makePosts(maya, campus, 16, 3, 0.7),
  ...makePosts(maya, midterm, 20, 7, 0.9),
  ...makePosts(maya, essay, 20, 11, 1),
  ...finalsPosts,
  ...peerCreators.flatMap((peer, i) =>
    [campus, midterm, essay, finals].flatMap((campaign, c) =>
      makePosts(peer, campaign, campaign === finals ? 19 - i : campaign.requiredPosts - (i % 4), 100 + i * 10 + c, peers[i][2])
    )
  ),
];

export const participations: CampaignParticipation[] = campaigns.map((c) => ({
  creatorId: maya.id,
  campaignId: c.id,
  joinedAt: c.startDate < now ? c.startDate : day(-2),
}));

// Payments are built from the posts, so the two can never disagree.
function makePayment(campaign: Campaign, status: PaymentStatus, dates: Pick<Payment, "initiatedAt" | "completedAt">, suffix = ""): Payment {
  const id = `pay_${campaign.id.slice(3)}${suffix}`;
  const own = posts.filter((p) => p.creatorId === maya.id && p.campaignId === campaign.id && p.status === "approved");
  const base = own.length * campaign.ratePerPost;
  const views = own.reduce((total, p) => total + postEarnings(p, campaign), 0) - base;
  const earned = earningEvents(campaign, own).filter((e) => e.type === "bonus");
  const lines: Omit<Transaction, "id" | "paymentId">[] = [
    { type: "posts", description: `${own.length} approved posts`, amount: base },
    { type: "views", description: `${campaignProgress(campaign, own).views.toLocaleString("en-US")} organic views`, amount: views },
    ...earned.map((e) => ({
      type: "bonus" as const,
      description: `Bonus: ${campaign.bonuses.find((b) => b.id === e.bonusId)!.label}`,
      amount: e.amount,
    })),
  ];
  return {
    id,
    campaignId: campaign.id,
    periodStart: campaign.startDate,
    periodEnd: campaign.endDate,
    status,
    method: maya.payout.method,
    expectedAt: campaign.paymentDate,
    ...dates,
    description:
      status === "failed"
        ? "PayPal returned this payment because the account was not verified. It was sent again and paid."
        : `Approved posts, organic views and bonuses for ${campaign.name}.`,
    transactions: lines.map((line, i) => ({ ...line, id: `${id}_${i + 1}`, paymentId: id })),
    receiptAvailable: status === "paid",
  };
}

export const payments: Record<string, Payment[]> = {
  [maya.id]: [
    makePayment(finals, "pending", { initiatedAt: null, completedAt: null }),
    makePayment(essay, "processing", { initiatedAt: at(-1, "10:20"), completedAt: null }),
    makePayment(midterm, "paid", { initiatedAt: at(-49, "09:15"), completedAt: at(-47, "14:02") }),
    makePayment(midterm, "failed", { initiatedAt: at(-52, "09:00"), completedAt: null }, "_attempt1"),
    makePayment(campus, "paid", { initiatedAt: at(-96, "09:00"), completedAt: at(-94, "11:40") }),
  ],
};

const bonusDay = earningEvents(finals, finalsPosts).find((e) => e.bonusId === "finals_15")!.date;
const latest = finalsPosts[finalsPosts.length - 1];

export const notifications: Record<string, Notification[]> = {
  [maya.id]: [
    { id: "n1", type: "post", title: "New post recorded", body: `“${latest.title}” is in review.`, createdAt: `${latest.publishedAt}T18:40:00`, read: false },
    { id: "n2", type: "payment", title: "Payment on its way", body: "Your Essay Week Sprint payment is being processed.", createdAt: at(-1, "10:20"), read: false },
    { id: "n3", type: "bonus", title: "Bonus awarded", body: "You published 15 posts in Finals Focus and earned $50.00.", createdAt: `${bonusDay}T16:05:00`, read: false },
    { id: "n4", type: "campaign", title: "Campaign updated", body: "New Term Kickoff now pays $18.00 per approved post.", createdAt: at(-8, "12:00"), read: true },
    { id: "n5", type: "target", title: "Campaign target reached", body: "You published all 20 posts for Essay Week Sprint.", createdAt: at(-27, "19:30"), read: true },
    { id: "n6", type: "payment", title: "Payment completed", body: "Your Midterm Season payment was sent to PayPal.", createdAt: at(-47, "14:02"), read: true },
  ].sort((a, b) => b.createdAt.localeCompare(a.createdAt)) as Notification[],
  cr_jordan: [],
};

const programDocs: Document[] = [
  { id: "d_guidelines", name: "Content guidelines", category: "Content guidelines", fileName: "content-guidelines-sample.txt", uploadedAt: day(-150) },
  { id: "d_handbook", name: "Ambassador handbook", category: "Program documentation", fileName: "ambassador-handbook-sample.txt", uploadedAt: day(-150) },
  { id: "d_logo", name: "AlphaWrite logo (SVG)", category: "Brand asset", fileName: "alphawrite-logo.svg", uploadedAt: day(-150) },
  { id: "d_icon", name: "AlphaWrite app icon (SVG)", category: "Brand asset", fileName: "alphawrite-app-icon.svg", uploadedAt: day(-150) },
];

export const documents: Record<string, Document[]> = {
  [maya.id]: [
    { id: "d_finals", name: "Finals Focus agreement", category: "Campaign agreement", fileName: "finals-focus-agreement-sample.txt", uploadedAt: day(-23) },
    { id: "d_essay", name: "Essay Week Sprint agreement", category: "Campaign agreement", fileName: "essay-week-sprint-agreement-sample.txt", uploadedAt: day(-62) },
    { id: "d_contract", name: "Creator contract (signed)", category: "Contract", fileName: "creator-contract-sample.txt", uploadedAt: day(-151) },
    ...programDocs,
  ],
  cr_jordan: programDocs,
};

/** Documents served from /public instead of generated as sample text. */
export const documentAssets: Record<string, string> = {
  d_logo: "/brand/lockup.svg",
  d_icon: "/brand/app-icon.svg",
};

export const faqs: SupportInfo["faqs"] = [
  { question: "When do I get paid?", answer: "Each campaign has one payment date, shown on the campaign and on your overview. Payments cover approved posts up to the cutoff date." },
  { question: "How are organic views counted?", answer: "We count views on approved posts without paid promotion. Boosted views do not count toward earnings or bonuses." },
  { question: "Why was my post rejected?", answer: "Open My Posts to see the reason under the post. Most rejections are a missing partnership label. Fix it and submit the post again." },
  { question: "Can I post the same video on more than one platform?", answer: "Yes, if the campaign lists both platforms. Submit each link separately." },
  { question: "How do I change where I get paid?", answer: "Go to Settings, then Payment information. Changes apply to payments that have not started processing." },
];

export const manager: SupportInfo["manager"] = {
  name: "Renée Castellan",
  role: "Campaign manager",
  email: "support@alphawrite.ai",
  hours: "Monday to Friday, 9:00 to 17:00 GMT",
};

export const supportRequests: Record<string, SupportRequest[]> = {
  [maya.id]: [
    { id: "SR-1042", topic: "Post review", subject: "Label added to rejected post", message: "I added the paid partnership label. Can you review the post again?", createdAt: at(-3, "15:12"), status: "in_progress" },
    { id: "SR-0987", topic: "Payments", subject: "Midterm Season payment was returned", message: "PayPal returned the payment. My account is verified now.", createdAt: at(-51, "11:00"), status: "resolved" },
  ],
};
