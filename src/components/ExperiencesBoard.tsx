"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { templates, type TemplateId } from "@/content/site";
import type { PublicStory } from "@/lib/types";
import { experienceYearOf } from "@/lib/storyStructure";
import { ExperienceCard } from "@/components/ExperienceCard";

export function ExperiencesBoard({
  compact = false,
  limit,
}: {
  compact?: boolean;
  limit?: number;
}) {
  const searchParams = useSearchParams();
  const topicFromUrl = searchParams.get("topic");
  const initialTopic =
    topicFromUrl && templates.some((t) => t.id === topicFromUrl)
      ? (topicFromUrl as TemplateId)
      : "all";

  const [stories, setStories] = useState<PublicStory[]>([]);
  const [filter, setFilter] = useState<TemplateId | "all">(initialTopic);
  const [year, setYear] = useState<string>("all");
  const [industryQ, setIndustryQ] = useState("");
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setFilter(initialTopic);
  }, [initialTopic]);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filter !== "all") params.set("topic", filter);
    if (industryQ.trim()) params.set("industry", industryQ.trim());
    if (year !== "all") params.set("year", year);
    try {
      const res = await fetch(`/api/stories?${params.toString()}`);
      const data = await res.json();
      setStories(data.stories || []);
    } catch {
      setStories([]);
    } finally {
      setLoading(false);
    }
  }, [filter, industryQ, year]);

  useEffect(() => {
    load();
  }, [load]);

  const yearOptions = useMemo(() => {
    const set = new Set<string>(["2026", "2025", "2024", "2023"]);
    for (const s of stories) {
      const y = experienceYearOf(s);
      if (y) set.add(y);
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [stories]);

  const shown = limit ? stories.slice(0, limit) : stories;

  return (
    <div className="space-y-5">
      {!compact ? (
        <>
          <form
            className="flex flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              setIndustryQ(draft.trim());
            }}
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="按行业 / 岗位 / 城市筛选，如：测试"
              className="min-w-[200px] flex-1 rounded-xl border border-line bg-card px-3 py-2.5 text-sm outline-none focus:border-forest"
            />
            <button
              type="submit"
              className="btn-forest rounded-xl px-4 py-2.5 text-sm font-medium"
            >
              搜索
            </button>
          </form>

          <div className="space-y-2">
            <p className="text-xs text-muted">类型</p>
            <div className="flex flex-wrap gap-2">
              <FilterChip
                active={filter === "all"}
                onClick={() => setFilter("all")}
                label="全部"
              />
              {templates.map((t) => (
                <FilterChip
                  key={t.id}
                  active={filter === t.id}
                  onClick={() => setFilter(t.id)}
                  label={t.shortTitle}
                />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs text-muted">年份</p>
            <div className="flex flex-wrap gap-2">
              <FilterChip
                active={year === "all"}
                onClick={() => setYear("all")}
                label="全部"
              />
              {yearOptions.map((y) => (
                <FilterChip
                  key={y}
                  active={year === y}
                  onClick={() => setYear(y)}
                  label={y}
                />
              ))}
            </div>
          </div>

          <p className="text-sm text-muted">
            {loading ? "加载中…" : `共 ${stories.length} 条`}
            {!loading && stories.length < 8
              ? " · 样本仍少，结论请慎用"
              : null}
          </p>
        </>
      ) : null}

      {shown.length ? (
        <div
          className={`grid gap-4 ${
            compact
              ? "sm:grid-cols-2 lg:grid-cols-3"
              : "sm:grid-cols-1 md:grid-cols-2"
          }`}
        >
          {shown.map((s) => (
            <ExperienceCard key={s.id} story={s} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-line bg-card/60 px-4 py-10 text-center text-sm text-muted">
          {loading
            ? "加载中…"
            : "暂时还没有公开经历。你可以先看站长故事，或留下第一条。"}
        </div>
      )}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs ${
        active
          ? "btn-forest border-forest"
          : "border-line bg-card text-muted hover:border-forest/40"
      }`}
    >
      {label}
    </button>
  );
}
