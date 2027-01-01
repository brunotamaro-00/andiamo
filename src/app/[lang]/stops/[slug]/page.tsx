import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { computeCurrentStopSlug } from "@/lib/current-stop";
import { todayStr, dateToStr, daysBetween, isTripOver, tripDayNumber } from "@/lib/trip";
import { requireAuth } from "@/lib/auth";
import { Suspense } from "react";
import { NotesPanel } from "@/components/NotesPanel";
import { DocumentsPanel } from "@/components/DocumentsPanel";
import { EditStopPanel } from "@/components/EditStopPanel";
import { Badge } from "@/components/ui/Badge";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, BookOpen, ChevronRight, Thermometer, Sunrise, Sunset } from "lucide-react";
import { guideCityForStop, guidesForStop, stopGuideChips } from "@/lib/guides";
import type { GuideDoc } from "@/lib/guides";
import { HashScroller } from "@/components/HashScroller";
import { CurrentStopSync } from "@/components/CurrentStopContext";
import { PageHeader } from "@/components/PageHeader";
import { PersonSwitcher } from "@/components/PersonSwitcher";
import { getViewer } from "@/lib/person-server";
import { IS_DEMO } from "@/lib/demo";
import { stopVisibleTo } from "@/lib/person";
import { tentativeSunTimes } from "@/lib/sun";
import { assumedDateWindow } from "@/lib/itinerary";
import { itinerarySpine } from "@/lib/itinerary-slots";
import { Flag } from "@/components/Flag";
import { cardClass } from "@/components/ui/Card";
import StopSpendPanel, { SpendPanelSkeleton } from "@/components/StopSpendPanel";
import { messages } from "@/lib/i18n";
import { asLang, formatShortDate, type Lang } from "@/lib/i18n/lang";
import { localizeDoc, localizeNote, localizeStop } from "@/lib/i18n/content";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const stop = await db.stop.findUnique({
    where: { slug },
    select: { name: true, countryFlag: true },
  });
  return {
    title: stop ? `${localizeStop(stop, asLang(lang)).name} · Andiamo` : "Andiamo",
  };
}

