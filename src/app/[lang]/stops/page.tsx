import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentStopSlug } from "@/lib/current-stop";
import { todayStr, dateToStr, daysBetween, isTripOver, itineraryNights, tripDayNumber } from "@/lib/trip";
import { requireAuth } from "@/lib/auth";
import { getPerson } from "@/lib/person-server";
import { countsTowardTripStats, stopVisibleTo } from "@/lib/person";
import { itinerarySpine } from "@/lib/itinerary-slots";
import { AddStopButton } from "@/components/AddStopButton";
import { HashScroller } from "@/components/HashScroller";
import { PageHeader } from "@/components/PageHeader";
import { PersonSwitcher } from "@/components/PersonSwitcher";
import { IS_DEMO } from "@/lib/demo";
import { TripStartEditor } from "@/components/TripStartEditor";
import { Badge } from "@/components/ui/Badge";
import { Check } from "lucide-react";
import { EmptyState, ListEnd } from "@/components/ui/EmptyState";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { Flag } from "@/components/Flag";
import { stopNumbers } from "@/lib/stop-numbers";
import { messages } from "@/lib/i18n";
import { asLang, formatShortDate } from "@/lib/i18n/lang";
import { localizeStop } from "@/lib/i18n/content";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: messages(asLang((await params).lang)).meta.stops };
}

