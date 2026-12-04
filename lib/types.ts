export type Inline = {
  text: string;
  href?: string;
  bold?: boolean;
  italic?: boolean;
  strike?: boolean;
  underline?: boolean;
  code?: boolean;
  color?: string;
  equation?: string;
};

export type Block =
  | { id: string; type: "paragraph"; rich: Inline[]; children?: Block[] }
  | { id: string; type: "heading_1" | "heading_2" | "heading_3" | "heading_4"; rich: Inline[] }
  | { id: string; type: "bulleted_list_item" | "numbered_list_item"; rich: Inline[]; children?: Block[] }
  | { id: string; type: "to_do"; rich: Inline[]; checked: boolean; children?: Block[] }
  | { id: string; type: "toggle"; rich: Inline[]; children: Block[] }
  | { id: string; type: "quote"; rich: Inline[]; children?: Block[] }
  | { id: string; type: "callout"; rich: Inline[]; icon?: string; color?: string; children?: Block[] }
  | { id: string; type: "code"; language: string; code: string; caption?: string }
  | { id: string; type: "image"; src: string; alt: string; caption?: string }
  | { id: string; type: "video"; src: string; caption?: string }
  | { id: string; type: "divider" }
  | { id: string; type: "bookmark"; url: string; caption?: string }
  | { id: string; type: "embed"; url: string; caption?: string }
  | { id: string; type: "equation"; expression: string }
  | {
      id: string;
      type: "table";
      hasColumnHeader: boolean;
      hasRowHeader: boolean;
      rows: Inline[][][];
    }
  | { id: string; type: "columns"; columns: Block[][] };

export type Cover =
  | { kind: "diagram" }
  | { kind: "external"; src: string; alt: string }
  | { kind: "notion"; alt: string };

export type Post = {
  id: string;
  title: string;
  slug: string;
  date: string;
  tags: string[];
  summary: string;
  cover: Cover;
  blocks: Block[];
  readingMinutes: number;
};

export type TagSummary = {
  name: string;
  slug: string;
  count: number;
};
