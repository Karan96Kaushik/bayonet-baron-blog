import {
  Client,
  collectPaginatedAPI,
  isFullBlock,
  isFullPage,
  isNotionClientError,
  type BlockObjectResponse,
  type PageObjectResponse,
  type RichTextItemResponse,
} from "@notionhq/client";
import type { Block, Cover, Inline, Post } from "./types";
import {
  inlineText,
  normalizeSlug,
  readingMinutes,
  safeHref,
  sortPosts,
  dedupePosts,
  plainText,
} from "./text";
import { isPublicHttpsUrl, normalizeNotionId } from "./url";

const CHILD_TYPES = new Set([
  "paragraph",
  "toggle",
  "bulleted_list_item",
  "numbered_list_item",
  "to_do",
  "quote",
  "callout",
  "heading_1",
  "heading_2",
  "heading_3",
  "heading_4",
]);

export function notionConfigured(): boolean {
  return Boolean(process.env.NOTION_TOKEN && process.env.NOTION_DATABASE_ID);
}

function client(): Client {
  const auth = process.env.NOTION_TOKEN;
  if (!auth) throw new Error("NOTION_TOKEN is not set.");
  return new Client({ auth });
}

function databaseId(): string {
  const raw = process.env.NOTION_DATABASE_ID;
  if (!raw) throw new Error("NOTION_DATABASE_ID is not set.");
  return normalizeNotionId(raw);
}

export function mapRich(items: RichTextItemResponse[] | undefined): Inline[] {
  if (!items?.length) return [];
  const inlines: Inline[] = [];
  for (const item of items) {
    const inline: Inline = { text: item.plain_text };
    if (item.annotations.bold) inline.bold = true;
    if (item.annotations.italic) inline.italic = true;
    if (item.annotations.strikethrough) inline.strike = true;
    if (item.annotations.underline) inline.underline = true;
    if (item.annotations.code) inline.code = true;
    if (item.annotations.color && item.annotations.color !== "default") {
      inline.color = item.annotations.color;
    }
    if (item.type === "equation") inline.equation = item.equation.expression;
    const href = safeHref(item.href);
    if (href) inline.href = href;
    if (!inline.text && !inline.equation) continue;
    inlines.push(inline);
  }
  return inlines;
}

function captionOf(items: RichTextItemResponse[] | undefined): string | undefined {
  const text = inlineText(mapRich(items)).trim();
  return text || undefined;
}

function mediaSource(blockId: string, media: { type: string; external?: { url: string }; file?: { url: string } }): string | null {
  if (media.type === "external" && media.external?.url) {
    return isPublicHttpsUrl(media.external.url) ? media.external.url : null;
  }
  if (media.type === "file") return `/api/media/block/${blockId}`;
  return null;
}

export function mapNotionBlock(block: BlockObjectResponse): Block | null {
  switch (block.type) {
    case "paragraph":
      return { id: block.id, type: "paragraph", rich: mapRich(block.paragraph.rich_text) };
    case "heading_1":
      return { id: block.id, type: "heading_1", rich: mapRich(block.heading_1.rich_text) };
    case "heading_2":
      return { id: block.id, type: "heading_2", rich: mapRich(block.heading_2.rich_text) };
    case "heading_3":
      return { id: block.id, type: "heading_3", rich: mapRich(block.heading_3.rich_text) };
    case "heading_4":
      return { id: block.id, type: "heading_4", rich: mapRich(block.heading_4.rich_text) };
    case "bulleted_list_item":
      return {
        id: block.id,
        type: "bulleted_list_item",
        rich: mapRich(block.bulleted_list_item.rich_text),
      };
    case "numbered_list_item":
      return {
        id: block.id,
        type: "numbered_list_item",
        rich: mapRich(block.numbered_list_item.rich_text),
      };
    case "to_do":
      return {
        id: block.id,
        type: "to_do",
        checked: block.to_do.checked,
        rich: mapRich(block.to_do.rich_text),
      };
    case "toggle":
      return { id: block.id, type: "toggle", rich: mapRich(block.toggle.rich_text), children: [] };
    case "quote":
      return { id: block.id, type: "quote", rich: mapRich(block.quote.rich_text) };
    case "callout": {
      const icon = block.callout.icon;
      return {
        id: block.id,
        type: "callout",
        rich: mapRich(block.callout.rich_text),
        icon: icon?.type === "emoji" ? icon.emoji : undefined,
        color: block.callout.color,
      };
    }
    case "code":
      return {
        id: block.id,
        type: "code",
        language: block.code.language || "text",
        code: block.code.rich_text.map((item) => item.plain_text).join(""),
        caption: captionOf(block.code.caption),
      };
    case "image": {
      const src = mediaSource(block.id, block.image);
      if (!src) return null;
      const caption = captionOf(block.image.caption);
      return {
        id: block.id,
        type: "image",
        src,
        alt: caption || "Image",
        caption,
      };
    }
    case "video": {
      const src = mediaSource(block.id, block.video);
      if (!src) return null;
      if (block.video.type === "external" && /youtu\.be|youtube\.com|vimeo\.com/.test(src)) {
        return { id: block.id, type: "embed", url: src, caption: captionOf(block.video.caption) };
      }
      return { id: block.id, type: "video", src, caption: captionOf(block.video.caption) };
    }
    case "divider":
      return { id: block.id, type: "divider" };
    case "bookmark": {
      const url = safeHref(block.bookmark.url);
      if (!url) return null;
      return { id: block.id, type: "bookmark", url, caption: captionOf(block.bookmark.caption) };
    }
    case "embed":
    case "link_preview": {
      const raw = block.type === "embed" ? block.embed.url : block.link_preview.url;
      const url = safeHref(raw);
      if (!url) return null;
      const caption = block.type === "embed" ? captionOf(block.embed.caption) : undefined;
      return { id: block.id, type: "embed", url, caption };
    }
    case "equation":
      return { id: block.id, type: "equation", expression: block.equation.expression };
    case "file":
    case "pdf": {
      const media = block.type === "file" ? block.file : block.pdf;
      const src = mediaSource(block.id, media);
      if (!src) return null;
      const caption = captionOf(media.caption) || (block.type === "file" ? block.file.name : "PDF");
      return { id: block.id, type: "bookmark", url: src, caption };
    }
    default:
      return null;
  }
}

