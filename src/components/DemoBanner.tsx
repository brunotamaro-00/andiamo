import { FlaskConical } from "lucide-react";
import { IS_DEMO } from "@/lib/demo";
import { spitwisePublicUrl } from "@/lib/spitwise";
import { messages } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n/lang";

/** Thin global banner for the public demo deploy. Server component: it only
 *  reads env, and staying RSC keeps it out of the client bundle.
 *
 *  Same placement contract as `OfflineBanner` — first flex child of <body>, in
 *  normal flow rather than fixed, so it pushes the sticky header down instead
 *  of covering the wordmark. Both can be visible at once (demo + offline). */
export function DemoBanner({ lang }: { lang: Lang }) {
  if (!IS_DEMO) return null;

  const t = messages(lang).banners;
  const spitwise = spitwisePublicUrl();

  return (
    <div
      role="status"
      className="shrink-0 bg-gold px-4 pb-1.5 pt-[calc(0.375rem+env(safe-area-inset-top))] flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-ink"
    >
      <FlaskConical size={14} aria-hidden="true" className="shrink-0" />
      <span className="text-caption font-bold">{t.demo}</span>
      <span className="text-caption font-medium">{t.demoData}</span>
      {spitwise ? (
        <a
          href={spitwise}
          className="relative rounded text-caption font-bold underline underline-offset-2 before:absolute before:-inset-x-2 before:-inset-y-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
        >
          {t.seeSpitwise}
        </a>
      ) : null}
    </div>
  );
}
