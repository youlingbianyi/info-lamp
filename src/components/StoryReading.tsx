import { templates } from "@/content/site";
import type { PublicStory } from "@/lib/types";
import {
  blocksFromStory,
  experienceYearOf,
  trustSourceLine,
} from "@/lib/storyStructure";
import { TrustBadge } from "@/components/TrustBadge";

export function StoryReading({
  story,
  tone = "dark",
}: {
  story: PublicStory;
  tone?: "dark" | "paper";
}) {
  const topicName =
    templates.find((t) => t.id === story.topic)?.shortTitle || story.topic;
  const year = experienceYearOf(story);
  const blocks = blocksFromStory(story);
  const meta = [
    story.city && story.city !== "未填写" ? story.city : null,
    story.industry,
    topicName,
    year ? `${year}年` : null,
  ].filter(Boolean);

  const titleCls = tone === "paper" ? "text-ink" : "text-paper";
  const bodyCls = tone === "paper" ? "text-ink/85" : "text-paper-2";
  const mistCls = tone === "paper" ? "text-ink/55" : "text-mist";
  const borderCls = tone === "paper" ? "border-ink/10" : "border-white/10";

  return (
    <div className="space-y-5">
      <div className={`flex flex-wrap items-center gap-2 text-xs ${mistCls}`}>
        <span
          className={`rounded-full border px-2 py-0.5 ${
            tone === "paper"
              ? "border-ink/20 text-ink/70"
              : "border-lamp/30 text-lamp-soft"
          }`}
        >
          {topicName}
        </span>
        {(story.extraTopics || []).map((et) => (
          <span
            key={et}
            className={`rounded-full border px-2 py-0.5 ${
              tone === "paper" ? "border-ink/15" : "border-white/15"
            }`}
          >
            +{templates.find((t) => t.id === et)?.shortTitle || et}
          </span>
        ))}
        <TrustBadge level={story.trustLevel} label={story.trustLabel} />
        <span>{story.anonymous ? "匿名分享" : story.name}</span>
      </div>

      {meta.length ? (
        <p className={`text-sm ${mistCls}`}>{meta.join(" · ")}</p>
      ) : null}

      <div className="space-y-6">
        {blocks.map((b) => (
          <section key={b.title}>
            <h4 className={`font-serif text-lg ${titleCls}`}>{b.title}</h4>
            <pre
              className={`mt-2 whitespace-pre-wrap font-sans text-[15px] leading-7 ${bodyCls}`}
            >
              {b.body}
            </pre>
          </section>
        ))}
      </div>

      <p className={`border-t ${borderCls} pt-4 text-xs leading-6 ${mistCls}`}>
        {trustSourceLine(story.trustLevel, story.trustLabel)}
        {story.createdAt
          ? ` · 分享于 ${story.createdAt.slice(0, 10)}`
          : null}
      </p>
    </div>
  );
}
