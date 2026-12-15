import { createHash, randomBytes } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { seedStories, type TemplateId } from "@/content/site";
import type {
  ReportReason,
  StoryEntry,
  StoryInput,
  TrustLevel,
} from "@/lib/types";

const dataDir = path.join(process.cwd(), "data");
const dataFile = path.join(dataDir, "entries.json");

function summarize(body: string): string {
  const flat = body.replace(/\s+/g, " ").trim();
  return flat.length <= 80 ? flat : `${flat.slice(0, 80)}…`;
}

function normalizeSeed(): StoryEntry[] {
  return seedStories.map((s) => ({
    ...s,
    honestyConfirmed: s.honestyConfirmed ?? true,
    trustLevel: (s.trustLevel as TrustLevel) || "founder",
    emailVerified: s.emailVerified ?? true,
    reportCount: s.reportCount ?? 0,
    reports: [],
  }));
}

async function ensureFile(): Promise<void> {
  await fs.mkdir(dataDir, { recursive: true });
  try {
    await fs.access(dataFile);
  } catch {
    await fs.writeFile(dataFile, "[]", "utf8");
  }
}

async function readUserEntries(): Promise<StoryEntry[]> {
  await ensureFile();
  const raw = await fs.readFile(dataFile, "utf8");
  try {
    const parsed = JSON.parse(raw) as StoryEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeUserEntries(entries: StoryEntry[]): Promise<void> {
  await ensureFile();
  await fs.writeFile(dataFile, JSON.stringify(entries, null, 2), "utf8");
}

export async function listStories(options?: {
  includePending?: boolean;
  topic?: TemplateId;
}): Promise<StoryEntry[]> {
  const users = await readUserEntries();
  const all = [...normalizeSeed(), ...users];
  let filtered = options?.includePending
    ? all
    : all.filter((e) => e.status === "approved");
  if (options?.topic) {
    filtered = filtered.filter(
      (e) =>
        e.topic === options.topic ||
        (e.extraTopics || []).includes(options.topic!),
    );
  }
  return filtered.sort(
    (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
  );
}

export async function getSimilarStories(
  topic: TemplateId,
  excludeId: string,
  limit = 3,
): Promise<StoryEntry[]> {
  const all = await listStories({ topic });
  return all.filter((e) => e.id !== excludeId).slice(0, limit);
}

export async function listPending(): Promise<StoryEntry[]> {
  const users = await readUserEntries();
  return users
    .filter((e) => e.status === "pending")
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

export async function listReported(): Promise<StoryEntry[]> {
  const users = await readUserEntries();
  return users
    .filter((e) => (e.reportCount || 0) > 0 || (e.reports?.length || 0) > 0)
    .sort((a, b) => (b.reportCount || 0) - (a.reportCount || 0));
}

export async function getStoryById(id: string): Promise<StoryEntry | null> {
  const seed = normalizeSeed().find((e) => e.id === id);
  if (seed) return seed;
  const users = await readUserEntries();
  return users.find((e) => e.id === id) || null;
}

export async function createStory(
  input: StoryInput,
): Promise<{ entry: StoryEntry; verifyToken?: string }> {
  if (!input.honestyConfirmed) {
    throw new Error("HONESTY_REQUIRED");
  }

  const users = await readUserEntries();
  const email = input.email?.trim().toLowerCase() || "";
  const verifyToken = email ? randomBytes(16).toString("hex") : undefined;

  const entry: StoryEntry = {
    id: `e_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name: input.anonymous ? "匿名灯塔" : input.name.trim() || "匿名灯塔",
    industry: input.industry.trim(),
    topic: input.topic,
    extraTopics: (input.extraTopics || []).filter((t) => t !== input.topic),
    title: input.title.trim(),
    summary: summarize(input.body),
    body: input.body.trim(),
    city: (input.city || "未填写").trim(),
    years: (input.years || "未填写").trim(),
    anonymous: Boolean(input.anonymous),
    status: "pending",
    createdAt: new Date().toISOString(),
    source: input.source || input.attribution?.from || "web",
    answers: input.answers,
    honestyConfirmed: true,
    trustLevel: "anonymous",
    emailVerified: false,
    email: email || undefined,
    verifyToken,
    reports: [],
    reportCount: 0,
    attribution: input.attribution,
  };

  users.unshift(entry);
  await writeUserEntries(users);
  return { entry, verifyToken };
}

export async function approveStory(
  id: string,
  options?: { founderVerified?: boolean },
): Promise<StoryEntry | null> {
  const users = await readUserEntries();
  const idx = users.findIndex((e) => e.id === id);
  if (idx < 0) return null;
  const cur = users[idx];
  let trustLevel: TrustLevel = cur.trustLevel;
  if (options?.founderVerified) trustLevel = "founder";
  else if (cur.emailVerified) trustLevel = "email";
  else trustLevel = "anonymous";

  users[idx] = {
    ...cur,
    status: "approved",
    trustLevel,
  };
  await writeUserEntries(users);
  return users[idx];
}

export async function rejectStory(id: string): Promise<StoryEntry | null> {
  const users = await readUserEntries();
  const idx = users.findIndex((e) => e.id === id);
  if (idx < 0) return null;
  users[idx] = { ...users[idx], status: "rejected" };
  await writeUserEntries(users);
  return users[idx];
}

export async function setFounderVerified(id: string): Promise<StoryEntry | null> {
  const users = await readUserEntries();
  const idx = users.findIndex((e) => e.id === id);
  if (idx < 0) return null;
  users[idx] = {
    ...users[idx],
    trustLevel: "founder",
    status: users[idx].status === "rejected" ? "approved" : users[idx].status,
  };
  await writeUserEntries(users);
  return users[idx];
}

export async function verifyEmailByToken(
  token: string,
): Promise<StoryEntry | null> {
  const users = await readUserEntries();
  const idx = users.findIndex((e) => e.verifyToken === token);
  if (idx < 0) return null;
  users[idx] = {
    ...users[idx],
    emailVerified: true,
    verifyToken: undefined,
    trustLevel:
      users[idx].trustLevel === "founder" ? "founder" : "email",
  };
  await writeUserEntries(users);
  return users[idx];
}

function fingerprint(ip: string, ua: string): string {
  return createHash("sha256").update(`${ip}|${ua}`).digest("hex").slice(0, 16);
}

export async function reportStory(input: {
  id: string;
  reason: ReportReason;
  note?: string;
  ip?: string;
  ua?: string;
}): Promise<{ ok: boolean; error?: string; reportCount?: number }> {
  const users = await readUserEntries();
  const idx = users.findIndex((e) => e.id === input.id);
  if (idx < 0) {
    // seed 故事也可被「标记」，但不写入文件——返回友好提示
    if (input.id === "seed-founder") {
      return { ok: false, error: "站长故事如有问题请直接联系站长" };
    }
    return { ok: false, error: "未找到该分享" };
  }

  const fp = fingerprint(input.ip || "0", input.ua || "unknown");
  const cur = users[idx];
  const reports = cur.reports || [];
  if (reports.some((r) => r.fingerprint === fp)) {
    return { ok: false, error: "你已举报过这条，我们会尽快处理" };
  }

  reports.push({
    reason: input.reason,
    note: input.note?.slice(0, 200),
    at: new Date().toISOString(),
    fingerprint: fp,
  });

  users[idx] = {
    ...cur,
    reports,
    reportCount: reports.length,
  };
  await writeUserEntries(users);
  return { ok: true, reportCount: reports.length };
}