export default async function StopsPage({ params }: Props) {
  await requireAuth();
  const lang = asLang((await params).lang);
  const t = messages(lang).stops;
  const [storedStops, currentSlug, tripStartSetting, viewer] = await Promise.all([
    db.stop.findMany({ orderBy: { order: "asc" } }),
    getCurrentStopSlug(),
    db.setting.findUnique({ where: { key: "tripStartDate" } }),
    getPerson(),
  ]);

  const allStops = storedStops.map((s) => localizeStop(s, lang));

  // Person-scoped stops swap per viewer (Pititas for Katia in place of the
  // Portugal leg); "Ambos" (null) sees the full household superset.
  const stops = allStops.filter((s) => stopVisibleTo(s, viewer));

  // Paradas/Países: isLocal (Pititas) counts only in a person view — it's their
  // swap replacement. Ambos keeps the spine so Portugal + Pititas don't both
  // inflate the parada count.
  const realStops = stops.filter((s) => countsTowardTripStats(s, viewer));
  const confirmedWithDates = realStops.filter((s) => !s.isFlexMargin && !s.isCandidate);
  const tripStartDate = confirmedWithDates.find((s) => s.arrivalDate)?.arrivalDate ?? null;
  // Noches: include every visible dated stop (isLocal too). Katia needs Pititas
  // or she loses 8 nights; Ambos sees both legs and itineraryNights dedups the
  // overlap. Same definition as Spitwise's itinerary_dates.
  const tripNights = itineraryNights(
    stops.filter((s) => !s.isFlexMargin && !s.isCandidate),
  );
  const today = todayStr();
  const tripOver = isTripOver(stops, today);

  const tripStartValue = tripStartSetting?.value ?? "";
  // Fallback: compute start date from first confirmed stop's arrivalDate
  const tripStartFallback = tripStartDate ? dateToStr(tripStartDate) : "";

  const visibleStops = stops.filter((s) => !s.isFlexMargin);
  const numbers = stopNumbers(stops, viewer);

  return (
    <div className="min-h-full bg-canvas">
      {/* Header */}
      <PageHeader
        subtitle={t.title}
        actions={
          /* El login ya no pregunta quién sos, así que la pregunta cae acá: sin
             cookie `trip_person`, PersonSwitcher abre su modal una vez. La demo
             entra siempre como Bruno y no pregunta nada. */
          <PersonSwitcher person={viewer} promptWhenUnset={!IS_DEMO && viewer === null} />
        }
      />
      {/* Auto-center the current stop on load (and when the logo links to
          /stops#current), so the itinerary opens on "today" instead of the top. */}
      <HashScroller block="center" fallbackId="current" />

      {/* From 1024px the list keeps the left and the numbers go beside it, with
          the tools below them following the scroll. */}
      <main className="px-4 py-5 max-w-lg lg:max-w-4xl mx-auto lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-5 pb-tabbar">
        <h1 className="sr-only">{t.title}</h1>
        {/* Quick stats — one quiet line. The focal point of this screen is the
            current stop, so the numbers don't get a card of their own. */}
        <dl className="mb-4 lg:col-start-2 flex flex-wrap items-baseline gap-x-5 gap-y-1 animate-fade-in">
          <Stat label={t.statStops} value={confirmedWithDates.length.toString()} />
          <Stat label={t.statNights} value={tripNights > 0 ? tripNights.toString() : "—"} />
          <Stat
            label={t.statCountries}
            value={[...new Set(realStops.map((s) => s.country).filter(Boolean))].length.toString()}
          />
        </dl>

        {/* Timeline — flat list, flag on every card; the current stop is the
            gold sticker of the album. */}
        <div className="space-y-3 lg:col-start-1 lg:row-start-1 lg:row-span-2">
          {visibleStops.length === 0 && (
            <EmptyState
              title={t.emptyTitle}
              description={t.emptyBody}
            />
          )}
          {visibleStops.map((stop, idx) => {
            const isActive = stop.slug === currentSlug;
            const isPast = stop.departureDate && today > dateToStr(stop.departureDate);
            const isCandidate = stop.isCandidate;
            // 40ms per item (--duration-stagger), capped so the total stays
            // ≤240ms on a long itinerary and later rows share the max delay
            // instead of popping in ahead of the earlier ones.
            const staggerDelay = `${Math.min(idx, 6) * 40}ms`;

            if (isActive) {
              // La figurita dorada — the one card of the album that shines.
              const arrivalStr = stop.arrivalDate ? dateToStr(stop.arrivalDate) : null;
              const departureStr = stop.departureDate ? dateToStr(stop.departureDate) : null;
              const isHere =
                arrivalStr !== null &&
                departureStr !== null &&
                arrivalStr <= today &&
                today < departureStr;
              const tripDay = isHere
                ? tripDayNumber(stop.arrivalDate, tripStartDate)
                : null;
              const daysLeft =
                isHere && departureStr ? Math.max(0, daysBetween(today, departureStr)) : null;
              const daysUntil =
                !isHere && arrivalStr && today < arrivalStr
                  ? daysBetween(today, arrivalStr)
                  : null;
              return (
                <Link
                  key={stop.id}
                  id="current"
                  href={`/stops/${stop.slug}`}
                  style={{ animationDelay: staggerDelay }}
                  className={[
                    "block px-4 py-4 rounded-xl border-2 border-gold bg-gold-bg card-shadow",
                    "transition-all duration-150 animate-fade-in",
                    "hover:-translate-y-[1px] motion-reduce:hover:translate-y-0 hover:hover-shadow-ink",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick",
                    "focus-visible:ring-offset-1 focus-visible:ring-offset-canvas",
                  ].join(" ")}
                >
                  <p className="label-text text-gold-ink">
                    {isHere
                      ? tripDay !== null
                        ? t.hereDay(tripDay)
                        : t.here
                      : tripOver
                      ? t.tripEnded
                      : t.next}
                  </p>
                  <div className="mt-2 flex items-center gap-3">
                    <Flag flag={stop.countryFlag} className="text-3xl leading-none shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display uppercase text-2xl leading-tight text-ink">
                        {stop.name}
                      </span>
                      <span className="block truncate text-meta text-ink-2">{stop.country}</span>
                    </span>
                    <span className="shrink-0 text-right text-meta text-ink-2">
                      <span className="block font-bold text-ink">
                        {isHere && daysLeft !== null
                          ? daysLeft === 1
                            ? t.lastNight
                            : t.daysLeft(daysLeft)
                          : daysUntil !== null
                          ? daysUntil === 1
                            ? t.arriveTomorrow
                            : t.arriveIn(daysUntil)
                          : stop.arrivalDate && formatShortDate(stop.arrivalDate, lang)}
                      </span>
                      {isHere && stop.departureDate ? (
                        <span className="block">{t.until(formatShortDate(stop.departureDate, lang))}</span>
                      ) : (
                        stop.nights > 0 && <span className="block">{t.nights(stop.nights)}</span>
                      )}
                    </span>
                  </div>
                </Link>
              );
            }

            if (isPast && !isCandidate) {
              // Visited: still its own card, with flag and country, but in one
              // line — what's ahead gets the room.
              return (
                <Link
                  key={stop.id}
                  href={`/stops/${stop.slug}`}
                  style={{ animationDelay: staggerDelay }}
                  className={[
                    "flex min-h-[46px] items-center gap-3 px-4 rounded-xl border border-border bg-surface/45",
                    "transition-all duration-150 animate-fade-in hover:border-border-strong",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick",
                    "focus-visible:ring-offset-1 focus-visible:ring-offset-canvas",
                  ].join(" ")}
                >
                  <span className="flex w-7 shrink-0 justify-center text-success">
                    <Check size={16} role="img" aria-label={t.visited} />
                  </span>
                  <Flag flag={stop.countryFlag} className="text-lg leading-none shrink-0" />
                  <span className="flex min-w-0 flex-1 items-baseline gap-2">
                    <span className="max-w-full shrink-0 truncate font-display uppercase text-title leading-tight text-ink-2">
                      {stop.name}
                    </span>
                    {/* Gives way first when the name is long. */}
                    <span className="min-w-0 truncate text-meta text-ink-3">
                      {stop.country}
                    </span>
                  </span>
                  {stop.arrivalDate && (
                    <span className="shrink-0 text-meta text-ink-3">
                      {formatShortDate(stop.arrivalDate, lang)}
                    </span>
                  )}
                </Link>
              );
            }

            return (
              <Link
                key={stop.id}
                href={`/stops/${stop.slug}`}
                style={{ animationDelay: staggerDelay }}
                className={[
                  "flex items-center gap-3 px-4 py-3.5 rounded-xl border transition-all duration-150 animate-fade-in",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick",
                  "focus-visible:ring-offset-1 focus-visible:ring-offset-canvas",
                  isCandidate
                    ? "bg-surface/60 border-dashed border-border-strong"
                    : "bg-surface border-border hover:border-border-strong card-shadow hover:-translate-y-[1px] motion-reduce:hover:translate-y-0 hover:hover-shadow-ink",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {/* Position — a tentativa has none, but keeps the column so
                    flags and names stay aligned down the list */}
                <div className="w-7 shrink-0 font-numeral text-sm text-center text-ink-3">
                  {numbers.get(stop.id)}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <Flag flag={stop.countryFlag} className="text-2xl leading-none shrink-0" />
                    <div className="min-w-0">
                      <p
                        className={`truncate font-display uppercase text-title-lg leading-tight ${
                          isCandidate ? "text-ink-2" : "text-ink"
                        }`}
                      >
                        {stop.name}
                      </p>
                      <p className="truncate text-meta text-ink-3">{stop.country}</p>
                    </div>
                  </div>
                </div>

                {/* When and how long, as a right-hand column */}
                <div className="shrink-0 text-right text-meta text-ink-3">
                  {isCandidate ? (
                    <Badge variant="special">{t.tentative}</Badge>
                  ) : (
                    stop.arrivalDate && (
                      <p className="font-semibold text-ink-2">
                        {formatShortDate(stop.arrivalDate, lang)}
                      </p>
                    )
                  )}
                  {stop.nights > 0 && (
                    <p className={isCandidate ? "mt-0.5" : ""}>{t.nights(stop.nights)}</p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        <div className="lg:col-start-2 lg:sticky lg:top-20">
          {/* Add stop — the spine comes from `allStops`, not the person-filtered
              list: the position picker previews the dates the server will write,
              and that walk doesn't know about the person swap. */}
          <AddStopButton
            stops={itinerarySpine(allStops)}
            tripStartStr={tripStartValue || tripStartFallback || null}
          />

          {/* Trip start editor — below fold, low noise */}
          <div className="mt-4 animate-fade-in">
            <TripStartEditor value={tripStartValue} fallbackValue={tripStartFallback} />
          </div>

          {visibleStops.length > 0 && <ListEnd />}
        </div>
      </main>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  const numeric = /^\d+$/.test(value) ? Number(value) : null;
  return (
    <div className="flex flex-row-reverse items-baseline gap-1.5">
      <dt className="text-sm text-ink-2">{label}</dt>
      <dd className="font-numeral text-title-lg leading-none text-ink">
        {numeric !== null ? <AnimatedNumber value={numeric} /> : value}
      </dd>
    </div>
  );
}
