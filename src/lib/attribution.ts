import { templates, type TemplateId } from "@/content/site";

export type Attribution = {
  from?: string;
  video?: string;
  topic?: string;
  capturedAt?: string;
};

const STORAGE_KEY = "pathlamp_attr";

const topicAlias: Record<string, TemplateId> = {
  "career-switch": "career-switch",
  转行: "career-switch",
  school: "school",
  学校: "school",
  择校: "school",
  升学: "school",
  major: "major",
  专业: "major",
  industry: "industry",
  行业: "industry",
  company: "company",
  公司: "company",
  工作: "company",
};

export function resolveTopicParam(raw?: string | null): TemplateId | undefined {
  if (!raw) return undefined;
  const key = raw.trim();
  if (topicAlias[key]) return topicAlias[key];
  if (templates.some((t) => t.id === key)) return key as TemplateId;
  return undefined;
}

export function readAttribution(): Attribution {
  if (typeof window === "undefined") return {};
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Attribution;
  } catch {
    return {};
  }
}

export function captureAttributionFromUrl(search: string): Attribution {
  const params = new URLSearchParams(search);
  const from = params.get("from")?.trim() || undefined;
  const video = params.get("video")?.trim() || undefined;
  const topic = params.get("topic")?.trim() || undefined;
  if (!from && !video && !topic) return readAttribution();

  const next: Attribution = {
    ...readAttribution(),
    ...(from ? { from } : {}),
    ...(video ? { video } : {}),
    ...(topic ? { topic } : {}),
    capturedAt: new Date().toISOString(),
  };
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  return next;
}

export function attributionLabel(attr?: Attribution | null): string {
  if (!attr) return "";
  const parts = [attr.from, attr.video, attr.topic].filter(Boolean);
  return parts.join(" / ");
}