function withChildren(block: Block, children: Block[]): Block {
  if (
    block.type === "paragraph" ||
    block.type === "bulleted_list_item" ||
    block.type === "numbered_list_item" ||
    block.type === "to_do" ||
    block.type === "quote" ||
    block.type === "callout" ||
    block.type === "toggle"
  ) {
    return { ...block, children };
  }
  return block;
}

async function loadChildren(notion: Client, blockId: string, depth: number): Promise<Block[]> {
  if (depth > 6) return [];
  const raw = await collectPaginatedAPI(notion.blocks.children.list, { block_id: blockId });
  const blocks: Block[] = [];
  for (const child of raw) {
    blocks.push(...(await convertBlock(notion, child, depth)));
  }
  return blocks;
}

async function convertBlock(notion: Client, input: unknown, depth: number): Promise<Block[]> {
  if (!isFullBlock(input as BlockObjectResponse) || depth > 6) return [];
  const block = input as BlockObjectResponse;
  if (block.in_trash) return [];

  if (block.type === "synced_block") {
    return loadChildren(notion, block.id, depth + 1);
  }

  if (block.type === "column_list") {
    const columnsRaw = await collectPaginatedAPI(notion.blocks.children.list, { block_id: block.id });
    const columns: Block[][] = [];
    for (const column of columnsRaw) {
      if (!isFullBlock(column) || column.type !== "column") continue;
      columns.push(await loadChildren(notion, column.id, depth + 1));
    }
    return [{ id: block.id, type: "columns", columns }];
  }

  if (block.type === "table") {
    const rowsRaw = await collectPaginatedAPI(notion.blocks.children.list, { block_id: block.id });
    const rows = rowsRaw.flatMap((row) => {
      if (!isFullBlock(row) || row.type !== "table_row") return [];
      return [row.table_row.cells.map((cell) => mapRich(cell))];
    });
    return [
      {
        id: block.id,
        type: "table",
        hasColumnHeader: block.table.has_column_header,
        hasRowHeader: block.table.has_row_header,
        rows,
      },
    ];
  }

  const mapped = mapNotionBlock(block);
  if (!mapped) return [];
  if (
    mapped.type === "paragraph" &&
    mapped.rich.length === 0 &&
    !block.has_children
  ) {
    return [];
  }
  if (block.has_children && CHILD_TYPES.has(block.type)) {
    const children = await loadChildren(notion, block.id, depth + 1);
    return [withChildren(mapped, children)];
  }
  return [mapped];
}

function propertyText(property: PageObjectResponse["properties"][string] | undefined): string {
  if (!property) return "";
  if (property.type === "title") return property.title.map((item) => item.plain_text).join("");
  if (property.type === "rich_text") return property.rich_text.map((item) => item.plain_text).join("");
  return "";
}

