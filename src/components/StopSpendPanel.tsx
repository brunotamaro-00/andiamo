import { ExternalLink } from "lucide-react";

import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { categoryIcon } from "@/lib/categoryIcons";
import { spitwisePublicUrl, fetchStopSpendDetail } from "@/lib/spitwise";
import { personLabel } from "@/lib/person";
import { getPerson } from "@/lib/person-server";
import { todayStr, dateToStr } from "@/lib/trip";
import { messages } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n/lang";

/** Spitwise sends amounts as strings; they render rounded to whole USD. */
const usd = (v: string | number) => Math.round(Number(v) || 0);

/** Rich spend panel fed by Spitwise: total and per-category bars. Per-movement
 *  detail lives in Spitwise itself. Degrades silently — Spitwise down or future
 *  stop with no data renders nothing; current/past stop with no data shows a
 *  slim hint. Scoped to the current viewer (see lib/person.ts). */
export default async function StopSpendPanel({
  slug,
  arrivalDate,
  lang,
}: {
  slug: string;
  arrivalDate: Date | null;
  lang: Lang;
}) {
  const t = messages(lang).spend;
  const person = await getPerson();
  const detail = await fetchStopSpendDetail(slug, person);
  const spitwiseUrl = spitwisePublicUrl();
  const cityUrl = spitwiseUrl ? `${spitwiseUrl}/ciudades?c=${encodeURIComponent(slug)}` : null;
  const isFuture = arrivalDate !== null && todayStr() < dateToStr(arrivalDate);

  const empty = !detail || detail.movement_count === 0;
  if (empty) {
    // Future stops with no expenses: no dead UI. Current/past: friendly hint.
    if (isFuture || !cityUrl) return null;
    return (
      <Card className="animate-fade-in">
        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-title-lg font-bold text-ink">
              {person ? t.titleOf(personLabel(person, lang)) : t.title}
            </p>
            <p className="text-sm text-ink-2">{t.empty}</p>
          </div>
          <SpitwiseLink href={cityUrl} />
        </div>
      </Card>
    );
  }

  const total = Number(detail.total_usd);
  return (
    <Card className="animate-fade-in space-y-4">
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <h2 className="text-title-lg font-bold text-ink">
            {person ? t.titleOf(personLabel(person, lang)) : t.title}
          </h2>
          <p className="mt-2 font-display uppercase text-3xl leading-none text-ink font-tabular">
            USD <AnimatedNumber value={total} decimals={0} />
          </p>
          {detail.itinerary_days > 0 && (
            <p className="mt-1.5 text-sm text-ink-2 font-tabular">
              {t.perDay(usd(detail.avg_per_day_usd), detail.itinerary_days)}
            </p>
          )}
        </div>
        {cityUrl && <SpitwiseLink href={cityUrl} />}
      </div>

      {/* Category bars */}
      {detail.by_category.length > 0 && (
        <ul className="space-y-3">
          {detail.by_category.map((cat, i) => {
            const value = Number(cat.total_usd);
            const pct = total > 0 ? Math.max((value / total) * 100, 2) : 0;
            const Icon = categoryIcon(cat.name);
            return (
              <li key={cat.category_id ?? "otros"}>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink truncate min-w-0">
                    <Icon size={16} className="shrink-0 text-gold-ink" aria-hidden="true" />
                    {cat.name ? t.category(cat.name) : t.other}
                  </span>
                  <span className="font-tabular text-sm font-semibold text-ink shrink-0">
                    USD {usd(cat.total_usd)}
                  </span>
                </div>
                <ProgressBar value={pct} animateIn delayMs={Math.min(i, 5) * 40} />
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

function SpitwiseLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-4 text-sm font-semibold text-ink shrink-0 min-h-[44px] transition-colors duration-150 hover:bg-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick"
    >
      Spitwise
      <ExternalLink size={14} aria-hidden="true" />
    </a>
  );
}

export function SpendPanelSkeleton() {
  return (
    <Card className="space-y-3 animate-pulse-skeleton">
      <div className="h-3 w-16 bg-surface-2 rounded-lg" />
      <div className="h-6 w-32 bg-surface-2 rounded-lg" />
      <div className="h-1.5 w-full bg-surface-2 rounded-full" />
      <div className="h-1.5 w-3/4 bg-surface-2 rounded-full" />
    </Card>
  );
}
