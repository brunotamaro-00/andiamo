import { describe, expect, it } from "vitest";
import { GLOBAL_DUMMY, STOP_DUMMY, type StopDummy } from "../../../prisma/seed-dev-content";
import {
  GLOBAL_DUMMY_EN,
  STOP_DUMMY_EN,
  type StopDummyEn,
} from "../../../prisma/seed-dev-content.en";
import { DEMO_SEED_OPTIONS } from "../../../prisma/demo-options";
import { STOPS } from "../../../prisma/stops-data";
import { getAllGuides, getManifest, guideDocs } from "../guides";
import { keepStored, localizeDoc, localizeNote, localizeStop, storedCountry } from "./content";

const groups: [string, StopDummy, StopDummyEn | undefined][] = [
  ["generales", GLOBAL_DUMMY, GLOBAL_DUMMY_EN],
  ...Object.entries(STOP_DUMMY).map(
    ([slug, es]) => [slug, es, STOP_DUMMY_EN[slug]] as [string, StopDummy, StopDummyEn | undefined],
  ),
];

/** Palabras que en inglés no existen: una que aparezca es un texto sin traducir. */
const SPANISH = /(^|[\s(])(los|las|una|con|sin|para|desde|hasta|antes|después|noches?|días?|y)(?=[\s,.;:)]|$)/i;

describe("contenido del seed", () => {
  it.each(groups)("%s tiene cada nota y documento en inglés", (_slug, es, en) => {
    expect(en?.notes).toHaveLength(es.notes.length);
    expect(en?.docs).toHaveLength(es.docs.length);
  });

  it("no sobra ninguna parada traducida", () => {
    expect(Object.keys(STOP_DUMMY_EN).sort()).toEqual(Object.keys(STOP_DUMMY).sort());
  });

  it("un mismo texto en español tiene una sola versión en inglés", () => {
    // El mapa va por texto: dos traducciones distintas se pisarían en silencio.
    const seen = new Map<string, string>();
    const clash: string[] = [];
    const check = (es: string, en: string) => {
      if (seen.has(es) && seen.get(es) !== en) clash.push(`${es} → ${seen.get(es)} / ${en}`);
      seen.set(es, en);
    };
    for (const [, es, en] of groups) {
      es.notes.forEach((n, i) => (check(n.title, en!.notes[i][0]), check(n.body, en!.notes[i][1])));
      es.docs.forEach((d, i) => (check(d.label, en!.docs[i][0]), check(d.note, en!.docs[i][1])));
    }
    expect(clash).toEqual([]);
  });

  it("no queda español a la vista", () => {
    const shown = groups.flatMap(([, es]) => [
      ...es.notes.flatMap((n) => Object.values(localizeNote({ title: n.title, body: n.body }, "en"))),
      ...es.docs.flatMap((d) => Object.values(localizeDoc({ label: d.label, note: d.note }, "en"))),
    ]);
    expect(shown.filter((text) => SPANISH.test(text!))).toEqual([]);
  });

  it("traduce las notas que la demo pone en los documentos generales", () => {
    for (const [label, note] of Object.entries(DEMO_SEED_OPTIONS.globalDocNotes!)) {
      const en = localizeDoc({ label, note }, "en");
      expect(en.label).not.toBe(label);
      expect(en.note).not.toBe(note);
    }
  });
});

describe("lugares y guías", () => {
  it("nombra las paradas en inglés", () => {
    const names = STOPS.map((s) => localizeStop(s, "en").name);
    expect(names).toContain("London");
    expect(names).toContain("Edinburgh (layover)");
    // Con acento solo quedaría un nombre en español.
    expect(names.filter((n) => /[áéíóúñ]/i.test(n))).toEqual([]);
  });

  it("un país agregado desde la app sale de su bandera", () => {
    const stop = { name: "Brujas", country: "Bélgica", countryFlag: "🇧🇪" };
    expect(localizeStop(stop, "en").country).toBe("Belgium");
    expect(localizeStop(stop, "es")).toBe(stop);
    expect(storedCountry("Belgium", "BE", "en")).toBe("Bélgica");
  });

  it("ningún título de guía queda en español", () => {
    const titles = getAllGuides("en").flatMap((g) => [
      g.title,
      g.country,
      ...g.cities.map((c) => c.title),
      ...guideDocs(g).map((d) => d.title),
    ]);
    const left = titles.filter((t) => SPANISH.test(t) || /(ción|ía|dades|ística)\b/i.test(t));
    expect([...new Set(left)]).toEqual([]);
  });

  it("cambian los títulos, nunca los slugs", () => {
    const slugs = (lang: "es" | "en") =>
      getAllGuides(lang).flatMap((g) => guideDocs(g).map((d) => `${g.slug}/${d.slug}`));
    expect(slugs("en")).toEqual(slugs("es"));
    expect(getManifest("en").countries.map((c) => c.slug)).toEqual(
      getManifest("es").countries.map((c) => c.slug),
    );
  });
});

describe("keepStored", () => {
  it("devuelve el original si el texto en inglés volvió sin tocar", () => {
    expect(keepStored("London", "Londres", "en")).toBe("Londres");
    expect(keepStored("Free museums", "Museos gratis", "en")).toBe("Museos gratis");
  });

  it("respeta lo que alguien escribió", () => {
    expect(keepStored("My note", "Museos gratis", "en")).toBe("My note");
    expect(keepStored("London", "Londres", "es")).toBe("London");
  });
});
