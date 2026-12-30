import { slugify } from "./slug";

/** Sections of a guide doc, for the index at the top of the long ones. */
export interface GuideSection {
  id: string;
  title: string;
  /** 1-based line of the heading: how the renderer finds the id of each `h2`
   *  (markdown nodes carry their source line, not an ordinal). */
  line: number;
}

/** Fewer than this and the index would only push the content down. */
export const MIN_SECTIONS_FOR_INDEX = 4;

/** Heading text as it reads: no markdown marks, no leading emoji or numbering dots. */
function plainTitle(raw: string): string {
  return raw
    .replace(/\s+#+\s*$/, "")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*`~]/g, "")
    .replace(/^[^\p{L}\p{N}¿¡("«“]+/u, "")
    .trim();
}

/** Every `## ` heading outside code fences, with ids unique inside the doc. */
export function guideSections(markdown: string): GuideSection[] {
  const sections: GuideSection[] = [];
  const used = new Set<string>();
  let fence: string | null = null;

  markdown.split(/\r?\n/).forEach((text, i) => {
    const mark = text.match(/^ {0,3}(`{3,}|~{3,})/)?.[1];
    if (mark) {
      if (fence === null) fence = mark;
      else if (mark[0] === fence[0] && mark.length >= fence.length) fence = null;
      return;
    }
    if (fence !== null) return;

    const title = plainTitle(text.match(/^ {0,3}##\s+(.+)$/)?.[1] ?? "");
    if (!title) return;
    // The prefix keeps a section called "Current" or "Notas" away from the ids
    // the app itself uses.
    const base = `s-${slugify(title) || "seccion"}`;
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    sections.push({ id, title, line: i + 1 });
  });

  return sections;
}
