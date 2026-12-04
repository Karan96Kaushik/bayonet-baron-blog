import type { Block, Inline, Post } from "./types";

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function normalizeSlug(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function tagSlug(name: string): string {
  return normalizeSlug(name);
}

export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function isoDateTime(isoDate: string): string {
  if (isoDate.length === 10) return `${isoDate}T00:00:00.000Z`;
  const parsed = new Date(isoDate);
  return Number.isNaN(parsed.getTime()) ? isoDate : parsed.toISOString();
}

export function inlineText(rich: Inline[]): string {
  return rich.map((part) => part.text).join("");
}

export function plainText(blocks: Block[]): string {
  const parts: string[] = [];
  const walk = (list: Block[]) => {
    for (const block of list) {
      if ("rich" in block && block.rich) parts.push(inlineText(block.rich));
      if (block.type === "code") parts.push(block.code);
      if (block.type === "equation") parts.push(block.expression);
      if (block.type === "bookmark" || block.type === "embed") {
        if (block.caption) parts.push(block.caption);
      }
      if (block.type === "image" && block.caption) parts.push(block.caption);
      if ("children" in block && block.children) walk(block.children);
      if (block.type === "columns") block.columns.forEach(walk);
      if (block.type === "table") {
        for (const row of block.rows) {
          for (const cell of row) parts.push(inlineText(cell));
        }
      }
    }
  };
  walk(blocks);
  return parts.join(" ");
}

export function readingMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function headingAnchor(rich: Inline[], id: string): string {
  const base = normalizeSlug(inlineText(rich));
  const suffix = id.replace(/[^a-z0-9]/gi, "").slice(0, 6);
  return `${base || "section"}-${suffix}`;
}

export type TocEntry = {
  id: string;
  text: string;
  depth: 2 | 3;
};

export function tableOfContents(blocks: Block[]): TocEntry[] {
  const entries: TocEntry[] = [];
  const walk = (list: Block[]) => {
    for (const block of list) {
      if (block.type === "heading_2" || block.type === "heading_3") {
        const text = inlineText(block.rich).trim();
        if (text) {
          entries.push({
            id: headingAnchor(block.rich, block.id),
            text,
            depth: block.type === "heading_2" ? 2 : 3,
          });
        }
      }
      if ("children" in block && block.children) walk(block.children);
      if (block.type === "columns") block.columns.forEach(walk);
    }
  };
  walk(blocks);
  return entries;
}

export function dedupePosts(posts: Post[]): Post[] {
  const seen = new Set<string>();
  const unique: Post[] = [];
  for (const post of posts) {
    if (!post.slug || seen.has(post.slug)) continue;
    seen.add(post.slug);
    unique.push(post);
  }
  return unique;
}

export function sortPosts(posts: Post[]): Post[] {
  return [...posts].sort((a, b) => {
    if (a.date === b.date) return a.title.localeCompare(b.title);
    return a.date < b.date ? 1 : -1;
  });
}

export function safeHref(href: string | null | undefined): string | undefined {
  if (!href) return undefined;
  const trimmed = href.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  if (/^mailto:/i.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed);
    if (url.protocol === "https:" || url.protocol === "http:") return url.toString();
  } catch {
    return undefined;
  }
  return undefined;
}
