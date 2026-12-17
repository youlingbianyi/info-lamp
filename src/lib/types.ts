import type { TemplateId } from "@/content/site";
import type { Attribution } from "@/lib/attribution";

export type EntryStatus = "pending" | "approved" | "rejected";

/** 对外展示的可信度（标注核验方式，不等于经历属实） */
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

/** 分项授权：投稿用途需明确勾选 */
export type StoryConsent = {
  /** 同意公开经历（必选） */
  publish: boolean;
  /** 同意以匿名方式公开展示 */
  anonymousPublish: boolean;
  /** 同意整理进视频 / 文章 / 研究报告 */
  contentReuse: boolean;
  /** 愿意接受后续联系 */
  contactOk: boolean;
  /** 允许用于去标识化统计分析 */
  analyticsOk: boolean;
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
  /** 分项授权（也冗余写在 answers.__consent 便于旧库兼容） */
  consent?: StoryConsent;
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
  consent: StoryConsent;
};

export type PublicStory = Omit<StoryEntry, "email" | "verifyToken" | "reports"> & {
  locked?: boolean;
  trustLabel: string;
};
