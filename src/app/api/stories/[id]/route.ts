import { NextResponse } from "next/server";
import { getSimilarStories, getStoryById } from "@/lib/store";
import { toPublicStory } from "@/lib/trust";

export async function GET(
  _request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;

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

  const publicStory = toPublicStory(story, { locked: false });
  const similar = await getSimilarStories(story.topic, story.id, 3);

  return NextResponse.json({
    story: publicStory,
    similar: similar.map((s) => toPublicStory(s, { locked: false })),
  });
}
