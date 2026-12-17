import Link from "next/link";
import { templates } from "@/content/site";
import type { PublicStory } from "@/lib/types";
import { experienceYearOf } from "@/lib/storyStructure";
import { TrustBadge } from "@/components/TrustBadge";

function oneTruthOf(story: PublicStory): string {
  const t = story.answers?.oneTruth?.trim();
  if (t) return t;
  const lines = String(story.body || "").split("\n").map((l) => l.trim());
  const idx = lines.findIndex((l) => l.includes("提醒") || l.includes("一句"));
  if (idx >= 0) {
    const next = lines.slice(idx + 1).find((l) => l && !l.startsWith("#"));
    if (next) return next;
  }
  return story.summary;
}

export function ExperienceCard({ story }: { story: PublicStory }) {
  const topic =
    templates.find((t) => t.id === story.topic)?.shortTitle || story.topic;
  const year = experienceYearOf(story);
  const place =
    story.city && story.city !== "未填写" ? story.city : null;
  const meta = [year, place].filter(Boolean).join(" · ");
  const tip = oneTruthOf(story);

  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-card p-5 shadow-[0_1px_0_rgba(38,61,53,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="btn-forest rounded-full px-2.5 py-0.5 text-xs">
          {topic}
        </span>
        {meta ? <span className="text-muted">{meta}</span> : null}
      </div>
      <h3 className="mt-3 font-serif text-lg leading-snug text-ink">
        <Link
          href={`/experiences/${story.id}`}
          className="hover:text-forest"
        >
          {story.title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">
        {story.summary}
      </p>
      {tip ? (
        <p className="mt-3 border-t border-line pt-3 text-sm leading-6 text-clay">
          <span className="font-medium">提醒 </span>
          {tip.length > 72 ? `${tip.slice(0, 72)}…` : tip}
        </p>
      ) : null}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
        <TrustBadge level={story.trustLevel} label={story.trustLabel} />
        <Link
          href={`/experiences/${story.id}`}
          className="text-sm font-medium text-forest hover:underline"
        >
          阅读全文 →
        </Link>
      </div>
    </article>
  );
}
