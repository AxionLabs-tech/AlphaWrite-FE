/**
 * Ambassador portal API module.
 *
 * MOCK: there is no ambassador backend yet. Every function below is one API
 * call, with its intended endpoint noted above it. To go live, replace each body with
 * get/post/patch from ../apiClient; signatures and DTOs stay the same, so no
 * UI code changes. Edits live in memory and are gone after a page reload.
 */
import Cookies from "js-cookie";
import { addDays, earningEvents, formatDate, formatMoney, paymentAmount, publishedPosts, today } from "@/lib/ambassador";
import { ApiError } from "../apiClient";
import * as db from "../mocks/ambassador";
import type {
  Creator,
  CreatorUpdate,
  Document,
  LeaderboardEntry,
  LeaderboardParams,
  LoginBody,
  Notification,
  PortalData,
  Post,
  SubmitPostBody,
  SupportInfo,
  SupportRequest,
  SupportRequestBody,
} from "../dtos/ambassador";

/** Also read in middleware.ts. */
const SESSION_COOKIE = "aw_ambassador_session";

const delay = () => new Promise((resolve) => setTimeout(resolve, 350));

async function currentCreator(): Promise<Creator> {
  await delay();
  const creator = db.creators.find((c) => c.id === Cookies.get(SESSION_COOKIE));
  if (!creator) throw new ApiError("Your session has ended. Sign in again.", 401);
  return creator;
}

/** POST /ambassador/auth/login */
export async function login({ email, password, remember }: LoginBody): Promise<void> {
  await delay();
  const creator = db.creators.find((c) => c.email === email.trim().toLowerCase());
  if (!creator || password !== db.DEMO_PASSWORD) {
    throw new ApiError("That email and password do not match.", 401);
  }
  // shortcut: a readable cookie holding a demo id is not real auth, replace with an HttpOnly cookie set by the API.
  Cookies.set(SESSION_COOKIE, creator.id, {
    sameSite: "lax",
    secure: window.location.protocol === "https:",
    ...(remember && { expires: 30 }),
  });
}

/** POST /ambassador/auth/logout */
export function logout(): void {
  Cookies.remove(SESSION_COOKIE);
}

/** POST /ambassador/auth/forgot-password. Answers the same whether or not the account exists. */
export async function requestPasswordReset(email: string): Promise<void> {
  await delay();
  void email;
}

/** Sign-in details for the demo accounts. Delete with the mock. */
export const demoAccounts = db.creators.slice(0, 2).map((c) => ({
  email: c.email,
  password: db.DEMO_PASSWORD,
}));

/** GET /ambassador/me */
export async function getCreator(): Promise<Creator> {
  return { ...(await currentCreator()) };
}

/** PATCH /ambassador/me */
export async function updateCreator(patch: CreatorUpdate): Promise<Creator> {
  return { ...Object.assign(await currentCreator(), patch) };
}

/** POST /ambassador/me/password */
export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await currentCreator();
  if (currentPassword !== db.DEMO_PASSWORD) throw new ApiError("Your current password is not correct.", 400);
  void newPassword;
}

/** GET /ambassador/portal: the creator's campaigns, posts and payments. */
export async function getPortalData(): Promise<PortalData> {
  const { id } = await currentCreator();
  const joined = new Set(db.participations.filter((p) => p.creatorId === id).map((p) => p.campaignId));
  return {
    campaigns: db.campaigns.filter((c) => joined.has(c.id)),
    posts: db.posts
      .filter((p) => p.creatorId === id)
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    payments: db.payments[id] ?? [],
  };
}

/** POST /ambassador/posts */
export async function submitPost(body: SubmitPostBody): Promise<Post> {
  const { id } = await currentCreator();
  if (db.posts.some((p) => p.url === body.url && p.status !== "rejected")) {
    throw new ApiError("This post was already submitted.", 409);
  }
  const post: Post = {
    ...body,
    id: crypto.randomUUID(),
    creatorId: id,
    title: body.title?.trim() || "Untitled post",
    views: 0,
    status: "pending",
  };
  db.posts.push(post);
  return post;
}

/** GET /ambassador/notifications */
export async function getNotifications(): Promise<Notification[]> {
  const { id } = await currentCreator();
  return [...(db.notifications[id] ?? [])];
}

