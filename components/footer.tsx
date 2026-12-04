import Link from "next/link";
import { site } from "@/lib/site";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-24 border-t border-line">
      <div className="shell grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-6">
          <p className="font-serif text-5xl italic tracking-tight">Oki</p>
          <p className="mt-3 max-w-sm text-muted">
            {site.author} · {site.location}. Notes on chatbots, retrieval, and agentic workflows.
          </p>
        </div>
        <div className="md:col-span-3">
          <p className="kicker">Index</p>
          <ul className="mt-4 space-y-2">
            <li><Link href="/writing" className="hover:text-accent">Journal</Link></li>
            <li><Link href="/tags" className="hover:text-accent">Tags</Link></li>
            <li><Link href="/about" className="hover:text-accent">About</Link></li>
          </ul>
        </div>
        <div className="md:col-span-3">
          <p className="kicker">Elsewhere</p>
          <ul className="mt-4 space-y-2">
            <li>
              <a href={site.github} className="hover:text-accent" rel="noreferrer noopener" target="_blank">
                GitHub
              </a>
            </li>
            <li>
              <a href="/rss.xml" className="hover:text-accent">RSS</a>
            </li>
          </ul>
        </div>
      </div>
      <div className="shell flex flex-col gap-2 border-t border-line py-5 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>© {year} {site.author}</p>
        <p>blog.bayonetbaron.world</p>
      </div>
    </footer>
  );
}
