import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ExperiencesBoard } from "@/components/ExperiencesBoard";

export default function ExperiencesPage() {
  return (
    <div className="site-shell flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        <h1 className="font-serif text-3xl text-ink sm:text-4xl">发现经历</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">
          公开经历可直接阅读。请留意可信度标签：标注的是核验方式，不是「内容已被证明属实」。
        </p>
        <div className="mt-8">
          <Suspense fallback={<p className="text-sm text-muted">加载中…</p>}>
            <ExperiencesBoard />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
