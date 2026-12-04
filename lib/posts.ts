import { cache } from "react";
import { unstable_cache } from "next/cache";
import { REVALIDATE_SECONDS } from "./site";
import { fetchNotionPosts, notionConfigured } from "./notion";
import { samplePosts } from "./samples";
import type { Post, TagSummary } from "./types";
import { tagSlug } from "./text";

let announcedFallback = false;

async function loadPosts(): Promise<Post[]> {
  if (!notionConfigured()) {
    if (!announcedFallback) {
      announcedFallback = true;
      console.info(
        "[oki] NOTION_TOKEN or NOTION_DATABASE_ID is unset. Serving the local sample posts.",
      );
    }
    return samplePosts;
  }
  return fetchNotionPosts();
}

const loadCachedPosts = unstable_cache(loadPosts, ["oki-posts-v1"], {
  revalidate: REVALIDATE_SECONDS,
});

export const getPosts = cache(loadCachedPosts);

export async function getPost(slug: string): Promise<Post | null> {
  const posts = await getPosts();
  return posts.find((post) => post.slug === slug) ?? null;
}

export async function getTags(): Promise<TagSummary[]> {
  const posts = await getPosts();
  const tags = new Map<string, TagSummary>();
  for (const post of posts) {
    for (const name of post.tags) {
      const slug = tagSlug(name);
      if (!slug) continue;
      const existing = tags.get(slug);
      if (existing) existing.count += 1;
      else tags.set(slug, { name, slug, count: 1 });
    }
  }
  return [...tags.values()].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name),
  );
}

export async function getPostsByTag(slug: string): Promise<{ tag: TagSummary; posts: Post[] } | null> {
  const [posts, tags] = await Promise.all([getPosts(), getTags()]);
  const tag = tags.find((item) => item.slug === slug);
  if (!tag) return null;
  return {
    tag,
    posts: posts.filter((post) => post.tags.some((name) => tagSlug(name) === slug)),
  };
}

export function neighbors(posts: Post[], slug: string): { newer: Post | null; older: Post | null } {
  const index = posts.findIndex((post) => post.slug === slug);
  if (index === -1) return { newer: null, older: null };
  return {
    newer: posts[index - 1] ?? null,
    older: posts[index + 1] ?? null,
  };
}
