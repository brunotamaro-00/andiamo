import { ChevronDown } from "lucide-react";
import type { GuideSection } from "@/lib/guide-sections";
import { messages } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n/lang";

/** Index of a long guide: one row that opens in place. Native `<details>`, so
 *  it works offline and before hydration. The count stays visible while closed
 *  because a folded index is easy to miss. */
export function GuideIndex({ sections, lang }: { sections: GuideSection[]; lang: Lang }) {
  const t = messages(lang).guides;
  return (
    <details className="group rounded-xl bg-surface-2">
      <summary className="flex min-h-[50px] cursor-pointer list-none items-center gap-3 rounded-xl px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick [&::-webkit-details-marker]:hidden">
        <span className="flex-1 text-title font-semibold text-ink">{t.index}</span>
        <span className="text-meta text-ink-2">{t.sections(sections.length)}</span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className="shrink-0 text-ink-2 transition-transform duration-150 group-open:rotate-180 motion-reduce:transition-none"
        />
      </summary>
      <nav aria-label={t.indexNav} className="px-2 pb-2">
        <ul>
          {sections.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className="flex min-h-[44px] items-center rounded-lg px-2 py-2 text-sm leading-snug font-medium text-brick-ink transition-colors duration-150 hover:bg-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick"
              >
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </details>
  );
}
