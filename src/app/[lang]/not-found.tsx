"use client";

import Link from "next/link";
import { Lockup } from "@/components/Brand";
import { useT } from "@/components/LanguageProvider";

/** Cliente a propósito: Next incluye este árbol en cada página, y leer el idioma
 *  del request acá volvería dinámicas a las estáticas. */
export default function NotFound() {
  const t = useT();
  return (
    <div className="min-h-full bg-canvas flex flex-col items-center justify-center px-6 text-center gap-6">
      <Lockup size="lg" tagline={t.brand.tagline} />

      <div className="space-y-1">
        <p className="font-numeral text-7xl leading-none text-border-strong font-black select-none">
          404
        </p>
        <p className="text-2xl font-display uppercase text-ink">
          {t.notFound.title}
        </p>
        <p className="text-title text-ink-2 max-w-xs">
          {t.notFound.body}
        </p>
      </div>

      <Link
        href="/stops"
        className="inline-flex min-h-[50px] items-center px-6 bg-brick text-surface text-title font-display uppercase tracking-wide rounded-full hard-shadow-ink hover:bg-brick-hover active:bg-brick-press active:translate-x-[1.5px] active:translate-y-[1.5px] active:shadow-none motion-reduce:active:translate-x-0 motion-reduce:active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick focus-visible:ring-offset-2 focus-visible:ring-offset-canvas transition-all duration-150"
      >
        {t.common.seeItinerary}
      </Link>
    </div>
  );
}
