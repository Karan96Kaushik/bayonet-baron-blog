import type { Metadata } from "next";
import { PostList } from "@/components/post-list";
import { TagPills } from "@/components/tag-pills";
import { getPosts, getTags } from "@/lib/posts";
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Journal",
  description: "Essays and notes on chatbots, retrieval, agents, and evaluation.",
  alternates: { canonical: "/writing" },
};

export default async function WritingPage() {
  const [posts, tags] = await Promise.all([getPosts(), getTags()]);

  return (
    <div className="shell py-14 md:py-20">
      <p className="kicker">Index</p>
      <h1 className="display mt-4 text-6xl md:text-7xl">Journal</h1>
      <p className="mt-5 max-w-xl text-lg text-muted">
        Longer notes on retrieval, agents, and the interfaces in front of them.
      </p>
      <div className="mt-8">
        <TagPills tags={tags} />
      </div>
      <div className="mt-10">
        <PostList posts={posts} />
      </div>
    </div>
  );
}
