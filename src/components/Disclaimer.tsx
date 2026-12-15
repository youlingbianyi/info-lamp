import { disclaimer } from "@/content/site";

export function Disclaimer() {
  return (
    <section
      id="disclaimer"
      className="scroll-mt-20 border-t border-line/30 bg-night-2/30"
    >
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 xl:pl-4">
        <h2 className="font-serif text-xl text-paper sm:text-2xl">
          {disclaimer.title}
        </h2>
        <ul className="mt-4 max-w-3xl space-y-3 text-sm leading-7 text-mist">
          {disclaimer.bullets.map((b) => (
            <li key={b.slice(0, 16)} className="flex gap-2">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-lamp/70" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
