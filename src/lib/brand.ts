import type { Metadata } from "next";
import { messages } from "./i18n";
import type { Lang } from "./i18n/lang";

/**
 * Copy y URLs de la marca Andiamo — fuente única para metadata.
 *
 * Los assets visuales se generan aparte (`npm run brand:build`, ver BRAND.md);
 * el título y el tagline, en los dos idiomas, viven en `lib/i18n` (`brand`).
 * Un solo lugar para que no se desincronicen la tarjeta del link, la PWA y el login.
 */

/** Nombre de la app. */
export const BRAND_NAME = "Andiamo";

/** Preview social 1200×630 (`public/brand/og-image.png`). */
export const BRAND_OG_IMAGE = "/brand/og-image.png";

/**
 * Base absoluta para las URLs de metadata. Sin esto, Next emite `og:image`
 * relativo y varios crawlers (Office incluido) lo descartan.
 */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://andiamo.lat";

/** Título, bajada y tarjeta del link (Word, WhatsApp, Slack) en un idioma. Los
 *  textos viven en `lib/i18n` (`brand`). Es lo que ve un crawler: `/` redirige a
 *  `/login`, así que el título "público" sale de ahí. */
export function brandCard(lang: Lang): Metadata {
  const { title, tagline, ogLocale } = messages(lang).brand;
  return {
    title,
    description: tagline,
    openGraph: {
      type: "website",
      siteName: BRAND_NAME,
      title,
      description: tagline,
      locale: ogLocale,
      images: [{ url: BRAND_OG_IMAGE, width: 1200, height: 630, alt: BRAND_NAME }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: tagline,
      images: [BRAND_OG_IMAGE],
    },
  };
}
