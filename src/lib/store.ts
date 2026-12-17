import { createHash, randomBytes } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { seedStories, type TemplateId } from "@/content/site";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import type {
  ReportReason,
  StoryConsent,
  StoryEntry,
  StoryInput,
  TrustLevel,
} from "@/lib/types";
import type { Attribution } from "@/lib/attribution";
import { experienceYearOf } from "@/lib/storyStructure";

const CONSENT_KEY = "__consent";

function packAnswers(
  answers: Record<string, string> | undefined,
  consent?: StoryConsent,
): Record<string, string> | undefined {
  const next = { ...(answers || {}) };
  if (consent) {
    next[CONSENT_KEY] = JSON.stringify(consent);
  }
  return Object.keys(next).length ? next : undefined;
}

function unpackConsent(
  answers?: Record<string, string> | null,
): StoryConsent | undefined {
  const raw = answers?.[CONSENT_KEY];
  if (!raw) return undefined;
  try {
    return JSON.parse(raw) as StoryConsent;
  } catch {
    return undefined;
  }
}

const dataDir = path.join(process.cwd(), "data");
const dataFile = path.join(dataDir, "entries.json");

type DbRow = {
  id: string;
  name: string;
  industry: string;
  topic: string;
  extra_topics?: string[] | null;
  title: string;
  summary: string;
  body: string;
  city?: string | null;
  years?: string | null;
  anonymous?: boolean | null;
  status: string;
  trust_level?: string | null;
  honesty_confirmed?: boolean | null;
  email_verified?: boolean | null;
  email?: string | null;
  verify_token?: string | null;
  answers?: Record<string, string> | null;
  attribution?: Attribution | null;
  source?: string | null;
  report_count?: number | null;
  created_at?: string | null;
};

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

function rowToEntry(row: DbRow): StoryEntry {
  const answers = row.answers || undefined;
  return {
    id: row.id,
    name: row.name,
    industry: row.industry,
    topic: row.topic as TemplateId,
    extraTopics: (row.extra_topics || []) as TemplateId[],
    title: row.title,
    summary: row.summary,
    body: row.body,
    city: row.city || "未填写",
    years: row.years || "未填写",
    anonymous: Boolean(row.anonymous),
    status: row.status as StoryEntry["status"],
    trustLevel: (row.trust_level as TrustLevel) || "anonymous",
    honestyConfirmed: row.honesty_confirmed ?? true,
    emailVerified: Boolean(row.email_verified),
    email: row.email || undefined,
    verifyToken: row.verify_token || undefined,
    answers,
    consent: unpackConsent(answers),
    attribution: row.attribution || undefined,
    source: row.source || undefined,
    reportCount: row.report_count || 0,
    createdAt: row.created_at || new Date().toISOString(),
  };
}

function entryToRow(entry: StoryEntry) {
  return {
    id: entry.id,
    name: entry.name,
    industry: entry.industry,
    topic: entry.topic,
    extra_topics: entry.extraTopics || [],
    title: entry.title,
    summary: entry.summary,
    body: entry.body,
    city: entry.city,
    years: entry.years,
    anonymous: entry.anonymous,
    status: entry.status,
    trust_level: entry.trustLevel,
    honesty_confirmed: entry.honestyConfirmed,
    email_verified: entry.emailVerified,
    email: entry.email || null,
    verify_token: entry.verifyToken || null,
    answers: packAnswers(entry.answers, entry.consent) || null,
    attribution: entry.attribution || null,
    source: entry.source || null,
    report_count: entry.reportCount || 0,
    created_at: entry.createdAt,
  };
}

function filterTopic(list: StoryEntry[], topic?: TemplateId) {
  if (!topic) return list;
  return list.filter(
    (e) => e.topic === topic || (e.extraTopics || []).includes(topic),
  );
}

function filterList(
  list: StoryEntry[],
  options?: { topic?: TemplateId; industry?: string; year?: string },
) {
  let next = filterTopic(list, options?.topic);
  const industry = options?.industry?.trim().toLowerCase();
  if (industry) {
    next = next.filter(
      (e) =>
        e.industry.toLowerCase().includes(industry) ||
        e.title.toLowerCase().includes(industry) ||
        (e.answers?.industryName || "").toLowerCase().includes(industry),
    );
  }
  const year = options?.year?.trim();
  if (year) {
    next = next.filter((e) => experienceYearOf(e) === year);
  }
  return next;
}

