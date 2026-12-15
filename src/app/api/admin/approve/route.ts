import { NextResponse } from "next/server";
import { approveStory } from "@/lib/store";
import { toPublicStory } from "@/lib/trust";

/** 兼容旧接口：POST { id }，Header/query key */
export async function POST(request: Request) {
  const adminKey = process.env.ADMIN_KEY || "local-dev-key";
  const headerKey = request.headers.get("x-admin-key");
  const { searchParams } = new URL(request.url);
  const queryKey = searchParams.get("key");
  if (headerKey !== adminKey && queryKey !== adminKey) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  if (!body.id) {
    return NextResponse.json({ error: "missing id" }, { status: 400 });
  }
  const entry = await approveStory(body.id, {
    founderVerified: Boolean(body.founderVerified),
  });
  if (!entry) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, entry: toPublicStory(entry) });
}
