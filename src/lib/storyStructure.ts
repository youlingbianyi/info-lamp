import type { PublicStory, StoryEntry } from "@/lib/types";

/** 统一阅读四块（与表单字段 key 对齐） */
export const STORY_BLOCKS = [
  {
    key: "situationBefore",
    title: "原来的情况",
    chapter: "起点",
    hint: "原行业/岗位、年限、为什么走到这一步",
  },
  {
    key: "preparation",
    title: "做了哪些准备",
    chapter: "准备",
    hint: "学习内容、准备时间、花费、踩过的坑",
  },
  {
    key: "outcome",
    title: "最后的结果",
    chapter: "结果",
    hint: "是否达成、实际工作内容、薪资变化（自愿写区间）",
  },
  {
    key: "oneTruth",
    title: "最想提醒后来者的一句话",
    chapter: "给后来者的话",
    hint: "具体事实即可，允许泼冷水",
  },
] as const;

const CHAPTER_ALIASES: Record<string, string> = {
  原来的情况: "起点",
  做了哪些准备: "准备",
  最后的结果: "结果",
  最想提醒后来者的一句话: "给后来者的话",
  经历正文: "正文",
};

export function chapterTitleOf(title: string): string {
  return CHAPTER_ALIASES[title] || title;
}

export type StoryBlockKey = (typeof STORY_BLOCKS)[number]["key"];

export function experienceYearOf(
  story: Pick<StoryEntry, "answers" | "createdAt">,
): string {
  const fromAnswers = story.answers?.experienceYear?.trim();
  if (fromAnswers) return fromAnswers;
  const y = story.createdAt?.slice(0, 4);
  return y || "";
}

export function blocksFromStory(
  story: Pick<StoryEntry | PublicStory, "answers" | "body">,
): { title: string; chapter: string; body: string }[] {
  const answers = story.answers || {};
  const fromAnswers = STORY_BLOCKS.map((b) => ({
    title: b.title,
    chapter: b.chapter,
    body: (answers[b.key] || "").trim(),
  })).filter((b) => b.body);

  if (fromAnswers.length >= 2) return fromAnswers;

  // 兼容旧正文：按 ## 标题拆
  const parsed: { title: string; chapter: string; body: string }[] = [];
  const parts = String(story.body || "").split(/^##\s+/m);
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const nl = trimmed.indexOf("\n");
    if (nl === -1) {
      parsed.push({
        title: "正文",
        chapter: chapterTitleOf("正文"),
        body: trimmed,
      });
      continue;
    }
    const title = trimmed.slice(0, nl).trim();
    const body = trimmed.slice(nl + 1).trim();
    if (body) {
      parsed.push({ title, chapter: chapterTitleOf(title), body });
    }
  }
  if (parsed.length) return parsed;

  if (story.body?.trim()) {
    return [
      {
        title: "经历正文",
        chapter: chapterTitleOf("经历正文"),
        body: story.body.trim(),
      },
    ];
  }
  return [];
}

export function trustSourceLine(
  trustLevel: string | undefined,
  trustLabel?: string,
): string {
  if (trustLevel === "founder") {
    return "信息来源：本人自述 · 站长核对过关键点（非司法鉴定）";
  }
  if (trustLevel === "email") {
    return "信息来源：本人自述 · 联系渠道已验证（内容未独立核实）";
  }
  return (
    trustLabel ||
    "信息来源：本人自述 · 未独立核实"
  );
}
