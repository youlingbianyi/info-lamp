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
          className="text-xs text-mist underline-offset-2 hover:text-paper-2 hover:underline"
        >
          举报这条内容
        </button>
      ) : (
        <div className="rounded-lg border border-white/10 bg-night p-3 space-y-2">
          <p className="text-xs text-mist">选择原因（同一设备对同一条只能举报一次）</p>
          <div className="flex flex-wrap gap-2">
            {REPORT_REASONS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setReason(r.id)}
                className={`rounded-full border px-2.5 py-1 text-xs ${
                  reason === r.id
                    ? "border-lamp/50 text-lamp-soft"
                    : "border-white/15 text-mist"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="补充说明（可选）"
            className="w-full rounded-md border border-white/10 bg-night-2 px-2 py-1.5 text-xs outline-none focus:border-lamp"
          />
          <div className="flex gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={submit}
              className="rounded-md bg-lamp px-3 py-1.5 text-xs font-medium text-night disabled:opacity-60"
            >
              {loading ? "提交中…" : "确认举报"}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md border border-white/15 px-3 py-1.5 text-xs"
            >
              取消
            </button>
          </div>
        </div>
      )}
      {msg ? <p className="mt-2 text-xs text-mist">{msg}</p> : null}
    </div>
  );
}
