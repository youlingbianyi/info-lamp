"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { templates, type TemplateId } from "@/content/site";
import type { PublicStory, TrustLevel } from "@/lib/types";
import { UNLOCK_KEY } from "@/components/ShareForm";
import { TrustBadge } from "@/components/TrustBadge";
import { ReportButton } from "@/components/ReportButton";

type Row = PublicStory;

export function StoriesBoard() {
  const [stories, setStories] = useState<Row[]>([]);
  const [unlocked, setUnlocked] = useState(false);
  const [openId, setOpenId] = useState<string | null>("seed-founder");
  const [filter, setFilter] = useState<TemplateId | "all">("all");

  const load = useCallback(async () => {
    const flag =
      typeof window !== "undefined" && localStorage.getItem(UNLOCK_KEY) === "1";
    setUnlocked(flag);
    const topicQ = filter === "all" ? "" : `&topic=${filter}`;
    const res = await fetch(`/api/stories?unlocked=${flag ? "1" : "0"}${topicQ}`);
    const data = await res.json();
    setStories(data.stories || []);
    setUnlocked(Boolean(data.unlocked));
  }, [filter]);

  useEffect(() => {
    load();
    const onUnlock = () => load();
    window.addEventListener("pathlamp-unlocked", onUnlock);
    return () => window.removeEventListener("pathlamp-unlocked", onUnlock);
  }, [load]);

  function topicLabel(id: string) {
    return templates.find((t) => t.id === id)?.shortTitle ?? id;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-paper sm:text-3xl">他人点亮的灯</h2>
          <p className="mt-1 text-sm text-mist">
            {unlocked
              ? "你已分享过，可以阅读完整内容。请留意可信度标签。"
              : "站长故事全文可读；其他人的完整故事，需先点亮你自己的一盏灯。"}
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="rounded-md border border-white/15 px-3 py-1.5 text-sm hover:border-lamp/40"
        >
          刷新
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`rounded-full border px-3 py-1 text-xs ${
            filter === "all"
              ? "border-lamp bg-lamp/15 text-lamp-soft"
              : "border-white/10 text-mist"
          }`}
        >
          全部
        </button>
        {templates.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id)}
            className={`rounded-full border px-3 py-1 text-xs ${
              filter === t.id
                ? "border-lamp bg-lamp/15 text-lamp-soft"
                : "border-white/10 text-mist"
            }`}
          >
            {t.shortTitle}
          </button>
        ))}
      </div>

      <ul className="space-y-3">
        {stories.map((s) => {
          const open = openId === s.id;
          return (
            <li
              key={s.id}
              className="overflow-hidden rounded-xl border border-white/10 bg-night-2/80"
            >
              <button
                type="button"
                className="flex w-full items-start justify-between gap-3 px-4 py-4 text-left"
                onClick={() => setOpenId(open ? null : s.id)}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-mist">
                    <span className="rounded-full border border-lamp/30 px-2 py-0.5 text-lamp-soft">
                      {topicLabel(s.topic)}
                    </span>
                    {(s.extraTopics || []).map((et) => (
                      <span
                        key={et}
                        className="rounded-full border border-white/15 px-2 py-0.5"
                      >
                        +{topicLabel(et)}
                      </span>
                    ))}
                    <TrustBadge
                      level={s.trustLevel as TrustLevel}
                      label={s.trustLabel}
                    />
                    <span>{s.industry}</span>
                    <span>·</span>
                    <span>{s.anonymous ? "匿名灯塔" : s.name}</span>
                    {s.locked ? (
                      <span className="text-lamp/80">未解锁全文</span>
                    ) : null}
                  </div>
                  <h3 className="mt-2 font-serif text-lg text-paper">{s.title}</h3>
                  {!open ? (
                    <p className="mt-1 line-clamp-2 text-sm text-paper-2/80">
                      {s.summary}
                    </p>
                  ) : null}
                </div>
                <span className="mt-1 text-mist">{open ? "收起" : "展开"}</span>
              </button>
              {open ? (
                <div className="border-t border-white/10 px-4 py-4">
                  <pre className="whitespace-pre-wrap font-sans text-[15px] leading-7 text-paper-2">
                    {s.body}
                  </pre>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <Link
                      href={`/s/${s.id}`}
                      className="text-sm text-lamp-soft underline-offset-4 hover:underline"
                    >
                      打开独立页面（可分享链接）
                    </Link>
                    {s.locked ? (
                      <a
                        href="#share"
                        className="rounded-lg bg-lamp px-4 py-2 text-sm font-medium text-night"
                      >
                        去点亮一盏灯，解锁全文
                      </a>
                    ) : (
                      <ReportButton storyId={s.id} />
                    )}
                  </div>
                </div>
              ) : null}
            </li>
          );
        })}
        {!stories.length ? (
          <li className="rounded-xl border border-dashed border-white/15 px-4 py-8 text-center text-sm text-mist">
            该分类下暂时还没有公开的灯。
          </li>
        ) : null}
      </ul>
    </div>
  );
}
