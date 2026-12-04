import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostList } from "@/components/post-list";
import { TagPills } from "@/components/tag-pills";
import { getPostsByTag, getTags } from "@/lib/posts";
export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  const tags = await getTags();
  return tags.map((tag) => ({ tag: tag.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag: slug } = await params;
  const result = await getPostsByTag(decodeURIComponent(slug));
  if (!result) return { title: "Tag" };
  return {
    title: result.tag.name,
    description: `Notes tagged ${result.tag.name}.`,
    alternates: { canonical: `/tags/${result.tag.slug}` },
  };
}

export default async function TagPage({ params }: { params: Promise<{ tag: string }> }) {
  const { tag: slug } = await params;
  const [result, tags] = await Promise.all([
    getPostsByTag(decodeURIComponent(slug)),
    getTags(),
  ]);
  if (!result) notFound();

  return (
    <div className="shell py-14 md:py-20">
      <p className="kicker">Tag</p>
      <h1 className="display mt-4 text-6xl md:text-7xl">{result.tag.name}</h1>
      <p className="mt-4 text-muted">
        {result.tag.count} {result.tag.count === 1 ? "note" : "notes"}
      </p>
      <div className="mt-8">
        <TagPills tags={tags} active={result.tag.slug} />
      </div>
      <div className="mt-10">
        <PostList posts={result.posts} />
      </div>
    </div>
  );
}
