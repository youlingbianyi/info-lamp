import Link from "next/link";
import { site } from "@/content/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-cream/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-2">
          <span className="lamp-dot inline-block h-2 w-2 rounded-full bg-clay" />
          <span className="font-serif text-lg tracking-wide text-ink">
            {site.name}
          </span>
          <span className="hidden text-xs text-muted sm:inline">{site.nameEn}</span>
        </Link>
        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/experiences"
            className="rounded-md px-2 py-1.5 text-sm text-ink/80 hover:text-forest"
          >
            发现经历
          </Link>
          <Link
            href="/share"
            className="btn-forest rounded-md px-3 py-1.5 text-sm font-medium"
          >
            分享经历
          </Link>
        </nav>
      </div>
    </header>
  );
}
