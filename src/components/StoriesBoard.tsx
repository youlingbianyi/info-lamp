"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { templates, type TemplateId } from "@/content/site";
import type { PublicStory, TrustLevel } from "@/lib/types";
import { experienceYearOf } from "@/lib/storyStructure";
import { StoryReading } from "@/components/StoryReading";
import { TrustBadge } from "@/components/TrustBadge";
import { ReportButton } from "@/components/ReportButton";

type Row = PublicStory;

export function StoriesBoard() {
  const [stories, setStories] = useState<Row[]>([]);
  const [openId, setOpenId] = useState<string | null>("seed-founder");
  const [filter, setFilter] = useState<TemplateId | "all">("all");
  const [industryQ, setIndustryQ] = useState("");
  const [year, setYear] = useState<string>("all");
  const [draftIndustry, setDraftIndustry] = useState("");

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (filter !== "all") params.set("topic", filter);
    if (industryQ.trim()) params.set("industry", industryQ.trim());
    if (year !== "all") params.set("year", year);
    const res = await fetch(`/api/stories?${params.toString()}`);
    const data = await res.json();
    setStories(data.stories || []);
  }, [filter, industryQ, year]);

  useEffect(() => {
    load();
  }, [load]);

  const yearOptions = useMemo(() => {
    const set = new Set<string>();
    for (const s of stories) {
      const y = experienceYearOf(s);
      if (y) set.add(y);
    }
    // 保证筛选项里有常见年份，即使当前列表被滤空也能切回
    ["2026", "2025", "2024", "2023"].forEach((y) => set.add(y));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [stories]);

  function topicLabel(id: string) {
    return templates.find((t) => t.id === id)?.shortTitle ?? id;
  }

  function applyIndustry(e: React.FormEvent) {
    e.preventDefault();
    setIndustryQ(draftIndustry.trim());
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-paper sm:text-3xl">查找经历</h2>
          <p className="mt-1 text-sm text-mist">
            公开经历可直接阅读。请留意可信度标签：标注的是核验方式，不是「内容已被证明属实」。
            当前 {stories.length} 条
            {stories.length < 8 ? " · 样本仍少，结论请慎用" : ""}。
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

      <form
        onSubmit={applyIndustry}
        className="flex flex-wrap items-center gap-2"
      >
        <input
          value={draftIndustry}
          onChange={(e) => setDraftIndustry(e.target.value)}
          placeholder="按行业 / 岗位关键词筛选，如：测试"
          className="min-w-[200px] flex-1 rounded-lg border border-white/10 bg-night-2 px-3 py-2 text-sm outline-none focus:border-lamp"
        />
        <button
          type="submit"
          className="rounded-lg border border-lamp/40 px-3 py-2 text-sm text-lamp-soft"
        >
          筛选
        </button>
        {industryQ ? (
          <button
            type="button"
            onClick={() => {
              setIndustryQ("");
              setDraftIndustry("");
            }}
            className="text-xs text-mist underline-offset-2 hover:underline"
          >
            清除关键词
          </button>
        ) : null}
      </form>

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
          全部类型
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

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setYear("all")}
          className={`rounded-full border px-3 py-1 text-xs ${
            year === "all"
              ? "border-lamp bg-lamp/15 text-lamp-soft"
              : "border-white/10 text-mist"
          }`}
        >
          全部年份
        </button>
        {yearOptions.map((y) => (
          <button
            key={y}
            type="button"
            onClick={() => setYear(y)}
            className={`rounded-full border px-3 py-1 text-xs ${
              year === y
                ? "border-lamp bg-lamp/15 text-lamp-soft"
                : "border-white/10 text-mist"
            }`}
          >
            {y}
          </button>
        ))}
      </div>
      <p className="text-xs text-mist">
        更多维度（城市、年限区间等）会逐步增加；现在先按类型、关键词与年份对照。
      </p>

      <ul className="space-y-3">
        {stories.map((s) => {
          const open = openId === s.id;
          const y = experienceYearOf(s);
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
                    <TrustBadge
                      level={s.trustLevel as TrustLevel}
                      label={s.trustLabel}
                    />
                    <span>{s.industry}</span>
                    {y ? (
                      <>
                        <span>·</span>
                        <span>{y}年</span>
                      </>
                    ) : null}
                    <span>·</span>
                    <span>{s.anonymous ? "匿名分享" : s.name}</span>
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
                  <StoryReading story={s} />
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <Link
                      href={`/s/${s.id}`}
                      className="text-sm text-lamp-soft underline-offset-4 hover:underline"
                    >
                      打开独立页面（可分享链接）
                    </Link>
                    <ReportButton storyId={s.id} />
                  </div>
                </div>
              ) : null}
            </li>
          );
        })}
        {!stories.length ? (
          <li className="rounded-xl border border-dashed border-white/15 px-4 py-8 text-center text-sm text-mist">
            该筛选下暂时还没有公开经历。你可以先看站长故事，或留下第一条。
          </li>
        ) : null}
      </ul>
    </div>
  );
}
