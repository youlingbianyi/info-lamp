import Link from "next/link";
import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ExperiencesBoard } from "@/components/ExperiencesBoard";
import { SourceCapture } from "@/components/SourceCapture";
import { Disclaimer } from "@/components/Disclaimer";
import { purpose, site } from "@/content/site";

export default function HomePage() {
  return (
    <div className="site-shell flex min-h-screen flex-col">
      <SourceCapture />
      <SiteHeader />

      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 pb-12 pt-12 sm:px-6 sm:pb-16 sm:pt-16">
          <p className="fade-up text-sm tracking-[0.18em] text-clay">
            {site.videoCta}
          </p>
          <h1 className="fade-up mt-4 max-w-3xl font-serif text-4xl leading-tight text-ink sm:text-5xl">
            {site.tagline}
          </h1>
          <p className="fade-up mt-5 max-w-2xl text-base leading-8 text-muted sm:text-lg">
            {site.description}
          </p>

          <div className="fade-up mt-10 grid gap-4 sm:grid-cols-2">
            <Link
              href="/experiences"
              className="btn-forest rounded-2xl px-6 py-7 transition"
            >
              <div className="font-serif text-2xl">发现经历</div>
              <p className="mt-2 text-sm leading-7 text-white/80">
                看看别人走过什么路
              </p>
              <p className="mt-6 text-sm font-medium">开始阅读 →</p>
            </Link>
            <Link
              href="/share"
              className="rounded-2xl border border-line bg-card px-6 py-7 text-ink transition hover:border-forest/40"
            >
              <div className="font-serif text-2xl">分享经历</div>
              <p className="mt-2 text-sm leading-7 text-muted">
                把自己的经验留下来
              </p>
              <p className="mt-6 text-sm font-medium text-forest">写一条 →</p>
            </Link>
          </div>
        </section>

        <section className="border-t border-line/70">
          <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
            <div className="mb-6 flex items-end justify-between gap-3">
              <h2 className="font-serif text-2xl text-ink sm:text-3xl">
                最新经历
              </h2>
              <Link
                href="/experiences"
                className="text-sm text-forest hover:underline"
              >
                查看全部
              </Link>
            </div>
            <Suspense fallback={<p className="text-sm text-muted">加载中…</p>}>
              <ExperiencesBoard compact limit={3} />
            </Suspense>
          </div>
        </section>

        <section
          id="purpose"
          className="scroll-mt-20 border-t border-line/70 bg-cream-deep/40"
        >
          <div className="mx-auto grid max-w-5xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[0.9fr_1.1fr]">
            <h2 className="font-serif text-3xl text-ink">我们的约定</h2>
            <ul className="space-y-5">
              {purpose.principles.map((item, i) => (
                <li
                  key={item}
                  className="grid gap-1 border-b border-line pb-4 sm:grid-cols-[7rem_1fr]"
                >
                  <span className="text-sm text-clay">
                    {["开放阅读", "写事实", "先审后发", "可信度"][i] || "约定"}
                  </span>
                  <span className="text-sm leading-7 text-muted">{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mx-auto max-w-5xl px-4 pb-14 sm:px-6">
            <h3 className="font-serif text-2xl text-ink">{purpose.title}</h3>
            <div className="mt-5 max-w-3xl space-y-4 text-[15px] leading-8 text-muted">
              {purpose.paragraphs.map((p) => (
                <p key={p.slice(0, 12)}>{p}</p>
              ))}
            </div>
          </div>
        </section>

        <Disclaimer />
      </main>

      <SiteFooter />
    </div>
  );
}
