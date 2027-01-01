import type { Metadata, Viewport } from "next";
import { Anton, Hanken_Grotesk, Archivo } from "next/font/google";
import "../globals.css";
import "flag-icons/css/flag-icons.min.css";
import { TabBar } from "@/components/TabBar";
import { Providers } from "@/components/Providers";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { OfflineBanner } from "@/components/OfflineBanner";
import { DemoBanner } from "@/components/DemoBanner";
import { PullToRefresh } from "@/components/PullToRefresh";
import { LanguageProvider } from "@/components/LanguageProvider";
import { BRAND_NAME, SITE_URL, brandCard } from "@/lib/brand";
import { LANGS, asLang } from "@/lib/i18n/lang";

const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-hanken",
  display: "swap",
});

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["900"],
  variable: "--font-archivo",
  display: "swap",
});

interface Props {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}

/** Una copia estática de cada página por idioma (ver lib/i18n/lang.ts). */
export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = asLang((await params).lang);
  return {
    metadataBase: new URL(SITE_URL),
    applicationName: BRAND_NAME,
    robots: { index: false, follow: false },
    manifest: lang === "en" ? "/manifest-en.webmanifest" : "/manifest.webmanifest",
    appleWebApp: { capable: true, statusBarStyle: "default", title: BRAND_NAME },
    icons: {
      icon: [
        // El tile crema con borde lee mejor que el SVG suelto a 16px (pestañas,
        // tarjeta de link de Word). El SVG queda como versión vectorial.
        { url: "/brand/mark-tile-96.png", sizes: "96x96", type: "image/png" },
        { url: "/logo.svg", type: "image/svg+xml" },
        { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
      apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    },
    // La preview social se define acá y en /login (la página que ve el crawler,
    // porque / redirige). Ambas apuntan al mismo lockup.
    ...brandCard(lang),
  };
}

export const viewport: Viewport = {
  // White to match the sticky header (bg-surface) so the iOS/Android status-bar
  // strip blends into the header instead of showing a cream seam in the PWA.
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children, params }: Props) {
  const lang = asLang((await params).lang);
  // data-scroll-behavior: globals.css sets scroll-behavior: smooth on <html>; this
  // tells Next to suppress it during route transitions (and silences the console
  // warning it logs otherwise).
  return (
    <html
      lang={lang}
      data-scroll-behavior="smooth"
      className={`h-full ${anton.variable} ${hanken.variable} ${archivo.variable}`}
    >
      <body className="h-full bg-canvas text-ink antialiased font-sans flex flex-col overflow-hidden">
        <LanguageProvider lang={lang}>
          {/* First flex children so they push the header down instead of overlaying it. */}
          <DemoBanner lang={lang} />
          <OfflineBanner />
          <Providers>
            {/* Scroll container, not a landmark: every page renders its own
                <main>, and nesting them made VoiceOver's rotor list two "main"
                regions on every screen — with the content in the inner one. */}
            <div id="scroll-root" className="flex-1 overflow-y-auto overscroll-contain scroll-pb-28 [scrollbar-gutter:stable]">
              {children}
            </div>
            <TabBar />
          </Providers>
          <PullToRefresh />
          <ServiceWorkerRegister />
          {/* Portal target for modals — outside scroll-root so inert doesn't block modal interaction */}
          <div id="modal-root" />
        </LanguageProvider>
      </body>
    </html>
  );
}
