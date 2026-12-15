import { NextResponse } from "next/server";
import { reportStory } from "@/lib/store";
import type { ReportReason } from "@/lib/types";
import { REPORT_REASONS } from "@/lib/trust";

const valid = new Set(REPORT_REASONS.map((r) => r.id));

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const reason = body.reason as ReportReason;
    if (!body.id || !valid.has(reason)) {
      return NextResponse.json({ error: "参数无效" }, { status: 400 });
    }

    const result = await reportStory({
      id: body.id,
      reason,
      note: body.note,
      ip: request.headers.get("x-forwarded-for") || "0",
      ua: request.headers.get("user-agent") || "unknown",
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      ok: true,
      message: "已收到举报，站长会尽快处理。感谢你维护这块公共地。",
      reportCount: result.reportCount,
    });
  } catch {
    return NextResponse.json({ error: "举报失败" }, { status: 500 });
  }
}