export function coverFromPage(page: PageObjectResponse, alt: string): Cover {
  const property = page.properties.Cover;
  if (property?.type === "files" && property.files[0]) {
    const file = property.files[0];
    if (file.type === "external" && isPublicHttpsUrl(file.external.url)) {
      return { kind: "external", src: file.external.url, alt };
    }
    if (file.type === "file") return { kind: "notion", alt };
  }
  if (property?.type === "url" && property.url && isPublicHttpsUrl(property.url)) {
    return { kind: "external", src: property.url, alt };
  }
  if (page.cover?.type === "external" && isPublicHttpsUrl(page.cover.external.url)) {
    return { kind: "external", src: page.cover.external.url, alt };
  }
  if (page.cover?.type === "file") return { kind: "notion", alt };
  return { kind: "diagram" };
}

export function pageToPost(page: PageObjectResponse, blocks: Block[]): Post | null {
  const published = page.properties.Published;
  if (published?.type === "checkbox" && !published.checkbox) return null;

  const title = propertyText(page.properties.Title).trim() || "Untitled";
  const slug = normalizeSlug(propertyText(page.properties.Slug) || title);
  if (!slug) return null;

  const dateProperty = page.properties.Date;
  const date =
    dateProperty?.type === "date" && dateProperty.date?.start
      ? dateProperty.date.start.slice(0, 10)
      : page.last_edited_time.slice(0, 10);

  const tagsProperty = page.properties.Tags;
  const tags =
    tagsProperty?.type === "multi_select" ? tagsProperty.multi_select.map((tag) => tag.name) : [];

  const summary = propertyText(page.properties.Summary).trim();
  const text = `${title} ${summary} ${plainText(blocks)}`;

  return {
    id: page.id,
    title,
    slug,
    date,
    tags,
    summary,
    cover: coverFromPage(page, `Cover image for ${title}`),
    blocks,
    readingMinutes: readingMinutes(text),
  };
}

async function mapPool<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let index = 0;
  async function worker() {
    while (index < items.length) {
      const current = index;
      index += 1;
      results[current] = await fn(items[current]);
    }
  }
  const workers = Math.max(1, Math.min(limit, items.length));
  await Promise.all(Array.from({ length: workers }, () => worker()));
  return results;
}

export async function fetchNotionPosts(): Promise<Post[]> {
  const notion = client();
  try {
    const database = await notion.databases.retrieve({ database_id: databaseId() });
    if (!("data_sources" in database) || database.data_sources.length === 0) {
      throw new Error(
        "That Notion id is not a database with a data source. Paste the database ID, and share the database with the integration.",
      );
    }
    const dataSourceId = database.data_sources[0].id;
    const rows = await collectPaginatedAPI(notion.dataSources.query, {
      data_source_id: dataSourceId,
      result_type: "page",
      filter: { property: "Published", checkbox: { equals: true } },
      sorts: [{ property: "Date", direction: "descending" }],
      page_size: 100,
    });
    const pages = rows.filter(isFullPage);
    const posts = await mapPool(pages, 3, async (page) => {
      const blocks = await loadChildren(notion, page.id, 0);
      return pageToPost(page, blocks);
    });
    return sortPosts(dedupePosts(posts.filter((post): post is Post => post !== null)));
  } catch (error) {
    if (isNotionClientError(error)) {
      throw new Error(
        `Notion request failed (${error.code}). Check NOTION_TOKEN, NOTION_DATABASE_ID, the database schema, and that the database is shared with the integration. ${error.message}`,
      );
    }
    throw error;
  }
}

export async function resolveBlockMediaUrl(blockId: string): Promise<string | null> {
  const notion = client();
  const block = await notion.blocks.retrieve({ block_id: blockId });
  if (!isFullBlock(block)) return null;
  const media =
    block.type === "image"
      ? block.image
      : block.type === "video"
        ? block.video
        : block.type === "file"
          ? block.file
          : block.type === "pdf"
            ? block.pdf
            : null;
  if (!media) return null;
  if (media.type === "external") return media.external.url;
  if (media.type === "file") return media.file.url;
  return null;
}

export async function resolveCoverMediaUrl(pageId: string): Promise<string | null> {
  const notion = client();
  const page = await notion.pages.retrieve({ page_id: pageId });
  if (!isFullPage(page)) return null;
  const property = page.properties.Cover;
  if (property?.type === "files" && property.files[0]) {
    const file = property.files[0];
    if (file.type === "external") return file.external.url;
    if (file.type === "file") return file.file.url;
  }
  if (property?.type === "url" && property.url) return property.url;
  if (page.cover?.type === "external") return page.cover.external.url;
  if (page.cover?.type === "file") return page.cover.file.url;
  return null;
}
