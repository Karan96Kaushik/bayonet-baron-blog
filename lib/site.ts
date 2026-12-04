export const REVALIDATE_SECONDS = 60;

export const site = {
  name: "Oki",
  author: "Karan Kaushik",
  alternateName: "Oki",
  title: "Oki — Karan Kaushik",
  description:
    "Field notes from Karan Kaushik, a London software engineer building chatbots, RAG research tools, and agentic workflows.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://blog.bayonetbaron.world").replace(/\/$/, ""),
  location: "London",
  github: "https://github.com/Karan96Kaushik",
  locale: "en_GB",
} as const;

export function absoluteUrl(path: string): string {
  return new URL(path, site.url).toString();
}