export default async function StopPage({ params }: Props) {
  await requireAuth();
  const { lang: langParam, slug } = await params;
  const lang = asLang(langParam);
  const t = messages(lang).stops;

  // All three queries are independent and run concurrently. The stop list is
  // fetched once and shared by the current-stop, trip-day, and nav derivations.
  const [storedStop, storedStops, currentOverride, tripStartSetting, { person: viewer, chosen }] = await Promise.all([
    db.stop.findUnique({
      where: { slug },
      include: {
        notes: { orderBy: [{ pinned: "desc" }, { createdAt: "desc" }] },
        documents: { orderBy: { createdAt: "asc" } },
      },
    }),
    db.stop.findMany({
      orderBy: { order: "asc" },
      select: {
        id: true,
        slug: true,
        name: true,
        order: true,
        nights: true,
        countryFlag: true,
        isCandidate: true,
        isFlexMargin: true,
        isLocal: true,
        arrivalDate: true,
        departureDate: true,
        ownerPerson: true,
      },
    }),
    db.setting.findUnique({ where: { key: "manualCurrentStopId" } }),
    db.setting.findUnique({ where: { key: "tripStartDate" } }),
    getViewer(),
  ]);

  if (!storedStop) notFound();
  const stop = localizeStop(storedStop, lang);
  const allStopsRaw = storedStops.map((s) => localizeStop(s, lang));
  // Keeps the URL consistent with the list for the current view (Bruno →
  // /stops/pititas 404s, Katia → /stops/lisboa 404s). NOT a privacy boundary:
  // person is a view preference (see lib/person.ts), PersonSwitcher
  // flips it freely, both people share one session token, and the mutations don't
  // check stopVisibleTo at all. Don't rely on this to hide anything.
  if (!stopVisibleTo(stop, viewer)) notFound();

  const currentSlug = computeCurrentStopSlug(
    allStopsRaw,
    currentOverride?.value ?? null,
    todayStr(),
    viewer,
  );

  // Only stops the viewer can actually open — otherwise prev/next would link to
  // a neighbour they can't see (Pititas ↔ Porto across the swap) and 404.
  const allOtherStops = allStopsRaw.filter((s) => !s.isFlexMargin && stopVisibleTo(s, viewer));
  const firstDatedArrival = allOtherStops.find((s) => s.arrivalDate)?.arrivalDate ?? null;
  const tripDay = tripDayNumber(
    allOtherStops.find((s) => s.slug === slug)?.arrivalDate,
    firstDatedArrival,
  );

  const otherStops = allOtherStops.filter((s) => s.id !== stop.id);

  const prevStop = otherStops.filter((s) => s.order < stop.order).at(-1);
  const nextStop = otherStops.find((s) => s.order > stop.order);
  // Position picker input: the full sequence minus this stop. Person-agnostic
  // on purpose (see `itinerarySpine`), unlike the prev/next nav above.
  const spine = itinerarySpine(allStopsRaw, stop.id);
  const tripStartStr =
    tripStartSetting?.value ||
    (firstDatedArrival ? dateToStr(firstDatedArrival) : null);

  const isActive = slug === currentSlug;

  // UTC-safe trip end + countdown calculations.
  // All dates from Prisma @db.Date are UTC midnight strings — compare as YYYY-MM-DD.
  const today = todayStr();
  // `allOtherStops` still includes this stop (see `otherStops` above).
  const tripOver = isTripOver(allOtherStops, today);

  // Stay window — own dates, or the assumed gap between dated neighbors
  const stayWindow = assumedDateWindow(stop, allStopsRaw);

  // Tentative sunrise/sunset for the stay — pure local computation, no API.
  // A pseudo-city (Pititas) has no real coordinates → no sun/weather at all.
  const sunTimes = !stop.isLocal && stayWindow
    ? tentativeSunTimes(
        stop.latitude,
        stop.longitude,
        stayWindow.arrival,
        stayWindow.departure,
        stop.timezone,
      )
    : null;

  // "Current" is not the same as "here": on a day covered by no stay window —
  // the unbooked stretch after Nápoles, a transit day — the current stop is the
  // *next* one. Verify today is really inside [arrival, departure) before
  // counting down, or the page tells you you have 13 días acá in a city you
  // haven't reached.
  const isHere =
    isActive &&
    stop.arrivalDate != null &&
    stop.departureDate != null &&
    dateToStr(stop.arrivalDate) <= today &&
    today < dateToStr(stop.departureDate);

  // Top-right countdown while staying at this stop
  const daysLeft =
    isHere && stop.departureDate
      ? Math.max(0, daysBetween(today, dateToStr(stop.departureDate)))
      : null;

  // The last sticker of the album: once the trip is over the final stop stays
  // gold, and says so instead of announcing itself as the next one.
  const isFinale = isActive && tripOver;
  const isGold = isHere || isFinale;

  const path = `/stops/${slug}`;

  return (
    <div className="min-h-full bg-canvas">
      {/* Este es el aterrizaje real después de un login en producción (`/` manda
          a la parada de hoy), así que la pregunta "¿quién sos?" —que el login ya
          no hace— tiene que poder dispararse también acá. */}
      <PageHeader
        subtitle={stop.name}
        actions={
          <PersonSwitcher person={viewer} promptWhenUnset={!IS_DEMO && !chosen} />
        }
      />

      {/* One column on the phone, in this order. From 1024px the documents and
          notes move beside the city instead of under it. */}
      <main className="px-4 py-5 max-w-lg lg:max-w-4xl mx-auto space-y-4 lg:space-y-0 lg:gap-y-4 lg:grid lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-5 pb-tabbar">
        <HashScroller />
        {/* Publish the current stop to the TabBar so "Hoy" lights up here */}
        <CurrentStopSync slug={currentSlug} />

        <div className="space-y-4">
          {/* City header — the hero of this screen. "Estás acá" turns it into the
              gold sticker, the only double border of the app (same treatment as
              the current-stop card in /stops), and so does the end of the trip. */}
          <div
            className={[
              "rounded-xl p-4 card-shadow",
              isGold
                ? "bg-gold-bg border-2 border-gold"
                : isActive
                ? "bg-surface border border-brick-border"
                : "bg-surface border border-border",
            ].join(" ")}
          >
            <div className="flex items-center justify-between gap-3">
              {isFinale ? (
                <p className="label-text text-gold-ink">{t.tripEnded}</p>
              ) : tripDay !== null ? (
                <p className={`label-text ${isHere ? "text-gold-ink" : "text-ink-3"}`}>
                  {isHere ? t.hereDay(tripDay) : t.tripDay(tripDay)}
                </p>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-2 shrink-0">
                {daysLeft !== null && (
                  <p className="label-text text-brick-ink">
                    {/* isActive requires arrival <= today < departure, so daysLeft is
                        never 0 here: on the last night it's exactly 1. Keying "Última
                        noche" off 0 made it unreachable and showed "1 día acá". */}
                    {daysLeft === 1 ? t.lastNight : t.daysLeft(daysLeft)}
                  </p>
                )}
                {isActive && !isGold && (
                  <Badge variant="active">{t.next}</Badge>
                )}
                {stop.isCandidate && <Badge variant="special">{t.tentative}</Badge>}
              </div>
            </div>

            <div className="flex items-center gap-3 mt-2">
              <Flag flag={stop.countryFlag} className="shrink-0 text-4xl" />
              <div className="min-w-0">
                <h1 className="text-3xl font-display uppercase text-ink leading-tight">
                  {stop.name}
                </h1>
                <p className="text-sm text-ink-2">{stop.country}</p>
              </div>
              {/* Edit trigger in the header's top-right slot — IconButton's quiet
                  variant keeps the 44px target; negative margins hold density. */}
              <div className="ml-auto shrink-0 -m-2">
                <EditStopPanel
                  stopId={stop.id}
                  slug={stop.slug}
                  name={stop.name}
                  countryFlag={stop.countryFlag}
                  nights={stop.nights}
                  isCandidate={stop.isCandidate}
                  isLocal={stop.isLocal}
                  currentOrder={stop.order}
                  allStops={spine}
                  tripStartStr={tripStartStr}
                />
              </div>
            </div>

            {(stop.tempRange || sunTimes || stop.departureDate || stayWindow) && (
              <div className="mt-3 pt-3 border-t border-border flex flex-wrap items-center gap-x-4 gap-y-1 text-meta text-ink-2">
                {stop.departureDate ? (
                  <span>{t.untilStart(formatShortDate(stop.departureDate, lang))}</span>
                ) : (
                  stayWindow && (
                    <span>{t.untilAbout(formatShortDate(stayWindow.departure, lang))}</span>
                  )
                )}
                {stop.tempRange && (
                  <span className="flex items-center gap-1">
                    <Thermometer size={16} aria-hidden="true" />
                    ≈{stop.tempRange}
                  </span>
                )}
                {sunTimes && (
                  <span className="ml-auto flex items-center gap-1.5 tabular-nums">
                    <Sunrise size={16} aria-hidden="true" className="text-warning" />
                    {sunTimes.sunrise}
                    <Sunset size={16} aria-hidden="true" className="ml-1.5" />
                    {sunTimes.sunset}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Prev / Next navigation */}
          <div className="flex gap-2">
            {prevStop ? (
              <Link
                href={`/stops/${prevStop.slug}`}
                className={[
                  "group flex-1 min-w-0 flex items-center gap-2 bg-surface border border-border card-shadow card-hover",
                  "rounded-full px-4 min-h-[44px] text-sm font-semibold text-ink-2 hover:border-border-strong hover:text-ink hover:-translate-y-[1px] motion-reduce:hover:translate-y-0",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick",
                  "focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <ArrowLeft
                  size={14}
                  aria-hidden="true"
                  className="shrink-0 transition-transform duration-150 group-hover:-translate-x-0.5 motion-reduce:group-hover:translate-x-0"
                />
                <Flag flag={prevStop.countryFlag} className="shrink-0" />
                <span className="truncate">{prevStop.name}</span>
              </Link>
            ) : (
              <div className="flex-1" />
            )}
            {nextStop ? (
              <Link
                href={`/stops/${nextStop.slug}`}
                className={[
                  "group flex-1 min-w-0 flex items-center justify-end gap-2 bg-surface border border-border card-shadow card-hover",
                  "rounded-full px-4 min-h-[44px] text-sm font-semibold text-ink-2 hover:border-border-strong hover:text-ink hover:-translate-y-[1px] motion-reduce:hover:translate-y-0 text-right",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick",
                  "focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <Flag flag={nextStop.countryFlag} className="shrink-0" />
                <span className="truncate">{nextStop.name}</span>
                <ArrowRight
                  size={14}
                  aria-hidden="true"
                  className="shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0"
                />
              </Link>
            ) : (
              <div className="flex-1" />
            )}
          </div>
        </div>

        <div className="space-y-4 lg:col-start-2 lg:row-start-1 lg:row-span-2">
          {/* Documents first: the voucher is what you open this screen for, and the
              notes used to push it below the fold. */}
          <div id="docs" className="scroll-mt-20">
            <DocumentsPanel
              stopId={stop.id}
              slug={stop.slug}
              documents={
                stop.documents.map((d) => ({
                  ...localizeDoc(d, lang),
                  docDate: d.docDate ? d.docDate.toISOString().slice(0, 10) : null,
                })) as Parameters<typeof DocumentsPanel>[0]["documents"]
              }
              path={path}
            />
          </div>

          {/* Notes */}
          <div id="notas" className="scroll-mt-20">
            <NotesPanel
              stopId={stop.id}
              slug={stop.slug}
              notes={stop.notes.map((n) => localizeNote(n, lang))}
              path={path}
            />
          </div>
        </div>

        <div className="space-y-4">
          {/* City guide */}
          <GuideCard stopSlug={stop.slug} lang={lang} />

          {/* Spend panel — fed by Spitwise; degrades silently if unreachable */}
          <div id="gastos" className="scroll-mt-20">
            <Suspense fallback={<SpendPanelSkeleton />}>
              <StopSpendPanel slug={stop.slug} arrivalDate={stop.arrivalDate} lang={lang} />
            </Suspense>
          </div>
        </div>
      </main>
    </div>
  );
}

/** Card linking a stop to its guide hub, with quick chips per document.
 *  Extra guides (e.g. Costa Amalfitana from Nápoles) render as small links.
 *  When the stop is a city inside a regional guide (Bari inside Puglia), the
 *  chips are that city's docs and the region-wide ones follow. */
function GuideCard({ stopSlug, lang }: { stopSlug: string; lang: Lang }) {
  const t = messages(lang).stop;
  const [primary, ...extras] = guidesForStop(stopSlug, lang);
  if (!primary) return null;

  const city = guideCityForStop(stopSlug, lang);
  // City docs are the specific ones; the guide's own docs are region-wide and
  // repeat the same names ("Transporte"), so they get their own labelled row.
  // Desvíos cercanos stays on /guias — on /stops it crowded the 7-chip grid.
  const chips = stopGuideChips(city ? city.docs : primary.docs, city?.slug);
  const regionChips = city ? stopGuideChips(primary.docs) : [];

  return (
    <div className={`${cardClass} p-4 animate-fade-in`}>
      <Link
        href={`/guias/${primary.slug}`}
        className="flex items-center gap-2 min-h-[44px] group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick rounded-lg"
      >
        <BookOpen size={20} className="text-brick shrink-0" aria-hidden="true" />
        <span className="flex-1 min-w-0 truncate text-title-lg font-bold text-ink group-hover:text-brick-ink transition-colors duration-150">
          {city ? t.guideOfCity(city.title, primary.title) : t.guideOf(primary.title)}
        </span>
        <ChevronRight size={14} className="text-border-strong shrink-0" aria-hidden="true" />
      </Link>

      {chips.length > 0 && <DocChips guideSlug={primary.slug} docs={chips} />}

      {/* The stop *is* the region: point at the city groups inside its guide */}
      {!city && primary.cities.length > 0 && (
        <Link
          href={`/guias/${primary.slug}`}
          className="flex items-center gap-2 min-h-[50px] mt-2.5 rounded-xl bg-surface-2 px-4 py-2 transition-colors duration-150 hover:bg-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick"
        >
          <span className="label-text text-ink-3 shrink-0">
            {t.cities(primary.cities.length)}
          </span>
          <span className="flex-1 min-w-0 text-meta text-ink-2 truncate">
            {primary.cities.map((c) => c.title).join(", ")}
          </span>
          <ChevronRight size={14} className="text-border-strong shrink-0" aria-hidden="true" />
        </Link>
      )}

      {regionChips.length > 0 && (
        <div className="mt-2.5">
          <p className="label-text text-ink-3 mb-1.5">
            {t.wholeRegion(primary.title)}
          </p>
          <DocChips guideSlug={primary.slug} docs={regionChips} flush />
        </div>
      )}

      {extras.length > 0 && (
        <div className="mt-2.5 pt-2.5 border-t border-border space-y-1">
          {extras.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guias/${guide.slug}`}
              className="flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-ink-2 hover:text-ink transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick rounded"
            >
              <ChevronRight size={14} aria-hidden="true" />
              {t.alsoNear(guide.title)}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

/** Doc shortcuts for a guide, two per row so every title reads whole and both
 *  edges of the block stay flush. With an odd count the last one fills its row,
 *  so the block always closes as a rectangle. */
function DocChips({
  guideSlug,
  docs,
  flush,
}: {
  guideSlug: string;
  docs: GuideDoc[];
  flush?: boolean;
}) {
  return (
    <div className={`grid grid-cols-2 gap-2 ${flush ? "" : "mt-2.5"}`}>
      {docs.map((doc, i) => {
        const isLast = i === docs.length - 1;
        const span = isLast && docs.length % 2 === 1 ? "col-span-2" : "";
        return (
          <Link
            key={doc.slug}
            href={`/guias/${guideSlug}/${doc.slug}`}
            title={doc.title}
            className={`flex items-center justify-center min-w-0 h-11 rounded-full bg-surface-2 px-3 label-text text-ink transition-colors duration-150 hover:bg-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick ${span}`}
          >
            <span className="truncate">{doc.title}</span>
          </Link>
        );
      })}
    </div>
  );
}
