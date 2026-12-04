import { getPost } from "@/lib/posts";
import { renderOg, ogSize } from "@/lib/og";
import { formatDate } from "@/lib/text";

export const runtime = "nodejs";
export const alt = "Essay by Karan Kaushik";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) {
    return renderOg({
      title: "This note isn’t here.",
      kicker: "OKI",
      footer: "Karan Kaushik",
    });
  }
  return renderOg({
    title: post.title,
    kicker: post.tags.join("   ·   ") || "JOURNAL",
    footer: `${formatDate(post.date)}   ·   ${post.readingMinutes} min`,
  });
}
