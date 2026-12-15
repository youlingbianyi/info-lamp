"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { templates } from "@/content/site";
import type { PublicStory } from "@/lib/types";
import { UNLOCK_KEY } from "@/components/ShareForm";
import { TrustBadge } from "@/components/TrustBadge";

function SuccessInner() {
  const sp = useSearchParams();
  const id = sp.get("id") || "";
  const topic = sp.get("topic") || "";
  const verify = sp.get("verify") || "";
  const [similar, setSimilar] = useState<PublicStory[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    localStorage.setItem(UNLOCK_KEY, "1");
    window.dispatchEvent(new Event("pathlamp-unlocked"));
  }, []);

  useEffect(() => {
    const q = topic ? `?topic=${encodeURIComponent(topic)}&unlocked=1` : "?unlocked=1";
    fetch(`/api/stories${q}`)
      .then((r) => r.json())
      .then((data) => {
        const list = (data.stories || []).filter(
          (s: PublicStory) => s.id !== id && s.status === "approved",
        );
        setSimilar(list.slice(0, 3));
      })
      .catch(() => setSimilar([]));
  }, [id, topic]);

  async function share() {
    const url = `${window.location.origin}/#lamps`;
    const payload = {
      title: "前路灯 · 我刚点亮了一盏灯",
      text: "把真实经历留下来，也能看见别人的灯。",
      url,
    };
    try {
      if (navigator.share) {
        await navigator.share(payload);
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
    <div className="mx-auto w-full max-w-2xl space-y-8 px-4 py-16">
      <div className="text-center">
        <div className="mx-auto mb-4 h-3 w-3 rounded-full bg-lamp shadow-[0_0_20px_rgba(230,169,58,0.95)]" />
        <h1 className="font-serif text-3xl text-paper sm:text-4xl">你已点亮一盏灯</h1>
        <p className="mt-3 text-sm leading-7 text-mist">
          内容进入审核，通过后会公开。你现在可以阅读其他人的完整分享。
          {topicName ? `（本次侧重：${topicName}）` : null}
        </p>
        {id ? (
          <p className="mt-2 text-xs text-mist/80">投稿编号：{id}</p>
        ) : null}
      </div>

      {verify ? (
        <div className="break-all rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-100">
          <p className="mb-2">邮箱验证链接（本地演示可直接打开）：</p>
          <a href={verify} className="underline">
            {verify}
          </a>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/#lamps"
          className="rounded-lg bg-lamp px-5 py-3 text-center font-medium text-night"
        >
          去看他人的灯
        </Link>
        <button
          type="button"
          onClick={share}
          className="rounded-lg border border-white/15 px-5 py-3 text-sm hover:border-lamp/50"
        >
          {copied ? "链接已复制" : "分享前路灯"}
        </button>
        <Link
          href="/#share"
          className="rounded-lg border border-white/15 px-5 py-3 text-center text-sm hover:border-lamp/50"
        >
          再点亮一盏
        </Link>
      </div>

      <section className="space-y-3">
        <h2 className="font-serif text-xl text-paper">推荐你先看这几盏</h2>
        {!similar.length ? (
          <p className="text-sm text-mist">同类公开内容还不多，先去看站长故事吧。</p>
        ) : (
          <ul className="space-y-3">
            {similar.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/s/${s.id}`}
                  className="block rounded-xl border border-white/10 bg-night-2/80 p-4 hover:border-lamp/40"
                >
                  <div className="flex flex-wrap gap-2 text-xs text-mist">
                    <TrustBadge level={s.trustLevel} label={s.trustLabel} />
                    <span>{s.industry}</span>
                  </div>
                  <h3 className="mt-2 font-serif text-lg text-paper">{s.title}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-paper-2/80">
                    {s.summary}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <main className="lamp-glow min-h-screen text-paper">
      <Suspense fallback={<p className="p-10 text-center text-mist">加载中…</p>}>
        <SuccessInner />
      </Suspense>
    </main>
  );
}
