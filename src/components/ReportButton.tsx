"use client";

import { useState } from "react";
import { REPORT_REASONS } from "@/lib/trust";
import type { ReportReason } from "@/lib/types";

export function ReportButton({ storyId }: { storyId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason>("fake");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: storyId, reason, note }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "举报失败");
      } else {
        setMsg(data.message);
        setOpen(false);
      }
    } catch {
      setMsg("网络异常");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-4">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="text-xs text-muted underline-offset-2 hover:text-ink hover:underline"
        >
          举报这条内容
        </button>
      ) : (
        <div className="space-y-2 rounded-lg border border-line bg-card p-3">
          <p className="text-xs text-muted">
            选择原因（同一设备对同一条只能举报一次）
          </p>
          <div className="flex flex-wrap gap-2">
            {REPORT_REASONS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setReason(r.id)}
                className={`rounded-full border px-2 py-1 text-xs ${
                  reason === r.id
                    ? "border-forest bg-forest/10 text-forest"
                    : "border-line text-muted"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            placeholder="补充说明（选填）"
            className="w-full rounded border border-line bg-cream px-2 py-1.5 text-sm outline-none focus:border-forest"
          />
          <div className="flex gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={submit}
              className="btn-forest rounded px-3 py-1.5 text-xs disabled:opacity-60"
            >
              {loading ? "提交中…" : "提交举报"}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded border border-line px-3 py-1.5 text-xs"
            >
              取消
            </button>
          </div>
        </div>
      )}
      {msg ? <p className="mt-2 text-xs text-muted">{msg}</p> : null}
    </div>
  );
}
