import { NextResponse } from "next/server";
import { templates, type TemplateId } from "@/content/site";
import { resolveTopicParam } from "@/lib/attribution";
import { createStory, listStories } from "@/lib/store";
import type { StoryConsent } from "@/lib/types";
import { toPublicStory } from "@/lib/trust";

const topicIds = new Set(templates.map((t) => t.id));

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const topic = resolveTopicParam(searchParams.get("topic"));
  const industry = searchParams.get("industry") || undefined;
  const year = searchParams.get("year") || undefined;
  const stories = await listStories({ topic, industry, year });

  return NextResponse.json({
    stories: stories.map((s) => toPublicStory(s)),
    unlocked: true,
    count: stories.length,
  });
}

function parseConsent(raw: unknown): StoryConsent | null {
  if (!raw || typeof raw !== "object") return null;
  const c = raw as Record<string, unknown>;
  return {
    publish: Boolean(c.publish),
    anonymousPublish: Boolean(c.anonymousPublish),
    contentReuse: Boolean(c.contentReuse),
    contactOk: Boolean(c.contactOk),
    analyticsOk: Boolean(c.analyticsOk),
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const topic = body.topic as TemplateId;
    if (!topicIds.has(topic)) {
      return NextResponse.json({ error: "请选择有效模板主题" }, { status: 400 });
    }
    if (!body.honestyConfirmed) {
      return NextResponse.json(
        { error: "请勾选诚信声明：确认这是亲身经历" },
        { status: 400 },
      );
    }

    const consent = parseConsent(body.consent);
    if (!consent?.publish) {
      return NextResponse.json(
        { error: "请确认同意公开经历（可选择匿名）" },
        { status: 400 },
      );
    }

    if (!body.title?.trim() || !body.body?.trim() || !body.industry?.trim()) {
      return NextResponse.json(
        { error: "请至少填写标题、相关行业，以及经历四块内容" },
        { status: 400 },
      );
    }
    if (String(body.body).trim().length < 40) {
      return NextResponse.json(
        { error: "内容太短，请把经历四块写具体一些" },
        { status: 400 },
      );
    }

    const email = String(body.email || "").trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "邮箱格式不正确" }, { status: 400 });
    }

    const extraTopics = Array.isArray(body.extraTopics)
      ? (body.extraTopics as string[]).filter(
          (t) => topicIds.has(t as TemplateId) && t !== topic,
        )
      : [];

    const attribution =
      body.attribution && typeof body.attribution === "object"
        ? {
            from: String(body.attribution.from || "").slice(0, 64) || undefined,
            video: String(body.attribution.video || "").slice(0, 128) || undefined,
            topic: String(body.attribution.topic || "").slice(0, 64) || undefined,
            capturedAt: body.attribution.capturedAt,
          }
        : undefined;

    const { entry, verifyToken } = await createStory({
      name: body.name || "",
      industry: body.industry,
      topic,
      extraTopics: extraTopics as TemplateId[],
      title: body.title,
      body: body.body,
      city: body.city,
      years: body.years,
      anonymous: Boolean(body.anonymous) || consent.anonymousPublish,
      source: body.source || attribution?.from || "web",
      email,
      answers: body.answers,
      honestyConfirmed: true,
      attribution,
      consent,
    });

    const origin = new URL(request.url).origin;
    const verifyUrl = verifyToken
      ? `${origin}/api/verify-email?token=${verifyToken}`
      : undefined;

    return NextResponse.json({
      ok: true,
      entry: {
        id: entry.id,
        status: entry.status,
        title: entry.title,
        topic: entry.topic,
        trustLevel: entry.trustLevel,
      },
      verifyUrl,
      message: "已收到，进入审核。",
    });
  } catch (err) {
    if (err instanceof Error && err.message === "HONESTY_REQUIRED") {
      return NextResponse.json({ error: "请勾选诚信声明" }, { status: 400 });
    }
    if (err instanceof Error && err.message === "CONSENT_REQUIRED") {
      return NextResponse.json(
        { error: "请确认同意公开经历" },
        { status: 400 },
      );
    }
    console.error("[stories POST]", err);
    const detail =
      err && typeof err === "object" && "message" in err
        ? String((err as { message: unknown }).message)
        : err instanceof Error
          ? err.message
          : "unknown";
    return NextResponse.json(
      {
        error: "提交失败，请稍后重试",
        detail: detail.slice(0, 300),
      },
      { status: 500 },
    );
  }
}
