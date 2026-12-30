import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { SearchBox } from "@/components/SearchBox";
import { RecentSearches } from "@/components/RecentSearches";
import { PageHeader } from "@/components/PageHeader";
import { PersonSwitcher } from "@/components/PersonSwitcher";
import { EmptyState } from "@/components/ui/EmptyState";
import { cardClass } from "@/components/ui/Card";
import {
  FileText, ChevronRight, type LucideIcon,
} from "lucide-react";
import { guideDocHref, isTripGuide, searchGuides } from "@/lib/guides";
import { Flag } from "@/components/Flag";
import { getPerson } from "@/lib/person-server";
import { stopVisibleTo } from "@/lib/person";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Buscar · Andiamo" };

interface Props {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: Props) {
  await requireAuth();
  const { q } = await searchParams;
  const query = (q ?? "").trim();

  const hasQuery = query.length >= 2;

  const viewer = await getPerson();
  const [stopHits, noteHits, docHits] = hasQuery
    ? await Promise.all([
        db.stop.findMany({
          where: {
            isFlexMargin: false,
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { country: { contains: query, mode: "insensitive" } },
            ],
          },
          orderBy: { order: "asc" },
          select: { slug: true, name: true, country: true, countryFlag: true, ownerPerson: true },
        }),
        db.note.findMany({
          where: {
            OR: [
              { title: { contains: query, mode: "insensitive" } },
              { body: { contains: query, mode: "insensitive" } },
            ],
          },
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            title: true,
            stop: { select: { slug: true, name: true, countryFlag: true, ownerPerson: true } },
          },
        }),
        db.document.findMany({
          where: {
            label: { contains: query, mode: "insensitive" },
          },
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            label: true,
            kind: true,
            stop: { select: { slug: true, name: true, countryFlag: true, ownerPerson: true } },
          },
        }),
      ])
    : [[], [], []];

  // Person-scoped stops (and their notes/docs) only surface for their
  // owner; general (stopless) notes/docs always show. "Ambos" sees everything.
  const stops = stopHits.filter((s) => stopVisibleTo(s, viewer));
  const notes = noteHits.filter((n) => !n.stop || stopVisibleTo(n.stop, viewer));
  const documents = docHits.filter((d) => !d.stop || stopVisibleTo(d.stop, viewer));

  const guideHits = hasQuery ? searchGuides(query) : [];

  const total = stops.length + notes.length + documents.length + guideHits.length;

  return (
    <div className="min-h-full bg-canvas">
      <PageHeader subtitle="Buscar" actions={<PersonSwitcher person={viewer} />} />

      <main className="px-4 py-5 max-w-lg mx-auto space-y-6 pb-tabbar">
        <h1 className="sr-only">Buscar</h1>
        <div className="animate-fade-in">
          <SearchBox initialQuery={query} />
        </div>

        {!hasQuery && (
          <>
            <RecentSearches />
            <EmptyState
              title="Buscá en todo el viaje"
              description="Encontrá ciudades, notas, documentos y guías. Escribí al menos 2 letras."
            />
          </>
        )}

        {hasQuery && total === 0 && (
          <EmptyState
            title="Sin resultados"
            description={`No encontramos nada para “${query}”.`}
          />
        )}

        {hasQuery && stops.length > 0 && (
          <section>
            <ResultHeading label="Ciudades" count={stops.length} />
            <div className={`${cardClass} divide-y divide-border overflow-hidden`}>
              {stops.map((s) => (
                <ResultRow
                  key={s.slug}
                  href={`/stops/${s.slug}`}
                  flag={s.countryFlag}
                  title={s.name}
                  subtitle={s.country}
                />
              ))}
            </div>
          </section>
        )}

        {hasQuery && guideHits.length > 0 && (
          <section>
            <ResultHeading label="Guías" count={guideHits.length} />
            <div className={`${cardClass} divide-y divide-border overflow-hidden`}>
              {guideHits.map(({ guide, doc, city }) => (
                <ResultRow
                  key={doc ? `${guide.slug}/${doc.slug}` : guide.slug}
                  href={doc ? guideDocHref(guide.slug, doc.slug) : `/guias/${guide.slug}`}
                  flag={guide.countryFlag}
                  title={doc ? doc.title : guide.title}
                  subtitle={
                    doc
                      ? isTripGuide(guide.slug)
                        ? guide.title
                        : city
                          ? `${city.title}, guía de ${guide.title}`
                          : `Guía de ${guide.title}`
                      : guide.country
                  }
                />
              ))}
            </div>
          </section>
        )}

        {hasQuery && notes.length > 0 && (
          <section>
            <ResultHeading label="Notas" count={notes.length} />
            <div className={`${cardClass} divide-y divide-border overflow-hidden`}>
              {notes.map((n) => (
                <ResultRow
                  key={n.id}
                  href={n.stop ? `/stops/${n.stop.slug}#notas` : "/general#notas"}
                  flag={n.stop?.countryFlag}
                  fallbackIcon={FileText}
                  title={n.title}
                  subtitle={n.stop ? n.stop.name : "General del viaje"}
                />
              ))}
            </div>
          </section>
        )}

        {hasQuery && documents.length > 0 && (
          <section>
            <ResultHeading label="Documentos" count={documents.length} />
            <div className={`${cardClass} divide-y divide-border overflow-hidden`}>
              {documents.map((d) => (
                <ResultRow
                  key={d.id}
                  href={`/api/documents/${d.id}`}
                  external
                  flag={d.stop?.countryFlag}
                  fallbackIcon={FileText}
                  title={d.label}
                  subtitle={d.stop ? d.stop.name : "General del viaje"}
                />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function ResultHeading({ label, count }: { label: string; count: number }) {
  return (
    <h2 className="mb-2 flex items-baseline gap-2 text-title-lg font-bold text-ink">
      {label}
      <span className="text-meta font-medium font-tabular text-ink-3">{count}</span>
    </h2>
  );
}

function ResultRow({
  href, flag, fallbackIcon: Fallback, title, subtitle, badge, external,
}: {
  href: string;
  flag?: string;
  fallbackIcon?: LucideIcon;
  title: string;
  subtitle: string;
  badge?: React.ReactNode;
  external?: boolean;
}) {
  const className = "flex min-h-[60px] items-center gap-3 px-4 py-2.5 hover:bg-surface-2/60 active:bg-surface-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brick";

  const inner = (
    <>
      <span className="text-lg shrink-0" aria-hidden="true">
        {flag ? <Flag flag={flag} /> : Fallback ? <Fallback size={16} strokeWidth={1.5} className="text-ink-3" /> : "•"}
      </span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-title font-semibold text-ink truncate">{title}</span>
          {badge}
        </div>
        <p className="text-meta text-ink-3 truncate">{subtitle}</p>
      </div>
      <ChevronRight size={16} strokeWidth={1.5} aria-hidden="true" className="text-border-strong shrink-0" />
    </>
  );

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {inner}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {inner}
    </Link>
  );
}
