import Link from "next/link";
import { site } from "@/content/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/40 bg-night/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/#top" className="group flex items-center gap-2">
          <span className="lamp-dot inline-block h-2.5 w-2.5 rounded-full bg-lamp shadow-[0_0_16px_rgba(230,169,58,0.9)]" />
          <span className="font-serif text-lg tracking-wide text-paper">
            {site.name}
          </span>
          <span className="hidden text-xs text-mist sm:inline">{site.nameEn}</span>
        </Link>
        <a
          href="#share"
          className="rounded-md bg-lamp px-3 py-1.5 text-sm font-medium text-night hover:bg-lamp-soft"
        >
          点亮一盏灯
        </a>
      </div>
    </header>
  );
}
