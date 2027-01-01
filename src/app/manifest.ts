import type { MetadataRoute } from "next";
import { BRAND_NAME } from "@/lib/brand";
import { messages } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n/lang";

// Warm cream — used for the splash-screen background (branding).
const CREAM = "#F3ECD8";
// White status/toolbar color — keep in sync with viewport.themeColor in layout.tsx.
// Matches the white sticky header so the PWA status-bar strip has no seam.
const THEME = "#FFFFFF";

/** La versión en inglés la sirve `manifest-en.webmanifest/route.ts`. Son dos URLs
 *  y no una que lea la cookie porque el navegador pide el manifest sin ella. */
export default function manifest(): MetadataRoute.Manifest {
  return manifestFor("es");
}

export function manifestFor(lang: Lang): MetadataRoute.Manifest {
  return {
    name: BRAND_NAME,
    short_name: BRAND_NAME,
    description: messages(lang).brand.tagline,
    lang,
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    categories: ["travel"],
    background_color: CREAM,
    theme_color: THEME,
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
