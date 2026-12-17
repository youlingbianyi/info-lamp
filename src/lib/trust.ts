import type { PublicStory, StoryEntry, TrustLevel } from "@/lib/types";

export const TRUST_LABELS: Record<TrustLevel, string> = {
  anonymous: "本人自述 · 未独立核实",
  email: "联系渠道已验证",
  founder: "站长核对过关键点",
};

export const TRUST_HINTS: Record<TrustLevel, string> = {
  anonymous: "投稿者声称是亲身经历，站方未做额外核实。",
  email: "已确认能联系到投稿者；不等于经历内容全部属实。",
  founder: "站长核对过部分关键点；仍非司法级鉴定。",
};

export function trustLabelOf(entry: Pick<StoryEntry, "trustLevel">): string {
  return TRUST_LABELS[entry.trustLevel] || TRUST_LABELS.anonymous;
}

/** 对外返回时去掉邮箱等敏感字段 */
export function toPublicStory(
  entry: StoryEntry,
  extras?: Partial<PublicStory>,
): PublicStory {
  const {
    email: _e,
    verifyToken: _t,
    reports: _r,
    ...rest
  } = entry;
  return {
    ...rest,
    reportCount: entry.reportCount || entry.reports?.length || 0,
    trustLabel: trustLabelOf(entry),
    ...extras,
  };
}

export const REPORT_REASONS: { id: import("@/lib/types").ReportReason; label: string }[] =
  [
    { id: "ads", label: "像广告 / 引流" },
    { id: "fake", label: "不像真实经历" },
    { id: "privacy", label: "泄露隐私" },
    { id: "attack", label: "人身攻击 / 诽谤" },
    { id: "other", label: "其他" },
  ];
