import { CopyButton } from "./copy-button";
import { RichText } from "./rich-text";
import { highlight } from "@/lib/highlight";
import { renderKatex } from "@/lib/katex";
import { headingAnchor } from "@/lib/text";
import type { Block } from "@/lib/types";

type Group =
  | { kind: "list"; list: "ul" | "ol"; items: Block[] }
  | { kind: "block"; block: Block };

function groupBlocks(blocks: Block[]): Group[] {
  const groups: Group[] = [];
  let index = 0;
  while (index < blocks.length) {
    const block = blocks[index];
    if (
      block.type === "bulleted_list_item" ||
      block.type === "numbered_list_item" ||
      block.type === "to_do"
    ) {
      const type = block.type;
      const items: Block[] = [];
      while (index < blocks.length && blocks[index].type === type) {
        items.push(blocks[index]);
        index += 1;
      }
      groups.push({
        kind: "list",
        list: type === "numbered_list_item" ? "ol" : "ul",
        items,
      });
      continue;
    }
    groups.push({ kind: "block", block });
    index += 1;
  }
  return groups;
}

function hostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "File";
  }
}

function embedSrc(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return null;
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` : null;
    }
    if (host === "youtube.com") {
      const id = parsed.pathname.startsWith("/watch")
        ? parsed.searchParams.get("v")
        : parsed.pathname.split("/").filter(Boolean).pop();
      return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` : null;
    }
    if (host === "youtube-nocookie.com") return parsed.toString();
    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const id = parsed.pathname.split("/").filter(Boolean).pop();
      return id ? `https://player.vimeo.com/video/${encodeURIComponent(id)}` : null;
    }
    if (host === "codepen.io" || host === "open.spotify.com") return parsed.toString();
    return null;
  } catch {
    return null;
  }
}

