import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { coverFromPage, mapNotionBlock, mapRich, pageToPost } from "./notion";
import { dedupePosts, normalizeSlug, readingMinutes } from "./text";
import { isPublicHttpsUrl, normalizeNotionId } from "./url";
import type { BlockObjectResponse, PageObjectResponse, RichTextItemResponse } from "@notionhq/client";

function rich(text: string, annotations?: Partial<RichTextItemResponse["annotations"]>): RichTextItemResponse {
  return {
    type: "text",
    plain_text: text,
    href: null,
    annotations: {
      bold: false,
      italic: false,
      strikethrough: false,
      underline: false,
      code: false,
      color: "default",
      ...annotations,
    },
    text: { content: text, link: null },
  } as RichTextItemResponse;
}

describe("text helpers", () => {
  it("normalizes slugs", () => {
    assert.equal(normalizeSlug("  Retrieval is a Product! "), "retrieval-is-a-product");
  });

  it("counts a minimum of one minute", () => {
    assert.equal(readingMinutes("short"), 1);
    assert.equal(readingMinutes(Array.from({ length: 440 }, () => "word").join(" ")), 2);
  });

  it("drops duplicate slugs", () => {
    const post = {
      id: "1",
      title: "A",
      slug: "a",
      date: "2026-01-01",
      tags: [],
      summary: "",
      cover: { kind: "diagram" as const },
      blocks: [],
      readingMinutes: 1,
    };
    assert.equal(dedupePosts([post, { ...post, id: "2" }]).length, 1);
  });
});

describe("public urls", () => {
  it("allows public https and blocks private hosts", () => {
    assert.equal(isPublicHttpsUrl("https://prod-files-secure.s3.us-west-2.amazonaws.com/a.png"), true);
    assert.equal(isPublicHttpsUrl("http://example.com/a.png"), false);
    assert.equal(isPublicHttpsUrl("https://127.0.0.1/a"), false);
    assert.equal(isPublicHttpsUrl("https://10.1.1.1/a"), false);
    assert.equal(isPublicHttpsUrl("https://192.168.0.8/a"), false);
    assert.equal(isPublicHttpsUrl("https://169.254.169.254/latest"), false);
    assert.equal(isPublicHttpsUrl("https://localhost/secret"), false);
    assert.equal(isPublicHttpsUrl("not a url"), false);
  });

  it("pulls a database id out of a Notion URL", () => {
    assert.equal(
      normalizeNotionId("https://www.notion.so/workspace/b0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0?v=1"),
      "b0c0c0c0c0c0c0c0c0c0c0c0c0c0c0c0",
    );
  });
});

describe("notion mapping", () => {
  it("keeps annotations and drops unsafe links", () => {
    const items = mapRich([
      rich("Hello", { bold: true }),
      { ...rich("there"), href: "javascript:alert(1)" } as RichTextItemResponse,
    ]);
    assert.equal(items[0]?.bold, true);
    assert.equal(items[1]?.href, undefined);
  });

  it("proxies Notion-hosted images and keeps external ones", () => {
    const fileImage = mapNotionBlock({
      id: "11111111-1111-1111-1111-111111111111",
      type: "image",
      image: {
        type: "file",
        file: { url: "https://example.com/expired", expiry_time: "2020-01-01T00:00:00.000Z" },
        caption: [rich("A figure")],
      },
    } as unknown as BlockObjectResponse);
    assert.equal(fileImage?.type, "image");
    if (fileImage?.type === "image") {
      assert.equal(fileImage.src, "/api/media/block/11111111-1111-1111-1111-111111111111");
      assert.equal(fileImage.alt, "A figure");
    }

    const external = mapNotionBlock({
      id: "22222222-2222-2222-2222-222222222222",
      type: "image",
      image: {
        type: "external",
        external: { url: "https://images.example.com/cover.png" },
        caption: [],
      },
    } as unknown as BlockObjectResponse);
    if (external?.type === "image") {
      assert.equal(external.src, "https://images.example.com/cover.png");
    }
  });

  it("maps a published page and ignores drafts", () => {
    const page = {
      id: "33333333-3333-3333-3333-333333333333",
      last_edited_time: "2026-11-18T00:00:00.000Z",
      cover: null,
      properties: {
        Title: { type: "title", title: [rich("Retrieval is a product decision")] },
        Slug: { type: "rich_text", rich_text: [rich("Retrieval is a product decision")] },
        Published: { type: "checkbox", checkbox: true },
        Date: { type: "date", date: { start: "2026-11-18" } },
        Tags: { type: "multi_select", multi_select: [{ name: "RAG" }] },
        Summary: { type: "rich_text", rich_text: [rich("A short dek.")] },
        Cover: {
          type: "files",
          files: [{ type: "file", name: "cover.png", file: { url: "https://s3.example.com/x", expiry_time: "2020-01-01T00:00:00.000Z" } }],
        },
      },
    } as unknown as PageObjectResponse;

    const post = pageToPost(page, []);
    assert.ok(post);
    assert.equal(post?.slug, "retrieval-is-a-product-decision");
    assert.equal(post?.date, "2026-11-18");
    assert.deepEqual(post?.tags, ["RAG"]);
    assert.equal(post?.cover.kind, "notion");

    const externalCover = coverFromPage(
      {
        ...page,
        properties: {
          ...page.properties,
          Cover: { type: "url", url: "https://images.example.com/a.png" },
        },
      } as unknown as PageObjectResponse,
      "alt",
    );
    assert.deepEqual(externalCover, { kind: "external", src: "https://images.example.com/a.png", alt: "alt" });

    const draft = pageToPost(
      {
        ...page,
        properties: { ...page.properties, Published: { type: "checkbox", checkbox: false } },
      } as unknown as PageObjectResponse,
      [],
    );
    assert.equal(draft, null);
  });
});
