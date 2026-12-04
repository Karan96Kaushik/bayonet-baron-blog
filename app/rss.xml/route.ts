import { renderFeed } from "@/lib/feed";
import { getPosts } from "@/lib/posts";
import { REVALIDATE_SECONDS } from "@/lib/site";

export const revalidate = 60;

export async function GET() {
  const posts = await getPosts();
  return new Response(renderFeed(posts), {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": `public, max-age=0, s-maxage=${REVALIDATE_SECONDS}`,
    },
  });
}
