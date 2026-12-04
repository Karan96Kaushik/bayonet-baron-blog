import { unstable_cache } from "next/cache";
import { resolveBlockMediaUrl, resolveCoverMediaUrl } from "./notion";
import { fetchPublic, isNotionId, isPublicHttpsUrl } from "./url";

const MAX_BYTES = 12 * 1024 * 1024;

const cachedBlockUrl = unstable_cache(
  async (blockId: string) => resolveBlockMediaUrl(blockId),
  ["notion-block-media"],
  { revalidate: 1800 },
);

const cachedCoverUrl = unstable_cache(
  async (pageId: string) => resolveCoverMediaUrl(pageId),
  ["notion-cover-media"],
  { revalidate: 1800 },
);

function mediaResponse(bytes: ArrayBuffer, contentType: string): Response {
  return new Response(bytes, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

async function proxy(url: string | null): Promise<Response> {
  if (!url || !isPublicHttpsUrl(url)) return new Response("Not found", { status: 404 });
  let upstream: Response;
  try {
    upstream = await fetchPublic(url);
  } catch {
    return new Response("Not found", { status: 404 });
  }
  if (!upstream.ok) return new Response("Not found", { status: 404 });
  const contentType = upstream.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() || "";
  const allowed =
    contentType.startsWith("image/") ||
    contentType.startsWith("video/") ||
    contentType === "application/pdf";
  if (!allowed) return new Response("Unsupported media", { status: 415 });
  const bytes = await upstream.arrayBuffer();
  if (bytes.byteLength > MAX_BYTES) return new Response("Too large", { status: 413 });
  return mediaResponse(bytes, contentType);
}

export async function proxyBlockMedia(blockId: string): Promise<Response> {
  if (!isNotionId(blockId) || !process.env.NOTION_TOKEN) {
    return new Response("Not found", { status: 404 });
  }
  try {
    return await proxy(await cachedBlockUrl(blockId));
  } catch {
    return new Response("Not found", { status: 404 });
  }
}

export async function proxyCoverMedia(pageId: string): Promise<Response> {
  if (!isNotionId(pageId) || !process.env.NOTION_TOKEN) {
    return new Response("Not found", { status: 404 });
  }
  try {
    return await proxy(await cachedCoverUrl(pageId));
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
