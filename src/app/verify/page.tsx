"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function VerifyInner() {
  const sp = useSearchParams();
  const ok = sp.get("ok") === "1";
  const title = sp.get("title") || "你的分享";

  return (
    <div className="w-full max-w-md rounded-2xl border border-white/10 bg-night-2 p-8 text-center">
      <div className="mx-auto mb-4 h-3 w-3 rounded-full bg-lamp shadow-[0_0_16px_rgba(230,169,58,0.9)]" />
      <h1 className="font-serif text-2xl text-paper">
        {ok ? "邮箱已验证" : "验证失败"}
      </h1>
      <p className="mt-3 text-sm leading-7 text-mist">
        {ok
          ? `「${title}」已标记为「已验证联系方式」。仍需站长审核通过后才会公开。`
          : "链接无效或已使用过。若刚提交过，请检查是否点开了最新验证链接。"}
      </p>
      <Link
        href="/#lamps"
        className="mt-6 inline-block rounded-lg bg-lamp px-4 py-2 text-sm font-medium text-night"
      >
        返回前路灯
      </Link>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <main className="lamp-glow flex min-h-screen items-center justify-center px-4">
      <Suspense fallback={<p className="text-mist">加载中…</p>}>
        <VerifyInner />
      </Suspense>
    </main>
  );
}
