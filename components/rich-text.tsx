import { renderKatex } from "@/lib/katex";
import type { Inline } from "@/lib/types";

export function RichText({ rich }: { rich: Inline[] }) {
  return (
    <>
      {rich.map((part, index) => {
        const content = part.equation ? (
          <span dangerouslySetInnerHTML={{ __html: renderKatex(part.equation, false) }} />
        ) : (
          part.text
        );
        const styled = (
          <span
            data-notion-color={part.color}
            className={[
              part.bold ? "font-semibold" : "",
              part.italic ? "italic" : "",
              part.strike ? "line-through" : "",
              part.underline ? "underline decoration-accent/70 underline-offset-2" : "",
              part.code ? "inline-code" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {content}
          </span>
        );
        if (!part.href) return <span key={index}>{styled}</span>;
        const external = /^https?:/i.test(part.href);
        return (
          <a
            key={index}
            href={part.href}
            {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
          >
            {styled}
          </a>
        );
      })}
    </>
  );
}
