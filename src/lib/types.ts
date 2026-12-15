import type { TemplateId } from "@/content/site";
import type { Attribution } from "@/lib/attribution";

export type EntryStatus = "pending" | "approved" | "rejected";

/** 对外展示的可信度 */
export type TrustLevel = "anonymous" | "email" | "founder";

export type ReportReason =
  | "ads"
  | "fake"
  | "privacy"
  | "attack"
  | "other";

export type StoryReport = {
  reason: ReportReason;
  note?: string;
  at: string;
  fingerprint?: string;
};

export type StoryEntry = {
  id: string;
  name: string;
  industry: string;
  topic: TemplateId;
  /** 附带补充的侧重点 */
  extraTopics?: TemplateId[];
  title: string;
  summary: string;
  body: string;
  city: string;
  years: string;
  anonymous: boolean;
  status: EntryStatus;
  createdAt: string;
  source?: string;
  answers?: Record<string, string>;
  honestyConfirmed: boolean;
  trustLevel: TrustLevel;
  emailVerified: boolean;
  email?: string;
  verifyToken?: string;
  reports?: StoryReport[];
  reportCount?: number;
  /** 来源：平台 / 视频 / 专题 */
  attribution?: Attribution;
};

export type StoryInput = {
  name: string;
  industry: string;
  topic: TemplateId;
  extraTopics?: TemplateId[];
  title: string;
  body: string;
  city?: string;
  years?: string;
  anonymous?: boolean;
  source?: string;
  email?: string;
  answers?: Record<string, string>;
  honestyConfirmed: boolean;
  attribution?: Attribution;
};

export type PublicStory = Omit<StoryEntry, "email" | "verifyToken" | "reports"> & {
  locked?: boolean;
  trustLabel: string;
};