/** POST /ambassador/notifications/read */
export async function markNotificationsRead(): Promise<Notification[]> {
  const { id } = await currentCreator();
  db.notifications[id] = (db.notifications[id] ?? []).map((n) => ({ ...n, read: true }));
  return db.notifications[id];
}

/** GET /ambassador/leaderboard?campaign_id=&period=. The API must return public fields only. */
export async function getLeaderboard({ campaignId, period }: LeaderboardParams): Promise<LeaderboardEntry[]> {
  const me = await currentCreator();
  const since = period === "all" ? "" : addDays(today(), period === "30d" ? -30 : -90);
  return [...db.creators, ...db.peerCreators]
    .filter((c) => c.leaderboardVisible || c.id === me.id)
    .map((c) => {
      const posts = publishedPosts(db.posts).filter(
        (p) => p.creatorId === c.id && p.publishedAt > since && (!campaignId || p.campaignId === campaignId)
      );
      return {
        creatorId: c.id,
        name: c.name,
        handle: c.handle,
        avatarUrl: c.avatarUrl,
        posts: posts.length,
        views: posts.reduce((total, p) => total + p.views, 0),
        earnings: db.campaigns
          .filter((x) => !campaignId || x.id === campaignId)
          .flatMap((x) => earningEvents(x, db.posts.filter((p) => p.creatorId === c.id)))
          .reduce((total, e) => total + (e.date > since ? e.amount : 0), 0),
      };
    })
    .filter((row) => row.posts > 0)
    .sort((a, b) => b.views - a.views)
    .map((row, i) => ({ ...row, rank: i + 1 }));
}

/** GET /ambassador/leaderboard/campaigns: campaigns that can be picked as a filter. */
export async function getLeaderboardCampaigns(): Promise<{ id: string; name: string }[]> {
  await currentCreator();
  return db.campaigns.filter((c) => c.startDate <= today()).map(({ id, name }) => ({ id, name }));
}

/** GET /ambassador/documents */
export async function getDocuments(): Promise<Document[]> {
  const { id } = await currentCreator();
  return db.documents[id] ?? [];
}

/** GET /ambassador/documents/:id/file */
export async function getDocumentFile(doc: Document): Promise<Blob> {
  await currentCreator();
  const asset = db.documentAssets[doc.id];
  if (asset) {
    const res = await fetch(asset);
    if (!res.ok) throw new ApiError("The file could not be downloaded.", res.status);
    return res.blob();
  }
  return new Blob([`SAMPLE DOCUMENT\n\n${doc.name}\n\nThis is a placeholder from the portal demo. It is not a real agreement.\n`], { type: "text/plain" });
}

/** GET /ambassador/payments/:id/receipt */
export async function getReceipt(paymentId: string): Promise<Blob> {
  const { id, name } = await currentCreator();
  const payment = db.payments[id]?.find((p) => p.id === paymentId);
  if (!payment?.receiptAvailable) throw new ApiError("There is no receipt for this payment yet.", 404);
  const lines = [
    "SAMPLE RECEIPT (demo data, not a real payment)",
    "",
    `Receipt: ${payment.id}`,
    `Paid to: ${name}`,
    `Period: ${formatDate(payment.periodStart)} to ${formatDate(payment.periodEnd)}`,
    `Completed: ${formatDate(payment.completedAt!)}`,
    "",
    ...payment.transactions.map((t) => `${t.description}: ${formatMoney(t.amount)}`),
    "",
    `Total: ${formatMoney(paymentAmount(payment))}`,
  ];
  return new Blob([lines.join("\n")], { type: "text/plain" });
}

/** GET /ambassador/support */
export async function getSupport(): Promise<SupportInfo> {
  const { id } = await currentCreator();
  return { faqs: db.faqs, manager: db.manager, requests: db.supportRequests[id] ?? [] };
}

/** POST /ambassador/support/requests */
export async function createSupportRequest(body: SupportRequestBody): Promise<SupportRequest> {
  const { id } = await currentCreator();
  const request: SupportRequest = {
    ...body,
    id: `SR-${1043 + Object.values(db.supportRequests).flat().length}`,
    createdAt: `${today()}T${new Date().toTimeString().slice(0, 8)}`,
    status: "open",
  };
  db.supportRequests[id] = [request, ...(db.supportRequests[id] ?? [])];
  return request;
}
