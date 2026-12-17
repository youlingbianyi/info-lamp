"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { templates } from "@/content/site";
import type { PublicStory } from "@/lib/types";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ExperienceCard } from "@/components/ExperienceCard";

function SuccessInner() {
  const sp = useSearchParams();
  const id = sp.get("id") || "";
  const topic = sp.get("topic") || "";
  const verify = sp.get("verify") || "";
  const [similar, setSimilar] = useState<PublicStory[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const q = topic ? `?topic=${encodeURIComponent(topic)}` : "";
    fetch(`/api/stories${q}`)
      .then((r) => r.json())
      .then((data) => {
        const list = (data.stories || []).filter(
          (s: PublicStory) => s.id !== id,
        );
        setSimilar(list.slice(0, 3));
      })
      .catch(() => setSimilar([]));
  }, [id, topic]);

  async function share() {
    const url = `${window.location.origin}/experiences`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: "前路灯",
          text: "普通人的真实职业经历",
          url,
        });
        return;
      }
    } catch {
      /* cancel */
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const topicName =
    templates.find((t) => t.id === topic)?.shortTitle || topic || "经历";

  return (
    <div className="mx-auto w-full max-w-2xl space-y-8 px-4 py-14">
      <div className="text-center">
        <div className="mx-auto mb-4 h-2.5 w-2.5 rounded-full bg-clay" />
        <h1 className="font-serif text-3xl text-ink sm:text-4xl">
          感谢你留下一条经历
        </h1>
        <p className="mt-3 text-sm leading-7 text-muted">
          内容进入审核，通过后会公开。
          {topicName ? `（本次侧重：${topicName}）` : null}
        </p>
        {id ? (
          <p className="mt-2 text-xs text-muted">投稿编号：{id}</p>
        ) : null}
      </div>

      {verify ? (
        <div className="break-all rounded-xl border border-ok/30 bg-ok/5 p-4 text-sm text-ok">
          <p className="mb-2">邮箱验证链接：</p>
          <a href={verify} className="underline">
            {verify}
          </a>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/experiences"
          className="btn-forest rounded-lg px-5 py-3 text-center font-medium"
        >
          去发现经历
        </Link>
        <button
          type="button"
          onClick={share}
          className="rounded-lg border border-line px-5 py-3 text-sm hover:border-forest/40"
        >
          {copied ? "链接已复制" : "分享前路灯"}
        </button>
        <Link
          href="/share"
          className="rounded-lg border border-line px-5 py-3 text-center text-sm hover:border-forest/40"
        >
          再写一条
        </Link>
      </div>

      {similar.length ? (
        <section className="space-y-4">
          <h2 className="font-serif text-xl text-ink">你也可以先看看这些</h2>
          <div className="grid gap-4">
            {similar.map((s) => (
              <ExperienceCard key={s.id} story={s} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default function SuccessPage() {
  return (
    <div className="site-shell flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Suspense fallback={<p className="p-10 text-center text-muted">加载中…</p>}>
          <SuccessInner />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
