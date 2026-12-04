import Link from "next/link";
import type { Post } from "@/lib/types";
import { formatDate, tagSlug } from "@/lib/text";

export function PostList({ posts }: { posts: Post[] }) {
  if (posts.length === 0) {
    return (
      <p className="border-y border-line py-16 text-lg text-muted">
        Nothing published yet. New notes appear here once they are checked off in Notion.
      </p>
    );
  }

  return (
    <ol className="border-b border-line">
      {posts.map((post, index) => (
        <li key={post.id} className="index-row group border-t border-line hover:bg-paper-2/70">
          <article className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 py-6 md:grid-cols-[4.5rem_minmax(0,1fr)_auto] md:items-baseline md:gap-x-8 md:py-8">
            <p className="font-serif text-2xl italic text-muted motion-safe:transition-colors group-hover:text-accent">
              {String(index + 1).padStart(2, "0")}
            </p>
            <div className="min-w-0">
              <h2 className="font-serif text-[1.65rem] leading-tight tracking-tight md:text-[2rem]">
                <Link href={`/writing/${post.slug}`} className="rounded-sm">
                  {post.title}
                  <span aria-hidden className="ml-2 inline-block text-accent opacity-0 motion-safe:transition-opacity group-hover:opacity-100">
                    →
                  </span>
                </Link>
              </h2>
              {post.summary ? <p className="mt-2 max-w-2xl text-muted">{post.summary}</p> : null}
            </div>
            <div className="col-start-2 flex flex-col items-start gap-2 md:col-start-auto md:items-end">
              <div className="flex flex-wrap gap-x-3 gap-y-1 md:justify-end">
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/tags/${tagSlug(tag)}`}
                    className="kicker hover:text-accent"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
              <p className="kicker whitespace-nowrap">
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                <span aria-hidden> · </span>
                <span>{post.readingMinutes} min</span>
              </p>
            </div>
          </article>
        </li>
      ))}
    </ol>
  );
}