async function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "paragraph":
      return (
        <div>
          {block.rich.length ? (
            <p>
              <RichText rich={block.rich} />
            </p>
          ) : null}
          {block.children?.length ? <Blocks blocks={block.children} /> : null}
        </div>
      );
    case "heading_1":
    case "heading_2":
    case "heading_3":
    case "heading_4": {
      const id = headingAnchor(block.rich, block.id);
      const content = <RichText rich={block.rich} />;
      if (block.type === "heading_3") return <h3 id={id}>{content}</h3>;
      if (block.type === "heading_4") return <h4 id={id}>{content}</h4>;
      return <h2 id={id}>{content}</h2>;
    }
    case "quote":
      return (
        <blockquote>
          <RichText rich={block.rich} />
        </blockquote>
      );
    case "callout":
      return (
        <aside
          className="callout my-6 flex gap-3 rounded-2xl border border-accent bg-accent-soft px-4 py-4"
          data-notion-color={block.color}
        >
          {block.icon ? <span aria-hidden className="text-accent">{block.icon}</span> : null}
          <div>
            <RichText rich={block.rich} />
            {block.children?.length ? <div className="mt-3"><Blocks blocks={block.children} /></div> : null}
          </div>
        </aside>
      );
    case "toggle":
      return (
        <details className="toggle my-4 rounded-2xl border border-line px-4 py-3">
          <summary className="cursor-pointer font-medium">
            <RichText rich={block.rich} />
          </summary>
          {block.children.length ? (
            <div className="pt-3">
              <Blocks blocks={block.children} />
            </div>
          ) : null}
        </details>
      );
    case "code": {
      const html = await highlight(block.code, block.language);
      return (
        <figure>
          <div className="code-frame">
            <header>
              <span>{block.language || "text"}</span>
              <CopyButton code={block.code} />
            </header>
            <div dangerouslySetInnerHTML={{ __html: html }} />
          </div>
          {block.caption ? <figcaption>{block.caption}</figcaption> : null}
        </figure>
      );
    }
    case "image":
      return (
        <figure>
          {/* Notion-hosted files are proxied because their signed URLs expire. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={block.src} alt={block.alt} loading="lazy" decoding="async" className="w-full rounded-2xl border border-line" />
          {block.caption ? <figcaption>{block.caption}</figcaption> : null}
        </figure>
      );
    case "video":
      return (
        <figure>
          <video controls preload="metadata" className="w-full rounded-2xl border border-line" src={block.src}>
            <a href={block.src}>Play the video</a>
          </video>
          {block.caption ? <figcaption>{block.caption}</figcaption> : null}
        </figure>
      );
    case "divider":
      return <hr />;
    case "equation":
      return (
        <figure className="overflow-x-auto py-2 text-center">
          <div dangerouslySetInnerHTML={{ __html: renderKatex(block.expression, true) }} />
        </figure>
      );
    case "bookmark":
    case "embed": {
      const frame = block.type === "embed" ? embedSrc(block.url) : null;
      if (frame) {
        return (
          <figure>
            <iframe
              src={frame}
              title={block.caption || "Embedded content"}
              className="aspect-video w-full rounded-2xl border border-line"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
            {block.caption ? <figcaption>{block.caption}</figcaption> : null}
          </figure>
        );
      }
      const external = block.url.startsWith("http");
      return (
        <a
          className="bookmark flex items-center justify-between gap-4 rounded-2xl border border-line px-5 py-4"
          href={block.url}
          {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
        >
          <span>
            <span className="block font-serif text-xl tracking-tight">{block.caption || hostname(block.url)}</span>
            <span className="kicker mt-2 block">{external ? hostname(block.url) : "Open"}</span>
          </span>
          <span aria-hidden className="text-accent">↗</span>
        </a>
      );
    }
    case "table":
      return (
        <div className="my-8 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full border-collapse text-left text-[0.98rem]">
            {block.hasColumnHeader && block.rows[0] ? (
              <thead>
                <tr>
                  {block.rows[0].map((cell, index) => (
                    <th key={index} scope="col" className="border-b border-line px-4 py-3 font-medium">
                      <RichText rich={cell} />
                    </th>
                  ))}
                </tr>
              </thead>
            ) : null}
            <tbody>
              {block.rows.slice(block.hasColumnHeader ? 1 : 0).map((row, rowIndex) => (
                <tr key={rowIndex} className="border-b border-line last:border-0">
                  {row.map((cell, cellIndex) => {
                    const header = block.hasRowHeader && cellIndex === 0;
                    const Tag = header ? "th" : "td";
                    return (
                      <Tag key={cellIndex} scope={header ? "row" : undefined} className="px-4 py-3 align-top">
                        <RichText rich={cell} />
                      </Tag>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "columns":
      return (
        <div
          className={`my-8 grid gap-8 ${
            block.columns.length >= 3 ? "md:grid-cols-3" : block.columns.length === 2 ? "md:grid-cols-2" : ""
          }`}
        >
          {block.columns.map((column, index) => (
            <div key={index}>
              <Blocks blocks={column} />
            </div>
          ))}
        </div>
      );
    default:
      return null;
  }
}

async function ListItem({ block }: { block: Block }) {
  if (block.type === "to_do") {
    return (
      <li className="list-none">
        <span className="flex gap-3">
          <span
            aria-hidden
            className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border border-line"
          >
            {block.checked ? <span className="h-2.5 w-2.5 rounded-sm bg-accent" /> : null}
          </span>
          <span>
            <span className="sr-only">{block.checked ? "Done: " : "Not done: "}</span>
            <RichText rich={block.rich} />
            {block.children?.length ? <div className="mt-2"><Blocks blocks={block.children} /></div> : null}
          </span>
        </span>
      </li>
    );
  }
  if (block.type !== "bulleted_list_item" && block.type !== "numbered_list_item") return null;
  return (
    <li>
      <RichText rich={block.rich} />
      {block.children?.length ? (
        <div className="mt-2">
          <Blocks blocks={block.children} />
        </div>
      ) : null}
    </li>
  );
}

export async function Blocks({ blocks }: { blocks: Block[] }) {
  const groups = groupBlocks(blocks);
  const nodes = await Promise.all(
    groups.map(async (group, index) => {
      if (group.kind === "list") {
        const ListTag = group.list;
        return (
          <ListTag key={index} className={group.items[0]?.type === "to_do" ? "list-none pl-0" : undefined}>
            {await Promise.all(group.items.map(async (item) => <ListItem key={item.id} block={item} />))}
          </ListTag>
        );
      }
      return <BlockView key={group.block.id} block={group.block} />;
    }),
  );
  return <>{nodes}</>;
}

export async function Renderer({ blocks }: { blocks: Block[] }) {
  return (
    <div className="prose">
      <Blocks blocks={blocks} />
    </div>
  );
}
