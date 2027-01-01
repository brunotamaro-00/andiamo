import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BedDouble,
  BookOpen,
  ChevronRight,
  FileText,
  Landmark,
  MapPin,
  Moon,
  ScrollText,
  Signpost,
  TrainFront,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { docKind, getRoutedGuides, getGuide, guideSummary, stopSlugsForGuide } from "@/lib/guides";
import type { GuideDoc } from "@/lib/guides";
import { PageHeader } from "@/components/PageHeader";
import { Flag } from "@/components/Flag";
import { cardClass } from "@/components/ui/Card";
import { STOPS } from "../../../../../prisma/stops-data";
import { messages } from "@/lib/i18n";
import { asLang } from "@/lib/i18n/lang";
import { localizeStop } from "@/lib/i18n/content";

/** Seed data, not from the DB: this page is SSG. A slug alone
 *  loses the accents ("Napoles", "Edimburgo 2"). */
const SEED_STOPS = new Map(STOPS.map((s) => [s.slug, s]));

export const dynamicParams = false;

export function generateStaticParams() {
  return getRoutedGuides().map((g) => ({ guide: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; guide: string }>;
}): Promise<Metadata> {
  const { lang: langParam, guide: slug } = await params;
  const lang = asLang(langParam);
  const t = messages(lang).meta;
  const guide = getGuide(slug, lang);
  return { title: guide ? t.guide(guide.title) : t.guides };
}

const DOC_ICONS: Record<string, LucideIcon> = {
  actividades: Landmark,
  nightlife: Moon,
  gastronomia: UtensilsCrossed,
  alojamiento: BedDouble,
  transporte: TrainFront,
  "desvios-cercanos": Signpost,
  "contexto-historico": ScrollText,
};

/** City docs carry a `<city>-` slug prefix so they stay unique inside the
 *  guide's route namespace; the icon lookup uses the bare doc kind. */
function iconFor(docSlug: string, cityPrefix?: string): LucideIcon {
  return DOC_ICONS[docKind(docSlug, cityPrefix)] ?? FileText;
}

function DocGrid({
  guideSlug,
  docs,
  cityPrefix,
}: {
  guideSlug: string;
  docs: GuideDoc[];
  cityPrefix?: string;
}) {
  return (
    <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      {docs.map((doc) => {
        const Icon = iconFor(doc.slug, cityPrefix);
        return (
          <Link
            key={doc.slug}
            href={`/guias/${guideSlug}/${doc.slug}`}
            className={`flex flex-col gap-2 ${cardClass} px-4 py-3.5 transition-all duration-150 hover:border-border-strong hover:-translate-y-[1px] motion-reduce:hover:translate-y-0 hover:hover-shadow-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick focus-visible:ring-offset-1 focus-visible:ring-offset-canvas`}
          >
            <Icon size={20} className="text-brick" aria-hidden="true" />
            <span className="font-display uppercase text-title text-ink leading-snug">{doc.title}</span>
          </Link>
        );
      })}
    </div>
  );
}

function DayTripList({ guideSlug, docs }: { guideSlug: string; docs: GuideDoc[] }) {
  return (
    <div className={`${cardClass} divide-y divide-border`}>
      {docs.map((doc) => (
        <Link
          key={doc.slug}
          href={`/guias/${guideSlug}/${doc.slug}`}
          className="flex items-center gap-3 min-h-[52px] px-4 py-2.5 transition-colors duration-150 hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick focus-visible:ring-inset"
        >
          <Signpost size={16} className="text-gold-ink shrink-0" aria-hidden="true" />
          <span className="flex-1 min-w-0 text-title font-semibold text-ink truncate">{doc.title}</span>
          <ChevronRight size={14} className="text-border-strong shrink-0" aria-hidden="true" />
        </Link>
      ))}
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-2 text-title-lg font-bold text-ink">{children}</h2>;
}

export default async function GuidePage({ params }: { params: Promise<{ lang: string; guide: string }> }) {
  const { lang: langParam, guide: slug } = await params;
  const lang = asLang(langParam);
  const t = messages(lang).guides;
  const guide = getGuide(slug, lang);
  if (!guide) notFound();

  const relatedStops = stopSlugsForGuide(slug);
  const isRegional = guide.cities.length > 0;
  const parent = guide.parentSlug ? getGuide(guide.parentSlug, lang) : null;
  const backHref = parent ? `/guias/${parent.slug}` : "/guias";
  const backLabel = parent ? parent.title : t.back;

  return (
    <div className="min-h-full bg-canvas">
      <PageHeader subtitle={guide.title} />

      <main className="px-4 py-5 max-w-lg lg:max-w-4xl mx-auto space-y-5 pb-tabbar">
        <Link
          href={backHref}
          className="-mt-3 -mb-1 inline-flex min-h-[44px] items-center gap-1.5 label-text text-ink-2 hover:text-ink transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick rounded-lg"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          {backLabel}
        </Link>

        {/* Title card */}
        <div className="bg-surface rounded-xl border border-border card-shadow p-4 flex items-center gap-3 animate-fade-in">
          <Flag flag={guide.countryFlag} className="text-4xl leading-none" />
          <div className="min-w-0">
            <h1 className="font-display uppercase text-3xl leading-tight text-ink">
              {guide.title}
            </h1>
            <p className="text-sm text-ink-2">
              {guide.country}
              {guide.guides.length > 0 && `, ${t.guides(guide.guides.length)}`}
              {isRegional && `, ${t.cities(guide.cities.length)}`}
            </p>
          </div>
        </div>

        {/* Nested guides (Sicilia, Puglia… under Sur de Italia) */}
        {guide.guides.length > 0 && (
          <section className="animate-fade-in stagger-1">
            <SectionLabel>{t.nested}</SectionLabel>
            <div className={`${cardClass} divide-y divide-border`}>
              {guide.guides.map((child) => (
                <Link
                  key={child.slug}
                  href={`/guias/${child.slug}`}
                  className="flex items-center gap-3 min-h-[52px] px-4 py-2.5 transition-colors duration-150 hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick focus-visible:ring-inset"
                >
                  <BookOpen size={16} className="text-brick shrink-0" aria-hidden="true" />
                  <span className="flex-1 min-w-0 font-display uppercase text-title-lg leading-tight text-ink truncate">
                    {child.title}
                  </span>
                  <span className="shrink-0 text-meta font-tabular text-ink-3">
                    {guideSummary(child, lang)}
                  </span>
                  <ChevronRight size={14} className="text-border-strong shrink-0" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Guide-level docs — region-wide on a regional guide */}
        {guide.docs.length > 0 && (
          <section className="animate-fade-in stagger-1">
            <SectionLabel>
              {guide.guides.length > 0 ? t.decision : isRegional ? t.wholeRegion : t.guide}
            </SectionLabel>
            <DocGrid guideSlug={guide.slug} docs={guide.docs} />
          </section>
        )}

        {/* Guide-level day trips */}
        {guide.dayTrips.length > 0 && (
          <section className="animate-fade-in stagger-2">
            <SectionLabel>{t.dayTrips}</SectionLabel>
            <DayTripList guideSlug={guide.slug} docs={guide.dayTrips} />
          </section>
        )}

        {/* Cities nested in a regional guide (Palermo, Catania… in Sicilia) */}
        {guide.cities.map((city, idx) => (
          <section
            key={city.slug}
            className={`animate-fade-in ${idx < 5 ? `stagger-${idx + 2}` : "stagger-6"} space-y-3 pt-3`}
          >
            <h3 className="font-display uppercase text-2xl leading-tight text-ink flex items-center gap-2">
              <MapPin size={20} className="text-brick shrink-0" aria-hidden="true" />
              {city.title}
            </h3>

            {city.docs.length > 0 && (
              <DocGrid guideSlug={guide.slug} docs={city.docs} cityPrefix={city.slug} />
            )}

            {city.dayTrips.length > 0 && (
              <div>
                <SectionLabel>{t.dayTripsFrom(city.title)}</SectionLabel>
                <DayTripList guideSlug={guide.slug} docs={city.dayTrips} />
              </div>
            )}
          </section>
        ))}

        {/* Related stops */}
        {relatedStops.length > 0 && (
          <section className="animate-fade-in">
            <SectionLabel>{t.relatedStops}</SectionLabel>
            <div className="flex flex-wrap gap-2">
              {relatedStops.map((stopSlug) => {
                const stop = SEED_STOPS.get(stopSlug);
                return (
                <Link
                  key={stopSlug}
                  href={`/stops/${stopSlug}`}
                  className="inline-flex items-center min-h-[44px] gap-1.5 rounded-full border border-border bg-surface px-4 text-sm font-semibold text-ink-2 transition-colors duration-150 hover:border-border-strong hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick"
                >
                  <MapPin size={16} aria-hidden="true" />
                  {stop ? localizeStop(stop, lang).name : stopSlug}
                </Link>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