function mergeSeed(list: StoryEntry[]): StoryEntry[] {
  const ids = new Set(list.map((e) => e.id));
  const seeds = normalizeSeed().filter((s) => !ids.has(s.id));
  return [...seeds, ...list];
}

function fingerprint(ip: string, ua: string): string {
  return createHash("sha256").update(`${ip}|${ua}`).digest("hex").slice(0, 16);
}

// ——— File fallback ———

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

// ——— Public API ———

export async function listStories(options?: {
  includePending?: boolean;
  topic?: TemplateId;
  industry?: string;
  year?: string;
}): Promise<StoryEntry[]> {
  let list: StoryEntry[];

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    let q = sb.from("stories").select("*").order("created_at", { ascending: false });
    if (!options?.includePending) q = q.eq("status", "approved");
    const { data, error } = await q;
    if (error) throw error;
    list = mergeSeed((data || []).map((r) => rowToEntry(r as DbRow)));
  } else {
    list = mergeSeed(await readUserEntries());
    if (!options?.includePending) {
      list = list.filter((e) => e.status === "approved");
    }
  }

  return filterList(list, options).sort(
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
  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabaseAdmin()
      .from("stories")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []).map((r) => rowToEntry(r as DbRow));
  }
  return (await readUserEntries())
    .filter((e) => e.status === "pending")
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

export async function listReported(): Promise<StoryEntry[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from("stories")
      .select("*")
      .gt("report_count", 0)
      .order("report_count", { ascending: false });
    if (error) throw error;
    const stories = (data || []).map((r) => rowToEntry(r as DbRow));
    for (const s of stories) {
      const { data: reps } = await sb
        .from("reports")
        .select("reason, note, created_at, fingerprint")
        .eq("story_id", s.id)
        .order("created_at", { ascending: false });
      s.reports = (reps || []).map((r) => ({
        reason: r.reason as ReportReason,
        note: r.note || undefined,
        at: r.created_at,
        fingerprint: r.fingerprint || undefined,
      }));
    }
    return stories;
  }
  return (await readUserEntries())
    .filter((e) => (e.reportCount || 0) > 0 || (e.reports?.length || 0) > 0)
    .sort((a, b) => (b.reportCount || 0) - (a.reportCount || 0));
}

export async function getStoryById(id: string): Promise<StoryEntry | null> {
  const seed = normalizeSeed().find((e) => e.id === id);
  if (seed) return seed;

  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabaseAdmin()
      .from("stories")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return data ? rowToEntry(data as DbRow) : null;
  }

  return (await readUserEntries()).find((e) => e.id === id) || null;
}

