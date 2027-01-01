/** Idioma de la app: cómo se elige y cómo viaja por las rutas.
 *
 *  Las páginas viven en `src/app/[lang]/` pero el idioma NUNCA se ve en la URL:
 *  `proxy.ts` lo resuelve por request y reescribe `/stops` → `/es/stops`. Así
 *  /guias sigue siendo estática (una copia por idioma, sin leer cookies) y las
 *  claves del caché offline no cambian.
 *
 *  Módulo puro: lo importan el proxy, el cliente y los tests. */

export const LANGS = ["es", "en"] as const;
export type Lang = (typeof LANGS)[number];

/** Solo se escribe cuando alguien elige a mano. Sin ella decide el país. */
export const LANG_COOKIE = "andiamo_lang";
export const LANG_MAX_AGE = 60 * 60 * 24 * 365;

/** Copia en localStorage del idioma en pantalla, para lo que se pinta sin
 *  servidor ni React: `public/offline.html` y `global-error.tsx`. */
export const LANG_STORAGE_KEY = "andiamo:lang";

/** España y la Latinoamérica hispanohablante. Brasil queda afuera a propósito. */
const SPANISH_COUNTRIES = new Set([
  "ES",
  "AR", "BO", "CL", "CO", "CR", "CU", "DO", "EC", "GT", "HN",
  "MX", "NI", "PA", "PE", "PR", "PY", "SV", "UY", "VE",
]);

export function isLang(value: unknown): value is Lang {
  return LANGS.includes(value as Lang);
}

/** El param `[lang]` de una ruta. Siempre lo pone el proxy, así que el fallback
 *  solo cubre el tipo `string` que declara Next. */
export function asLang(value: string): Lang {
  return isLang(value) ? value : "en";
}

/** Elección manual > país de la conexión > idioma del navegador. El último solo
 *  cuenta cuando no hay país: en local, o si el hosting no lo manda. */
export function pickLang({
  cookie,
  country,
  acceptLanguage,
}: {
  cookie?: string | null;
  country?: string | null;
  acceptLanguage?: string | null;
}): Lang {
  if (isLang(cookie)) return cookie;
  if (country) return SPANISH_COUNTRIES.has(country.toUpperCase()) ? "es" : "en";
  return /^\s*es\b/i.test(acceptLanguage ?? "") ? "es" : "en";
}

/** Header con el país de la conexión (ISO 3166-1), lo agrega Vercel. */
export const COUNTRY_HEADER = "x-vercel-ip-country";

/** Separa el prefijo de idioma de un pathname interno: `/en/stops` → `/stops`. */
export function splitLang(pathname: string): { lang: Lang | null; path: string } {
  const [, first] = pathname.split("/", 2);
  if (!isLang(first)) return { lang: null, path: pathname };
  return { lang: first, path: pathname.slice(first.length + 1) || "/" };
}

/** Locale de `toLocaleDateString`. Inglés de EE. UU.; las unidades siguen
 *  siendo métricas (°C, km, 24 h) en los dos idiomas. */
export const DATE_LOCALE: Record<Lang, string> = { es: "es-AR", en: "en-US" };

/** "25 sept" / "Sep 25". Las fechas de la app son medianoche UTC. */
export function formatShortDate(d: Date | string, lang: Lang): string {
  return new Date(d).toLocaleDateString(DATE_LOCALE[lang], {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}
