import Link from "next/link";
import { site } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-forest text-[#f7f3ea]">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div>
          <p className="font-serif text-lg">
            {site.name}{" "}
            <span className="text-sm font-sans text-white/70">{site.nameEn}</span>
          </p>
          <p className="mt-2 max-w-sm text-sm leading-7 text-white/75">
            真实经历档案馆 · a BeStronger project
          </p>
        </div>
        <div className="space-y-2 text-sm text-white/80">
          <p>
            <Link href="/experiences" className="hover:underline">
              发现经历
            </Link>
            {" · "}
            <Link href="/share" className="hover:underline">
              分享经历
            </Link>
            {" · "}
            <Link href="/#purpose" className="hover:underline">
              为什么做
            </Link>
          </p>
          <p>
            删除或撤回公开内容：
            {site.contactEmail ? (
              <a href={`mailto:${site.contactEmail}`} className="underline">
                {site.contactEmail}
              </a>
            ) : (
              <span>请联系站长并注明投稿编号</span>
            )}
          </p>
          <p>
            <Link href="/#disclaimer" className="hover:underline">
              内容说明与免责
            </Link>
            {" · "}
            <Link href="/admin" className="hover:underline">
              审核台
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
