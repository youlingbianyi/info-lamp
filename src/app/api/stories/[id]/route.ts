import { NextResponse } from "next/server";
import { getSimilarStories, getStoryById } from "@/lib/store";
import { toPublicStory } from "@/lib/trust";

export async function GET(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const { searchParams } = new URL(request.url);
  const unlocked = searchParams.get("unlocked") === "1";

  const story = await getStoryById(id);
  if (!story) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  const isPublic =
    story.status === "approved" || story.id === "seed-founder";
  if (!isPublic) {
    return NextResponse.json(
      {
        error: "pending",
        message: "该分享仍在审核中，通过后将公开。",
        entry: {
          id: story.id,
          title: story.title,
          status: story.status,
          topic: story.topic,
        },
      },
      { status: 403 },
    );
  }

  const locked = !unlocked && story.id !== "seed-founder";
  const publicStory = toPublicStory(story, {
    locked,
    body: locked
      ? `${story.summary}\n\n（完整内容：点亮一盏灯后可查看）`
      : story.body,
  });

  const similar = await getSimilarStories(story.topic, story.id, 3);

  return NextResponse.json({
    story: publicStory,
    similar: similar.map((s) => {
      const row = toPublicStory(s, {
        locked: !unlocked && s.id !== "seed-founder",
      });
      return {
        id: row.id,
        title: row.title,
        summary: row.summary,
        topic: row.topic,
        industry: row.industry,
        trustLevel: row.trustLevel,
        trustLabel: row.trustLabel,
        status: row.status,
      };
    }),
  });
}
