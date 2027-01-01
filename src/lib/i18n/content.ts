/** Contenido guardado en la base, en el idioma de quien mira.
 *
 *  La base tiene un solo idioma: el español del seed (es también lo que leen
 *  Spitwise y su bot). En inglés, un texto que coincide exactamente con uno del
 *  seed se muestra con su versión escrita a mano; lo que alguien escribió en la
 *  app se muestra tal cual, en el idioma en que lo escribió.
 *
 *  Solo servidor: pesa unos 40 KB que el cliente no necesita. */
import { GLOBAL_DUMMY, STOP_DUMMY, type StopDummy } from "../../../prisma/seed-dev-content";
import {
  GLOBAL_DUMMY_EN,
  STOP_DUMMY_EN,
  type StopDummyEn,
} from "../../../prisma/seed-dev-content.en";
import { DEMO_SEED_OPTIONS } from "../../../prisma/demo-options";
import { countryCodeFromFlag } from "@/lib/country-currency";
import type { Lang } from "./lang";
import { PLACES_EN } from "./places-en";

/** Un número no se separa de su unidad al cortar el renglón ("0–5 / °C"). */
function tieUnits(text: string): string {
  return text.replace(/(\d) (?=(?:°C|km|min|h)(?![\p{L}\d]))/gu, "$1\u00a0");
}

function buildSeedMap(): Map<string, string> {
  const map = new Map<string, string>();
  const pair = (es: StopDummy, en: StopDummyEn | undefined) => {
    es.notes.forEach((note, i) => {
      const [title, body] = en?.notes[i] ?? [note.title, note.body];
      map.set(note.title, title).set(note.body, tieUnits(body));
    });
    es.docs.forEach((doc, i) => {
      const [label, note] = en?.docs[i] ?? [doc.label, doc.note];
      map.set(doc.label, tieUnits(label)).set(doc.note, tieUnits(note));
      // La demo reemplaza las notas de los documentos generales.
      const demoNote = DEMO_SEED_OPTIONS.globalDocNotes?.[doc.label];
      if (es === GLOBAL_DUMMY && demoNote) map.set(demoNote, tieUnits(note));
    });
  };
  pair(GLOBAL_DUMMY, GLOBAL_DUMMY_EN);
  for (const [slug, es] of Object.entries(STOP_DUMMY)) pair(es, STOP_DUMMY_EN[slug]);
  return map;
}

const SEED_EN = buildSeedMap();

function text(value: string, lang: Lang): string {
  return lang === "en" ? (SEED_EN.get(value) ?? value) : value;
}

function place(name: string, lang: Lang): string {
  return lang === "en" ? (PLACES_EN[name] ?? name) : name;
}

const EN_COUNTRIES = new Intl.DisplayNames("en", { type: "region" });

/** País de una parada. Los del itinerario salen del mapa; uno agregado desde la
 *  app, de su bandera. */
function country(name: string, flag: string | undefined, lang: Lang): string {
  if (lang === "es" || !name) return name;
  if (PLACES_EN[name]) return PLACES_EN[name];
  const code = countryCodeFromFlag(flag)?.slice(0, 2).toUpperCase();
  return (code && EN_COUNTRIES.of(code)) || name;
}

export function localizeStop<T extends { name: string; country?: string; countryFlag?: string }>(
  stop: T,
  lang: Lang,
): T {
  if (lang === "es") return stop;
  return {
    ...stop,
    name: place(stop.name, lang),
    ...(stop.country !== undefined
      ? { country: country(stop.country, stop.countryFlag, lang) }
      : {}),
  };
}

export function localizeNote<T extends { title: string; body: string }>(note: T, lang: Lang): T {
  if (lang === "es") return note;
  return { ...note, title: text(note.title, lang), body: text(note.body, lang) };
}

export function localizeDoc<T extends { label: string; note: string | null }>(
  doc: T,
  lang: Lang,
): T {
  if (lang === "es") return doc;
  return {
    ...doc,
    label: text(doc.label, lang),
    note: doc.note === null ? null : text(doc.note, lang),
  };
}

/** Valor a guardar cuando un formulario vuelve con el texto traducido sin tocar.
 *  Cambiar las noches de "London" no puede renombrar "Londres" para todos. */
export function keepStored(submitted: string, stored: string, lang: Lang): string {
  if (lang === "es") return submitted;
  const shown = [text(stored, lang), place(stored, lang)];
  return submitted !== stored && shown.includes(submitted) ? stored : submitted;
}

const ES_COUNTRIES = new Intl.DisplayNames("es", { type: "region" });

/** País de una parada nueva, siempre en español como el resto de la base. */
export function storedCountry(name: string, countryCode: string, lang: Lang): string {
  if (lang === "es" || !/^[A-Z]{2}$/.test(countryCode)) return name;
  return ES_COUNTRIES.of(countryCode) ?? name;
}
