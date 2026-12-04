/* Notion file URLs expire, and cover dimensions are unknown, so these are plain images. */
/* eslint-disable @next/next/no-img-element */
import { Diagram } from "./diagram";
import type { Cover as CoverImage, Post } from "@/lib/types";

export function Cover({
  post,
  priority = false,
  className = "",
}: {
  post: Pick<Post, "id" | "title" | "slug" | "cover">;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={`overflow-hidden bg-paper-2 ${className}`}>
      <CoverMedia cover={post.cover} pageId={post.id} seed={post.slug} title={post.title} priority={priority} />
    </div>
  );
}

function CoverMedia({
  cover,
  pageId,
  seed,
  title,
  priority,
}: {
  cover: CoverImage;
  pageId: string;
  seed: string;
  title: string;
  priority: boolean;
}) {
  if (cover.kind === "diagram") {
    return (
      <Diagram
        seed={seed}
        className="h-full w-full motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.03]"
      />
    );
  }

  const src = cover.kind === "external" ? cover.src : `/api/media/cover/${pageId}`;
  const alt = cover.alt || `Cover image for ${title}`;
  return (
    <img
      src={src}
      alt={alt}
      className="h-full w-full object-cover"
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
    />
  );
}
