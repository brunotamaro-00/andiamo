import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, ChevronRight, FileText } from "lucide-react";
import { getManifest, guideSummary } from "@/lib/guides";
import { PageHeader } from "@/components/PageHeader";
import { Flag } from "@/components/Flag";
import { cardClass } from "@/components/ui/Card";
import { ListEnd } from "@/components/ui/EmptyState";
import { messages } from "@/lib/i18n";
import { asLang } from "@/lib/i18n/lang";


interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: messages(asLang((await params).lang)).meta.guides };
}

export default async function GuidesIndexPage({ params }: Props) {
  const lang = asLang((await params).lang);
  const t = messages(lang).guides;
  const manifest = getManifest(lang);

  return (
    <div className="min-h-full bg-canvas">
      <PageHeader subtitle={t.title} />

      <main className="px-4 py-5 max-w-lg lg:max-w-4xl mx-auto pb-tabbar">
        <h1 className="sr-only">{t.title}</h1>
        {/* Per-country guides. The trip-wide docs ("El viaje": Eurail,
            presupuesto, packing list) are not here — they read at /general,
            with the rest of the trip-wide material. */}
        <div className="space-y-6 lg:space-y-0 lg:columns-2 lg:gap-5">
          {manifest.countries.map((country, idx) => (
            <section
              key={country.slug}
              className={`animate-fade-in lg:break-inside-avoid lg:pb-6 ${idx < 6 ? `stagger-${idx + 1}` : ""}`}
            >
              <div className="mb-2 flex items-center gap-2.5">
                <Flag flag={country.flag} className="text-lg leading-none shrink-0" />
                <h2 className="min-w-0 flex-1 truncate text-title-lg font-bold text-ink">{country.name}</h2>
                <span className="shrink-0 text-meta font-tabular text-ink-3">
                  {t.guides(country.guides.length)}
                </span>
              </div>

              {/* One grouped card per country: divided rows instead of a stack of
                  separate cards — same border for every guide, uniform row height. */}
              <div className={`${cardClass} divide-y divide-border`}>
                {country.guides.map((guide) => (
                  <Link
                    key={guide.slug}
                    href={`/guias/${guide.slug}`}
                    className="flex items-center gap-3 min-h-[52px] px-4 py-2.5 transition-colors duration-150 hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick focus-visible:ring-inset"
                  >
                    <BookOpen size={16} className="text-brick shrink-0" aria-hidden="true" />
                    <span className="flex-1 min-w-0 font-display uppercase text-title-lg leading-tight text-ink truncate">
                      {guide.title}
                    </span>
                    <span className="shrink-0 text-meta font-tabular text-ink-3">
                      {guideSummary(guide, lang)}
                    </span>
                    <ChevronRight size={14} className="text-border-strong shrink-0" aria-hidden="true" />
                  </Link>
                ))}
              </div>

              {/* Country-wide docs (Costumbres, Frases útiles) — short titles by
                  construction (the sync strips the country, which is the section
                  header right above), so they ride as chips instead of one
                  full-width card each. */}
              {country.countryDocs.length > 0 && (
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {country.countryDocs.map((doc, i) => (
                    <DocChip
                      key={doc.slug}
                      href={`/guias/${country.slug}/${doc.slug}`}
                      label={doc.title}
                      // Odd count: the last chip fills the row so the block stays
                      // a flush rectangle instead of leaving a hole.
                      wide={country.countryDocs.length % 2 === 1 && i === country.countryDocs.length - 1}
                    />
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>

        <ListEnd />
      </main>
    </div>
  );
}

function DocChip({
  href,
  label,
  wide,
}: {
  href: string;
  label: string;
  wide?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center justify-center gap-1.5 min-h-[44px] min-w-0 px-3 rounded-full border border-border bg-surface text-sm font-semibold text-ink-2 transition-colors duration-150 hover:border-border-strong hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick ${
        wide ? "col-span-2" : ""
      }`}
    >
      <FileText size={16} className="text-ink-3 shrink-0" aria-hidden="true" />
      <span className="truncate">{label}</span>
    </Link>
  );
}