export async function createStory(
  input: StoryInput,
): Promise<{ entry: StoryEntry; verifyToken?: string }> {
  if (!input.honestyConfirmed) throw new Error("HONESTY_REQUIRED");
  if (!input.consent?.publish) throw new Error("CONSENT_REQUIRED");

  const email = input.email?.trim().toLowerCase() || "";
  const verifyToken = email ? randomBytes(16).toString("hex") : undefined;
  const anonymous =
    Boolean(input.anonymous) || Boolean(input.consent.anonymousPublish);

  const entry: StoryEntry = {
    id: `e_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name: anonymous ? "匿名灯塔" : input.name.trim() || "匿名灯塔",
    industry: input.industry.trim(),
    topic: input.topic,
    extraTopics: (input.extraTopics || []).filter((t) => t !== input.topic),
    title: input.title.trim(),
    summary: summarize(input.body),
    body: input.body.trim(),
    city: (input.city || "未填写").trim(),
    years: (input.years || "未填写").trim(),
    anonymous,
    status: "pending",
    createdAt: new Date().toISOString(),
    source: input.source || input.attribution?.from || "web",
    answers: packAnswers(input.answers, input.consent),
    consent: input.consent,
    honestyConfirmed: true,
    trustLevel: "anonymous",
    emailVerified: false,
    email: email || undefined,
    verifyToken,
    reports: [],
    reportCount: 0,
    attribution: input.attribution,
  };

  if (isSupabaseConfigured()) {
    const { error } = await getSupabaseAdmin()
      .from("stories")
      .insert(entryToRow(entry));
    if (error) throw error;
    return { entry, verifyToken };
  }

  const users = await readUserEntries();
  users.unshift(entry);
  await writeUserEntries(users);
  return { entry, verifyToken };
}

export async function approveStory(
  id: string,
  options?: { founderVerified?: boolean },
): Promise<StoryEntry | null> {
  if (id === "seed-founder") return null;
  const cur = await getStoryById(id);
  if (!cur) return null;

  let trustLevel: TrustLevel = cur.trustLevel;
  if (options?.founderVerified) trustLevel = "founder";
  else if (cur.emailVerified) trustLevel = "email";
  else trustLevel = "anonymous";

  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabaseAdmin()
      .from("stories")
      .update({ status: "approved", trust_level: trustLevel })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw error;
    return data ? rowToEntry(data as DbRow) : null;
  }

  const users = await readUserEntries();
  const idx = users.findIndex((e) => e.id === id);
  if (idx < 0) return null;
  users[idx] = { ...users[idx], status: "approved", trustLevel };
  await writeUserEntries(users);
  return users[idx];
}

export async function rejectStory(id: string): Promise<StoryEntry | null> {
  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabaseAdmin()
      .from("stories")
      .update({ status: "rejected" })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw error;
    return data ? rowToEntry(data as DbRow) : null;
  }

  const users = await readUserEntries();
  const idx = users.findIndex((e) => e.id === id);
  if (idx < 0) return null;
  users[idx] = { ...users[idx], status: "rejected" };
  await writeUserEntries(users);
  return users[idx];
}

export async function setFounderVerified(id: string): Promise<StoryEntry | null> {
  if (isSupabaseConfigured()) {
    const cur = await getStoryById(id);
    if (!cur) return null;
    const nextStatus = cur.status === "rejected" ? "approved" : cur.status;
    const { data, error } = await getSupabaseAdmin()
      .from("stories")
      .update({ trust_level: "founder", status: nextStatus })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw error;
    return data ? rowToEntry(data as DbRow) : null;
  }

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
  if (isSupabaseConfigured()) {
    const { data: found, error: findErr } = await getSupabaseAdmin()
      .from("stories")
      .select("*")
      .eq("verify_token", token)
      .maybeSingle();
    if (findErr) throw findErr;
    if (!found) return null;
    const row = found as DbRow;
    const trust =
      row.trust_level === "founder" ? "founder" : "email";
    const { data, error } = await getSupabaseAdmin()
      .from("stories")
      .update({
        email_verified: true,
        verify_token: null,
        trust_level: trust,
      })
      .eq("id", row.id)
      .select("*")
      .maybeSingle();
    if (error) throw error;
    return data ? rowToEntry(data as DbRow) : null;
  }

  const users = await readUserEntries();
  const idx = users.findIndex((e) => e.verifyToken === token);
  if (idx < 0) return null;
  users[idx] = {
    ...users[idx],
    emailVerified: true,
    verifyToken: undefined,
    trustLevel: users[idx].trustLevel === "founder" ? "founder" : "email",
  };
  await writeUserEntries(users);
  return users[idx];
}

export async function reportStory(input: {
  id: string;
  reason: ReportReason;
  note?: string;
  ip?: string;
  ua?: string;
}): Promise<{ ok: boolean; error?: string; reportCount?: number }> {
  if (input.id === "seed-founder") {
    return { ok: false, error: "站长故事如有问题请直接联系站长" };
  }

  const fp = fingerprint(input.ip || "0", input.ua || "unknown");

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const { data: existing } = await sb
      .from("reports")
      .select("id")
      .eq("story_id", input.id)
      .eq("fingerprint", fp)
      .maybeSingle();
    if (existing) {
      return { ok: false, error: "你已举报过这条，我们会尽快处理" };
    }

    const { error: insertErr } = await sb.from("reports").insert({
      story_id: input.id,
      reason: input.reason,
      note: input.note?.slice(0, 200) || null,
      fingerprint: fp,
    });
    if (insertErr) {
      if (insertErr.code === "23503") {
        return { ok: false, error: "未找到该分享" };
      }
      throw insertErr;
    }

    const { count } = await sb
      .from("reports")
      .select("*", { count: "exact", head: true })
      .eq("story_id", input.id);

    const reportCount = count || 1;
    await sb.from("stories").update({ report_count: reportCount }).eq("id", input.id);
    return { ok: true, reportCount };
  }

  const users = await readUserEntries();
  const idx = users.findIndex((e) => e.id === input.id);
  if (idx < 0) return { ok: false, error: "未找到该分享" };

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
  users[idx] = { ...cur, reports, reportCount: reports.length };
  await writeUserEntries(users);
  return { ok: true, reportCount: reports.length };
}
