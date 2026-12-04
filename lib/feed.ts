import { absoluteUrl, site } from "./site";
import type { Block, Inline, Post } from "./types";
import { escapeHtml, isoDateTime } from "./text";

function cdata(value: string): string {
  return `<![CDATA[${value.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;
}

function inlineHtml(rich: Inline[]): string {
  return rich
    .map((part) => {
      let value = part.equation ? escapeHtml(part.equation) : escapeHtml(part.text);
      if (part.code) value = `<code>${value}</code>`;
      if (part.bold) value = `<strong>${value}</strong>`;
      if (part.italic) value = `<em>${value}</em>`;
      if (part.href) value = `<a href="${escapeHtml(part.href)}">${value}</a>`;
      return value;
    })
    .join("");
}

function blockHtml(block: Block): string {
  switch (block.type) {
    case "paragraph":
      return `<p>${inlineHtml(block.rich)}</p>${(block.children ?? []).map(blockHtml).join("")}`;
    case "heading_1":
    case "heading_2":
    case "heading_3":
    case "heading_4": {
      const level = block.type.slice(-1);
      return `<h${level}>${inlineHtml(block.rich)}</h${level}>`;
    }
    case "bulleted_list_item":
      return `<li>${inlineHtml(block.rich)}${(block.children ?? []).map(blockHtml).join("")}</li>`;
    case "numbered_list_item":
      return `<li>${inlineHtml(block.rich)}${(block.children ?? []).map(blockHtml).join("")}</li>`;
    case "to_do":
      return `<li>${block.checked ? "Done: " : "Not done: "}${inlineHtml(block.rich)}</li>`;
    case "quote":
      return `<blockquote>${inlineHtml(block.rich)}</blockquote>`;
    case "callout":
      return `<aside>${inlineHtml(block.rich)}</aside>`;
    case "toggle":
      return `<details><summary>${inlineHtml(block.rich)}</summary>${block.children.map(blockHtml).join("")}</details>`;
    case "code":
      return `<pre><code>${escapeHtml(block.code)}</code></pre>`;
    case "equation":
      return `<p><code>${escapeHtml(block.expression)}</code></p>`;
    case "image":
      return `<figure><img src="${escapeHtml(absoluteUrl(block.src))}" alt="${escapeHtml(block.alt)}" />${block.caption ? `<figcaption>${escapeHtml(block.caption)}</figcaption>` : ""}</figure>`;
    case "bookmark":
    case "embed":
      return `<p><a href="${escapeHtml(block.url)}">${escapeHtml(block.caption || block.url)}</a></p>`;
    case "divider":
      return "<hr />";
    case "video":
      return `<p><a href="${escapeHtml(absoluteUrl(block.src))}">Video</a></p>`;
    case "table":
      return `<table>${block.rows
        .map(
          (row, index) =>
            `<tr>${row
              .map((cell) => {
                const tag = block.hasColumnHeader && index === 0 ? "th" : "td";
                return `<${tag}>${inlineHtml(cell)}</${tag}>`;
              })
              .join("")}</tr>`,
        )
        .join("")}</table>`;
    case "columns":
      return block.columns.map((column) => column.map(blockHtml).join("")).join("");
    default:
      return "";
  }
}

function groupedHtml(blocks: Block[]): string {
  const html: string[] = [];
  let index = 0;
  while (index < blocks.length) {
    const block = blocks[index];
    if (block.type === "bulleted_list_item" || block.type === "numbered_list_item" || block.type === "to_do") {
      const type = block.type;
      const items: string[] = [];
      while (index < blocks.length && blocks[index].type === type) {
        items.push(blockHtml(blocks[index]));
        index += 1;
      }
      const tag = type === "numbered_list_item" ? "ol" : "ul";
      html.push(`<${tag}>${items.join("")}</${tag}>`);
      continue;
    }
    html.push(blockHtml(block));
    index += 1;
  }
  return html.join("");
}

export function renderFeed(posts: Post[]): string {
  const items = posts
    .map((post) => {
      const link = absoluteUrl(`/writing/${post.slug}`);
      return `<item>
        <title>${escapeHtml(post.title)}</title>
        <link>${link}</link>
        <guid isPermaLink="true">${link}</guid>
        <pubDate>${new Date(isoDateTime(post.date)).toUTCString()}</pubDate>
        <description>${escapeHtml(post.summary)}</description>
        <content:encoded>${cdata(groupedHtml(post.blocks))}</content:encoded>
        ${post.tags.map((tag) => `<category>${escapeHtml(tag)}</category>`).join("")}
      </item>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeHtml(site.title)}</title>
    <link>${site.url}</link>
    <description>${escapeHtml(site.description)}</description>
    <language>en-gb</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${absoluteUrl("/rss.xml")}" rel="self" type="application/rss+xml" />
    ${items}
  </channel>
</rss>`;
}
