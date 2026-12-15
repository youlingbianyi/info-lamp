"use client";

import { useEffect, useState } from "react";
import { tocItems } from "@/content/site";

export function SideToc() {
  const [active, setActive] = useState<string>("top");
  const [openMobile, setOpenMobile] = useState(false);

  useEffect(() => {
    const ids = tocItems.map((t) => t.id);
    const els = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) setActive(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: [0.1, 0.25, 0.5] },
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  function jump(id: string) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    setOpenMobile(false);
  }

  const list = (
    <nav aria-label="页面目录" className="space-y-1">
      <p className="mb-3 px-2 text-[11px] tracking-[0.18em] text-mist uppercase">
        目录
      </p>
      {tocItems.map((item) => {
        const isActive = active === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => jump(item.id)}
            className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm transition ${
              isActive
                ? "bg-lamp/15 text-lamp-soft"
                : "text-paper-2/80 hover:bg-white/5 hover:text-paper"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isActive ? "bg-lamp shadow-[0_0_8px_rgba(230,169,58,0.8)]" : "bg-white/25"
              }`}
            />
            {item.label}
          </button>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* 桌面：左侧悬浮 */}
      <aside className="pointer-events-none fixed top-1/2 left-4 z-50 hidden -translate-y-1/2 xl:block">
        <div className="pointer-events-auto w-36 rounded-2xl border border-line/40 bg-night/90 p-3 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-md">
          {list}
        </div>
      </aside>

      {/* 平板/手机：右下角可展开 */}
      <div className="fixed right-3 bottom-3 z-50 xl:hidden">
        {openMobile ? (
          <div className="mb-2 w-44 rounded-2xl border border-line/40 bg-night/95 p-3 shadow-xl backdrop-blur-md">
            {list}
          </div>
        ) : null}
        <button
          type="button"
          onClick={() => setOpenMobile((v) => !v)}
          className="rounded-full border border-lamp/40 bg-night px-4 py-2.5 text-sm text-lamp-soft shadow-lg"
        >
          {openMobile ? "收起目录" : "目录"}
        </button>
      </div>
    </>
  );
}
