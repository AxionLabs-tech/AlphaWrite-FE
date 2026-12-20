/**
 * DTOs for the ambassador portal (ambassador.alphawrite.ai).
 * Money is in integer cents. Days are "YYYY-MM-DD"; timestamps are ISO 8601.
 */

export type Platform = "tiktok" | "instagram" | "youtube";

export type PayoutMethod = "paypal" | "wise" | "bank_transfer";

export interface NotificationPreferences {
  payments: boolean;
  campaigns: boolean;
  postReviews: boolean;
  productNews: boolean;
}

export interface Creator {
  id: string;
  name: string;
  email: string;
  handle: string;
  phone: string;
  location: string;
  bio: string;
  avatarUrl?: string;
  joinedAt: string;
  socials: Record<Platform, string>;
  payout: {
    method: PayoutMethod;
    /** PayPal/Wise email, or the masked bank account. Never a full account number. */
    account: string;
  };
  notifications: NotificationPreferences;
  /** When false, other ambassadors never see this creator on the leaderboard. */
  leaderboardVisible: boolean;
}

export type CreatorUpdate = Partial<Omit<Creator, "id" | "joinedAt">>;

export type CampaignStatus = "active" | "upcoming" | "completed";

export interface CampaignBonus {
  id: string;
  label: string;
  metric: "posts" | "views";
  threshold: number;
  amount: number;
}

export interface Campaign {
  id: string;
  name: string;
  summary: string;
  startDate: string;
  endDate: string;
  /** Last day a post can be submitted and still count. */
  cutoffDate: string;
  paymentDate: string;
  requiredPosts: number;
  postsPerWeek: number;
  platforms: Platform[];
  requirements: string[];
  ratePerPost: number;
  ratePerThousandViews: number;
  bonuses: CampaignBonus[];
}

export interface CampaignParticipation {
  creatorId: string;
  campaignId: string;
  joinedAt: string;
}

export type PostStatus = "approved" | "pending" | "rejected";

export interface Post {
  id: string;
  creatorId: string;
  campaignId: string;
  platform: Platform;
  url: string;
  title: string;
  thumbnailUrl?: string;
  publishedAt: string;
  views: number;
  status: PostStatus;
  rejectionReason?: string;
}

export interface SubmitPostBody {
  campaignId: string;
  platform: Platform;
  url: string;
  title?: string;
  publishedAt: string;
}

export type PaymentStatus = "paid" | "processing" | "pending" | "failed";

/** One line item inside a payment. */
export interface Transaction {
  id: string;
  paymentId: string;
  type: "posts" | "views" | "bonus";
  description: string;
  amount: number;
}

export interface Payment {
  id: string;
  campaignId: string;
  periodStart: string;
  periodEnd: string;
  status: PaymentStatus;
  method: PayoutMethod;
  expectedAt: string;
  initiatedAt: string | null;
  completedAt: string | null;
  description: string;
  transactions: Transaction[];
  receiptAvailable: boolean;
}

export type NotificationType = "post" | "target" | "payment" | "bonus" | "campaign";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
}

export type DocumentCategory =
  | "Contract"
  | "Campaign agreement"
  | "Content guidelines"
  | "Brand asset"
  | "Program documentation";

export interface Document {
  id: string;
  name: string;
  category: DocumentCategory;
  fileName: string;
  uploadedAt: string;
}

/** Public fields only: never add email, payout or contact details here. */
export interface LeaderboardEntry {
  rank: number;
  creatorId: string;
  name: string;
  handle: string;
  avatarUrl?: string;
  posts: number;
  views: number;
  earnings: number;
}

export type LeaderboardPeriod = "all" | "90d" | "30d";

export interface LeaderboardParams {
  campaignId?: string;
  period: LeaderboardPeriod;
}

export type SupportTopic = "Payments" | "Campaigns" | "Post review" | "Account" | "Something else";

export interface SupportRequest {
  id: string;
  topic: SupportTopic;
  subject: string;
  message: string;
  createdAt: string;
  status: "open" | "in_progress" | "resolved";
}

export type SupportRequestBody = Pick<SupportRequest, "topic" | "subject" | "message">;

export interface SupportInfo {
  faqs: { question: string; answer: string }[];
  manager: { name: string; role: string; email: string; hours: string } | null;
  requests: SupportRequest[];
}

export interface LoginBody {
  email: string;
  password: string;
  remember: boolean;
}

/** Everything the portal pages derive their numbers from. */
export interface PortalData {
  campaigns: Campaign[];
  posts: Post[];
  payments: Payment[];
}
