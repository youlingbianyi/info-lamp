"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { templates } from "@/content/site";
import type { PublicStory } from "@/lib/types";
import { UNLOCK_KEY } from "@/components/ShareForm";
import { TrustBadge } from "@/components/TrustBadge";
import { ReportButton } from "@/components/ReportButton";

function StoryInner() {
  const params = useParams<{ id: string }>();
  const id = params?.id || "";
  const [story, setStory] = useState<PublicStory | null>(null);
  const [similar, setSimilar] = useState<PublicStory[]>([]);
  const [error, setError] = useState("");
  const [pendingMsg, setPendingMsg] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    const unlocked = localStorage.getItem(UNLOCK_KEY) === "1";
    fetch(`/api/stories/${id}?unlocked=${unlocked ? "1" : "0"}`)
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

  async function copyLink() {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="text-mist">{error === "not found" ? "这篇分享不存在或已下架" : error}</p>
        <Link href="/#lamps" className="mt-6 inline-block text-lamp-soft underline">
          返回列表
        </Link>
      </div>
    );
  }

  if (pendingMsg) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-serif text-2xl text-paper">还在路上</h1>
        <p className="mt-3 text-sm text-mist">{pendingMsg}</p>
        <Link href="/#lamps" className="mt-6 inline-block text-lamp-soft underline">
          先去看已公开的灯
        </Link>
      </div>
    );
  }

  if (!story) {
    return <p className="p-10 text-center text-mist">加载中…</p>;
  }

  const topicName =
    templates.find((t) => t.id === story.topic)?.shortTitle || story.topic;

  return (
    <div className="mx-auto max-w-2xl space-y-8 px-4 py-12 sm:py-16">
      <div className="flex flex-wrap items-center gap-2 text-xs text-mist">
        <Link href="/" className="hover:text-lamp-soft">
          前路灯
        </Link>
        <span>/</span>
        <span>{topicName}</span>
      </div>

      <article className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-mist">
          <span className="rounded-full border border-lamp/30 px-2 py-0.5 text-lamp-soft">
            {topicName}
          </span>
          {(story.extraTopics || []).map((et) => (
            <span key={et} className="rounded-full border border-white/15 px-2 py-0.5">
              +{templates.find((t) => t.id === et)?.shortTitle || et}
            </span>
          ))}
          <TrustBadge level={story.trustLevel} label={story.trustLabel} />
          <span>{story.industry}</span>
          <span>·</span>
          <span>{story.anonymous ? "匿名灯塔" : story.name}</span>
        </div>
        <h1 className="font-serif text-3xl leading-snug text-paper sm:text-4xl">
          {story.title}
        </h1>
        <pre className="whitespace-pre-wrap font-sans text-[15px] leading-8 text-paper-2">
          {story.body}
        </pre>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={copyLink}
            className="rounded-lg border border-white/15 px-4 py-2 text-sm hover:border-lamp/50"
          >
            {copied ? "链接已复制" : "复制本页链接"}
          </button>
          {story.locked ? (
            <Link
              href="/#share"
              className="rounded-lg bg-lamp px-4 py-2 text-sm font-medium text-night"
            >
              点亮一盏灯解锁全文
            </Link>
          ) : (
            <ReportButton storyId={story.id} />
          )}
        </div>
      </article>

      {similar.length ? (
        <section className="space-y-3 border-t border-white/10 pt-8">
          <h2 className="font-serif text-xl text-paper">相近的灯</h2>
          <ul className="space-y-2">
            {similar.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/s/${s.id}`}
                  className="block rounded-lg border border-white/10 px-4 py-3 hover:border-lamp/40"
                >
                  <div className="text-sm text-paper">{s.title}</div>
                  <div className="mt-1 text-xs text-mist">{s.summary}</div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

export default function StoryPage() {
  return (
    <main className="lamp-glow min-h-screen text-paper">
      <Suspense fallback={<p className="p-10 text-center text-mist">加载中…</p>}>
        <StoryInner />
      </Suspense>
    </main>
  );
}
