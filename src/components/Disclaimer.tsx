import { disclaimer } from "@/content/site";

export function Disclaimer() {
  return (
    <section
      id="disclaimer"
      className="scroll-mt-20 border-t border-line/70 bg-cream-deep/30"
    >
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <h2 className="font-serif text-xl text-ink sm:text-2xl">
          {disclaimer.title}
        </h2>
        <ul className="mt-4 max-w-3xl space-y-3 text-sm leading-7 text-muted">
          {disclaimer.bullets.map((b) => (
            <li key={b.slice(0, 16)} className="flex gap-2">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-clay" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
