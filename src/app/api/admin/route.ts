import { NextResponse } from "next/server";
import {
  approveStory,
  listPending,
  listReported,
  rejectStory,
  setFounderVerified,
} from "@/lib/store";
import { toPublicStory } from "@/lib/trust";

function authorized(request: Request): boolean {
  const adminKey = process.env.ADMIN_KEY || "local-dev-key";
  const headerKey = request.headers.get("x-admin-key");
  const { searchParams } = new URL(request.url);
  const queryKey = searchParams.get("key");
  return headerKey === adminKey || queryKey === adminKey;
}

export async function GET(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const pending = await listPending();
  const reported = await listReported();
  return NextResponse.json({
    pending: pending.map((e) => ({
      ...toPublicStory(e),
      email: e.email ? `${e.email.slice(0, 2)}***` : "",
      emailVerified: e.emailVerified,
      honestyConfirmed: e.honestyConfirmed,
      reports: e.reports?.map((r) => ({
        reason: r.reason,
        note: r.note,
        at: r.at,
      })),
    })),
    reported: reported.map((e) => ({
      ...toPublicStory(e),
      reports: e.reports?.map((r) => ({
        reason: r.reason,
        note: r.note,
        at: r.at,
      })),
    })),
  });
}

export async function POST(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { id, action } = body as {
    id?: string;
    action?: "approve" | "reject" | "founder";
  };

  if (!id || !action) {
    return NextResponse.json({ error: "missing id/action" }, { status: 400 });
  }

  let entry = null;
  if (action === "approve") entry = await approveStory(id);
  if (action === "reject") entry = await rejectStory(id);
  if (action === "founder") {
    entry = await setFounderVerified(id);
    if (entry && entry.status === "pending") {
      entry = await approveStory(id, { founderVerified: true });
    }
  }

  if (!entry) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true, entry: toPublicStory(entry) });
}
