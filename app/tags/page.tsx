import type { Metadata } from "next";
import Link from "next/link";
import { getTags } from "@/lib/posts";
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Tags",
  description: "Topics in the journal: retrieval, agents, chatbots, evaluation.",
  alternates: { canonical: "/tags" },
};

export default async function TagsPage() {
  const tags = await getTags();

  return (
    <div className="shell py-14 md:py-20">
      <p className="kicker">Index</p>
      <h1 className="display mt-4 text-6xl md:text-7xl">Tags</h1>
      <ul className="mt-12 divide-y divide-line border-y border-line">
        {tags.map((tag) => (
          <li key={tag.slug}>
            <Link
              href={`/tags/${tag.slug}`}
              className="group flex items-baseline justify-between gap-6 py-5"
            >
              <span className="font-serif text-4xl tracking-tight group-hover:text-accent md:text-5xl">
                {tag.name}
              </span>
              <span className="kicker">
                {tag.count} {tag.count === 1 ? "note" : "notes"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
