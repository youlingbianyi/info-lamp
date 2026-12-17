import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ShareForm } from "@/components/ShareForm";
import { SourceCapture } from "@/components/SourceCapture";

export default function SharePage() {
  return (
    <div className="site-shell flex min-h-screen flex-col">
      <SourceCapture />
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        <h1 className="font-serif text-3xl text-ink sm:text-4xl">分享经历</h1>
        <p className="mt-3 text-sm leading-7 text-muted">
          按统一结构写下事实：原来的情况、准备、结果、一句提醒。阅读不设门槛；你的一条会让同业对照更完整。
        </p>
        <div className="mt-8 rounded-2xl border border-line bg-card p-4 sm:p-8">
          <ShareForm />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
