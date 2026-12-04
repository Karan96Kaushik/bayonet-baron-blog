import type { MetadataRoute } from "next";
import { getPosts, getTags } from "@/lib/posts";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, tags] = await Promise.all([getPosts(), getTags()]);
  const lastPost = posts[0]?.date;

  return [
    { url: absoluteUrl("/"), lastModified: lastPost, changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/writing"), lastModified: lastPost, changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/about"), changeFrequency: "yearly", priority: 0.6 },
    { url: absoluteUrl("/tags"), changeFrequency: "weekly", priority: 0.5 },
    ...tags.map((tag) => ({
      url: absoluteUrl(`/tags/${tag.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.4,
    })),
    ...posts.map((post) => ({
      url: absoluteUrl(`/writing/${post.slug}`),
      lastModified: post.date,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
