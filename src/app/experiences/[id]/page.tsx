"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { templates } from "@/content/site";
import type { PublicStory } from "@/lib/types";
import {
  blocksFromStory,
  experienceYearOf,
  trustSourceLine,
} from "@/lib/storyStructure";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { TrustBadge } from "@/components/TrustBadge";
import { ReportButton } from "@/components/ReportButton";
import { ExperienceCard } from "@/components/ExperienceCard";

function DetailInner() {
  const params = useParams<{ id: string }>();
  const id = params?.id || "";
  const [story, setStory] = useState<PublicStory | null>(null);
  const [similar, setSimilar] = useState<PublicStory[]>([]);
  const [error, setError] = useState("");
  const [pendingMsg, setPendingMsg] = useState("");

  useEffect(() => {
    if (!id) return;
    fetch(`/api/stories/${id}`)
      .then(async (res) => {
        const data = await res.json();
        if (res.status === 403 && data.error === "pending") {
          setPendingMsg(data.message || "审核中");
          return;
        }
        if (!res.ok) {
          setError(data.error || "未找到");
          return;
        }
        setStory(data.story);
        setSimilar(data.similar || []);
      })
      .catch(() => setError("加载失败"));
  }, [id]);

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="text-muted">
          {error === "not found" ? "这篇分享不存在或已下架" : error}
        </p>
        <Link
          href="/experiences"
          className="mt-6 inline-block text-forest underline"
        >
          返回列表
        </Link>
      </div>
    );
  }

  if (pendingMsg) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-serif text-2xl text-ink">还在路上</h1>
        <p className="mt-3 text-sm text-muted">{pendingMsg}</p>
        <Link
          href="/experiences"
          className="mt-6 inline-block text-forest underline"
        >
          先去看已公开的经历
        </Link>
      </div>
    );
  }

  if (!story) {
    return <p className="p-10 text-center text-muted">加载中…</p>;
  }

  const topic =
    templates.find((t) => t.id === story.topic)?.shortTitle || story.topic;
  const year = experienceYearOf(story);
  const place =
    story.city && story.city !== "未填写" ? story.city : null;
  const blocks = blocksFromStory(story);
  const tip =
    story.answers?.oneTruth?.trim() ||
    blocks.find((b) => b.chapter === "给后来者的话")?.body ||
    "";

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href="/experiences"
        className="text-sm text-muted hover:text-forest"
      >
        ← 返回经历列表
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_280px]">
        <article className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
            <span className="btn-forest rounded-full px-2.5 py-0.5 text-xs">
              {topic}
            </span>
            <span>
              {[year, place, story.industry].filter(Boolean).join(" · ")}
            </span>
          </div>
          <h1 className="mt-4 font-serif text-3xl leading-snug text-ink sm:text-4xl">
            {story.title}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
            <TrustBadge level={story.trustLevel} label={story.trustLabel} />
            <span>
              {story.anonymous ? "匿名分享" : story.name}
              {story.id ? ` · ${story.id}` : ""}
            </span>
          </div>

          {tip ? (
            <p className="mt-6 border-y border-line py-4 text-[15px] leading-7 text-clay">
              <span className="font-medium">提醒 </span>
              {tip}
            </p>
          ) : null}

          <div className="mt-8 space-y-8">
            {blocks.map((b, i) => (
              <section key={b.title} id={`ch-${i}`}>
                <h2 className="font-serif text-xl text-clay">
                  {String(i + 1).padStart(2, "0")} · {b.chapter}
                </h2>
                <pre className="mt-3 whitespace-pre-wrap font-sans text-[15px] leading-8 text-ink/90">
                  {b.body}
                </pre>
              </section>
            ))}
          </div>

          <p className="mt-10 text-xs leading-6 text-muted">
            {trustSourceLine(story.trustLevel, story.trustLabel)}
            {story.createdAt
              ? ` · 分享于 ${story.createdAt.slice(0, 10)}`
              : null}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <ReportButton storyId={story.id} />
          </div>
        </article>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-2xl border border-line bg-card p-4">
            <p className="text-xs tracking-wide text-muted">章节</p>
            <nav className="mt-3 space-y-2 text-sm">
              {blocks.map((b, i) => (
                <a
                  key={b.title}
                  href={`#ch-${i}`}
                  className="block text-ink/80 hover:text-forest"
                >
                  {b.chapter}
                </a>
              ))}
            </nav>
          </div>
          <div className="rounded-2xl border border-line bg-card p-4 text-sm">
            <dl className="space-y-3 text-muted">
              <div className="flex justify-between gap-3">
                <dt>类型</dt>
                <dd className="text-ink">{topic}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>行业 / 岗位</dt>
                <dd className="text-right text-ink">{story.industry}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>年份 · 城市</dt>
                <dd className="text-ink">
                  {[year, place].filter(Boolean).join(" · ") || "—"}
                </dd>
              </div>
            </dl>
            <p className="mt-4 border-t border-line pt-3 text-xs leading-5 text-muted">
              可信度标签说明核验方式，不等于经历全部属实。
            </p>
          </div>
        </aside>
      </div>

      <section className="mt-14 border-t border-line pt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-serif text-2xl text-ink">接下来</h2>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Link
            href="/share"
            className="btn-forest rounded-2xl px-5 py-5"
          >
            <div className="font-serif text-lg">我也有类似经历</div>
            <p className="mt-1 text-sm text-white/80">想分享 →</p>
          </Link>
          <Link
            href={`/experiences?topic=${story.topic}`}
            className="rounded-2xl border border-line bg-card px-5 py-5 hover:border-forest/40"
          >
            <div className="font-serif text-lg text-ink">同行业其他经历</div>
            <p className="mt-1 text-sm text-muted">继续浏览 →</p>
          </Link>
        </div>
      </section>

      {similar.length ? (
        <section className="mt-12">
          <h2 className="font-serif text-2xl text-ink">同类型的其他经历</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {similar.map((s) => (
              <ExperienceCard key={s.id} story={s as PublicStory} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default function ExperienceDetailPage() {
  return (
    <div className="site-shell flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Suspense fallback={<p className="p-10 text-center text-muted">加载中…</p>}>
          <DetailInner />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
