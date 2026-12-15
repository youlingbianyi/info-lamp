"use client";

import { useCallback, useState } from "react";
import { TrustBadge } from "@/components/TrustBadge";
import type { TrustLevel } from "@/lib/types";

type AdminRow = {
  id: string;
  title: string;
  industry: string;
  body: string;
  status: string;
  trustLevel: TrustLevel;
  trustLabel: string;
  email?: string;
  emailVerified?: boolean;
  honestyConfirmed?: boolean;
  reportCount?: number;
  reports?: { reason: string; note?: string; at: string }[];
};

export default function AdminPage() {
  const [key, setKey] = useState("local-dev-key");
  const [pending, setPending] = useState<AdminRow[]>([]);
  const [reported, setReported] = useState<AdminRow[]>([]);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch(`/api/admin?key=${encodeURIComponent(key)}`);
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "无权访问");
        setPending([]);
        setReported([]);
        return;
      }
      setPending(data.pending || []);
      setReported(data.reported || []);
      setMsg(`待审 ${data.pending?.length || 0} · 被举报 ${data.reported?.length || 0}`);
    } catch {
      setMsg("加载失败");
    } finally {
      setLoading(false);
    }
  }, [key]);

  async function act(id: string, action: "approve" | "reject" | "founder") {
    const res = await fetch(`/api/admin?key=${encodeURIComponent(key)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "操作失败");
      return;
    }
    setMsg(`已处理：${action} · ${data.entry?.title || id}`);
    await load();
  }

  return (
    <main className="lamp-glow min-h-screen px-4 py-10 text-paper">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="font-serif text-3xl">前路灯 · 审核台</h1>
          <p className="mt-2 text-sm text-mist">
            默认密钥 local-dev-key，上线请用环境变量 ADMIN_KEY 改掉。
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            value={key}
            onChange={(e) => setKey(e.target.value)}
            className="min-w-[200px] flex-1 rounded-lg border border-white/15 bg-night-2 px-3 py-2 text-sm outline-none focus:border-lamp"
            placeholder="ADMIN_KEY"
          />
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className="rounded-lg bg-lamp px-4 py-2 text-sm font-medium text-night"
          >
            {loading ? "加载中…" : "刷新队列"}
          </button>
        </div>
        {msg ? <p className="text-sm text-mist">{msg}</p> : null}

        <section className="space-y-3">
          <h2 className="font-serif text-xl">待审核</h2>
          {!pending.length ? (
            <p className="text-sm text-mist">暂无待审内容</p>
          ) : (
            pending.map((s) => (
              <article
                key={s.id}
                className="rounded-xl border border-white/10 bg-night-2/80 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-mist">
                  <TrustBadge level={s.trustLevel} label={s.trustLabel} />
                  <span>{s.industry}</span>
                  {s.emailVerified ? <span className="text-emerald-300">邮箱已验证</span> : null}
                  {s.email ? <span>联系：{s.email}</span> : null}
                  {s.honestyConfirmed ? <span>已勾诚信声明</span> : null}
                </div>
                <h3 className="font-serif text-lg">{s.title}</h3>
                <pre className="max-h-48 overflow-auto whitespace-pre-wrap text-sm leading-6 text-paper-2">
                  {s.body}
                </pre>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => act(s.id, "approve")}
                    className="rounded-md bg-lamp px-3 py-1.5 text-xs font-medium text-night"
                  >
                    通过
                  </button>
                  <button
                    type="button"
                    onClick={() => act(s.id, "founder")}
                    className="rounded-md border border-lamp/40 px-3 py-1.5 text-xs text-lamp-soft"
                  >
                    通过并标「站长核对」
                  </button>
                  <button
                    type="button"
                    onClick={() => act(s.id, "reject")}
                    className="rounded-md border border-white/20 px-3 py-1.5 text-xs"
                  >
                    拒绝
                  </button>
                </div>
              </article>
            ))
          )}
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-xl">被举报</h2>
          {!reported.length ? (
            <p className="text-sm text-mist">暂无举报</p>
          ) : (
            reported.map((s) => (
              <article
                key={s.id}
                className="rounded-xl border border-red-400/20 bg-night-2/80 p-4 space-y-2"
              >
                <div className="flex flex-wrap gap-2 text-xs text-mist">
                  <span>举报数 {s.reportCount || 0}</span>
                  <TrustBadge level={s.trustLevel} label={s.trustLabel} />
                  <span>状态 {s.status}</span>
                </div>
                <h3 className="font-serif text-lg">{s.title}</h3>
                <ul className="text-xs text-mist space-y-1">
                  {(s.reports || []).map((r, i) => (
                    <li key={`${r.at}-${i}`}>
                      {r.reason}
                      {r.note ? ` · ${r.note}` : ""} · {r.at}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => act(s.id, "reject")}
                    className="rounded-md border border-white/20 px-3 py-1.5 text-xs"
                  >
                    下架（拒绝）
                  </button>
                  <button
                    type="button"
                    onClick={() => act(s.id, "founder")}
                    className="rounded-md border border-lamp/40 px-3 py-1.5 text-xs text-lamp-soft"
                  >
                    保留并标站长核对
                  </button>
                </div>
              </article>
            ))
          )}
        </section>
      </div>
    </main>
  );
}
