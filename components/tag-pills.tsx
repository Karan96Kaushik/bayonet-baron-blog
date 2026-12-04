import Link from "next/link";
import type { TagSummary } from "@/lib/types";

export function TagPills({
  tags,
  active,
}: {
  tags: TagSummary[];
  active?: string;
}) {
  return (
    <nav className="flex flex-wrap gap-2" aria-label="Filter by tag">
      <Link
        href="/writing"
        aria-current={active ? undefined : "page"}
        className={`inline-flex min-h-10 items-center rounded-full border px-3 text-sm ${
          active ? "border-line text-muted hover:text-ink" : "border-ink bg-ink text-paper"
        }`}
      >
        All
      </Link>
      {tags.map((tag) => {
        const current = tag.slug === active;
        return (
          <Link
            key={tag.slug}
            href={`/tags/${tag.slug}`}
            aria-current={current ? "page" : undefined}
            className={`inline-flex min-h-10 items-center rounded-full border px-3 text-sm ${
              current ? "border-ink bg-ink text-paper" : "border-line text-ink hover:border-accent"
            }`}
          >
            {tag.name}
            <span className="ml-2 text-xs opacity-70">{tag.count}</span>
          </Link>
        );
      })}
    </nav>
  );
}
