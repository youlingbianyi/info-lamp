import { SiteHeader } from "@/components/SiteHeader";
import { SideToc } from "@/components/SideToc";
import { ShareForm } from "@/components/ShareForm";
import { StoriesBoard } from "@/components/StoriesBoard";
import { Disclaimer } from "@/components/Disclaimer";
import { SourceCapture } from "@/components/SourceCapture";
import { founderStory, purpose, site, templates } from "@/content/site";

export default function HomePage() {
  return (
    <div className="lamp-glow flex-1">
      <SourceCapture />
      <SiteHeader />
      <SideToc />

      <main className="xl:pl-40">
        {/* Hero：品牌先于一切 */}
        <section
          id="top"
          className="relative mx-auto max-w-6xl scroll-mt-20 px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20"
        >
          <p className="fade-up text-sm tracking-[0.2em] text-lamp/90">
            {site.videoCta}
          </p>
          <h1 className="fade-up mt-4 font-serif text-5xl leading-tight tracking-wide text-paper sm:text-7xl">
            {site.name}
          </h1>
          <p className="fade-up mt-4 max-w-xl font-serif text-xl text-lamp-soft sm:text-2xl">
            {site.tagline}
          </p>
          <p className="fade-up mt-6 max-w-2xl text-base leading-8 text-paper-2/90 sm:text-lg">
            {site.description}
          </p>
          <div className="fade-up mt-8 flex flex-wrap gap-3">
            <a
              href="#share"
              className="rounded-lg bg-lamp px-5 py-3 font-medium text-night hover:bg-lamp-soft"
            >
              点亮一盏灯
            </a>
            <a
              href="#story"
              className="rounded-lg border border-white/15 px-5 py-3 text-paper hover:border-lamp/50"
            >
              先看站长故事
            </a>
          </div>
        </section>

        <section
          id="purpose"
          className="scroll-mt-20 border-t border-line/30 bg-night-2/50"
        >
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <h2 className="font-serif text-3xl text-paper sm:text-4xl">
                {purpose.title}
              </h2>
              <div className="mt-6 space-y-5 text-[15px] leading-8 text-paper-2/90 sm:text-base">
                {purpose.paragraphs.map((p) => (
                  <p key={p.slice(0, 12)}>{p}</p>
                ))}
              </div>
            </div>
            <aside className="rounded-2xl border border-line/50 bg-night/60 p-6">
              <h3 className="font-serif text-xl text-lamp-soft">我们约定</h3>
              <ul className="mt-4 space-y-4">
                {purpose.principles.map((item) => (
                  <li key={item} className="flex gap-3 text-sm leading-7 text-paper-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lamp" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </section>

        <section id="story" className="scroll-mt-20 border-t border-line/30">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm text-lamp">{founderStory.badge}</p>
                <h2 className="mt-2 font-serif text-3xl text-paper sm:text-4xl">
                  {founderStory.title}
                </h2>
                <p className="mt-2 text-mist">{founderStory.subtitle}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {founderStory.facts.map((f) => (
                  <div
                    key={f.label}
                    className="rounded-lg border border-white/10 bg-night-2 px-3 py-2"
                  >
                    <div className="text-[11px] text-mist">{f.label}</div>
                    <div className="text-sm text-paper">{f.value}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
              <article className="paper-panel rounded-2xl p-6 shadow-[0_20px_60px_rgba(0,0,0,0.35)] sm:p-8">
                <div className="space-y-8">
                  {founderStory.sections.map((s) => (
                    <section key={s.heading}>
                      <h3 className="font-serif text-xl text-ink">{s.heading}</h3>
                      <p className="mt-3 text-[15px] leading-8 text-ink/85">{s.body}</p>
                    </section>
                  ))}
                </div>
                <p className="mt-8 border-t border-ink/10 pt-6 text-sm text-ink/60">
                  文案在{" "}
                  <code className="rounded bg-paper-2 px-1.5 py-0.5 text-xs">
                    src/content/site.ts
                  </code>{" "}
                  ，改成你的真实时间线会更有信任感。
                </p>
              </article>

              <aside id="templates" className="scroll-mt-20 space-y-4">
                <div>
                  <h3 className="font-serif text-2xl text-paper">模板说明</h3>
                  <p className="mt-2 text-sm leading-7 text-mist">
                    先选侧重点 → 填共同固定项 + 该侧重点固定项 → 按需勾选选填项。不必全写。
                  </p>
                </div>
                {templates.map((t) => (
                  <details
                    key={t.id}
                    className="group rounded-xl border border-white/10 bg-night-2/90 open:border-lamp/40"
                    open={t.id === "career-switch"}
                  >
                    <summary className="cursor-pointer list-none px-4 py-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="font-medium text-paper">{t.title}</div>
                          <div className="text-xs text-mist">{t.subtitle}</div>
                        </div>
                        <span className="text-mist transition group-open:rotate-45">+</span>
                      </div>
                    </summary>
                    <div className="space-y-3 border-t border-white/10 px-4 py-3 text-sm leading-7 text-paper-2">
                      <div>
                        <p className="text-xs tracking-wide text-lamp">固定必填</p>
                        <ul className="mt-1 space-y-1">
                          {t.requiredFields.map((f) => (
                            <li key={f.key}>· {f.label}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs tracking-wide text-mist">选填（勾选后出现）</p>
                        <ul className="mt-1 space-y-1">
                          {t.optionalFields.map((f) => (
                            <li key={f.key}>· {f.label}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <div className="px-4 pb-4">
                      <a
                        href="#share"
                        className="text-sm text-lamp-soft underline-offset-4 hover:underline"
                      >
                        去表单填写 →
                      </a>
                    </div>
                  </details>
                ))}
              </aside>
            </div>
          </div>
        </section>

        <section
          id="share"
          className="scroll-mt-20 border-t border-line/30 bg-night-2/40"
        >
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <div className="mb-8 max-w-2xl">
              <h2 className="font-serif text-3xl text-paper sm:text-4xl">点亮一盏灯</h2>
              <p className="mt-3 text-[15px] leading-8 text-mist">
                两步填写：先写最小三项即可提交；想写细再补细节，还可附带其他侧重。视频带来的访问会自动记下 from / video / topic。
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-night/70 p-4 sm:p-8">
              <ShareForm />
            </div>
          </div>
        </section>

        <section id="lamps" className="scroll-mt-20 border-t border-line/30">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <StoriesBoard />
          </div>
        </section>

        <div className="xl:pl-40">
          <Disclaimer />
        </div>
      </main>

      <footer className="border-t border-line/30 py-10 text-center text-sm text-mist xl:pl-40">
        <p>
          {site.name} · {site.nameEn}
        </p>
        <p className="mt-2">一个错误选择，可能要用好多年纠正。愿你少走一点黑路。</p>
        <p className="mt-3">
          <a href="#disclaimer" className="underline-offset-2 hover:underline">
            内容说明与免责
          </a>
          {" · "}
          <a href="/admin" className="underline-offset-2 hover:underline">
            审核台
          </a>
        </p>
      </footer>
    </div>
  );
}
