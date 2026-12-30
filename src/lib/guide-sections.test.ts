import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MIN_SECTIONS_FOR_INDEX, guideSections } from "./guide-sections";
import { getAllGuides, guideDocs } from "./guides";

describe("guideSections", () => {
  it("lists the h2 headings with the line they sit on", () => {
    const md = "Intro\n\n## Bares\n\n### Detalle\n\n## Cómo llegar\n";
    expect(guideSections(md)).toEqual([
      { id: "s-bares", title: "Bares", line: 3 },
      { id: "s-como-llegar", title: "Cómo llegar", line: 7 },
    ]);
  });

  it("drops emojis and markdown marks from the title", () => {
    const md = "## 🧭 **Recomendación** rápida\n## [Mapa](https://x.y) y `código`\n## ¿Vale la pena?";
    expect(guideSections(md).map((s) => s.title)).toEqual([
      "Recomendación rápida",
      "Mapa y código",
      "¿Vale la pena?",
    ]);
  });

  it("keeps ids unique when a title repeats", () => {
    expect(guideSections("## Notas\n## Notas\n## Notas").map((s) => s.id)).toEqual([
      "s-notas",
      "s-notas-2",
      "s-notas-3",
    ]);
  });

  it("ignores headings inside code fences", () => {
    expect(guideSections("```\n## no\n```\n## sí").map((s) => s.title)).toEqual(["sí"]);
  });

  it("handles CRLF files the same way", () => {
    expect(guideSections("Intro\r\n\r\n## Bares\r\n")).toEqual([
      { id: "s-bares", title: "Bares", line: 3 },
    ]);
  });

  it("gives every doc of the corpus unique ids, and most of them an index", () => {
    const files = new Set(getAllGuides().flatMap((g) => guideDocs(g).map((d) => d.file)));
    let indexed = 0;
    for (const file of files) {
      const md = readFileSync(path.join(process.cwd(), "content", "guides", file), "utf8");
      const sections = guideSections(md);
      expect(new Set(sections.map((s) => s.id)).size, file).toBe(sections.length);
      if (sections.length >= MIN_SECTIONS_FOR_INDEX) indexed++;
    }
    expect(indexed / files.size).toBeGreaterThan(0.9);
  });
});
