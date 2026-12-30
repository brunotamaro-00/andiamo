import type { ReactNode } from "react";
import { BrandLink } from "@/components/BrandLink";
import { Wordmark } from "@/components/Brand";
import { StickyHeader } from "@/components/StickyHeader";

interface PageHeaderProps {
  /** Quiet section name beside the wordmark. Omit when a page needs no context line. */
  subtitle?: string;
  /** Actions on the right (PersonSwitcher). "Salir" is not one of them: it lives
   *  in the person sheet and in /general. Kept as a slot rather than reading cookies here:
   *  /guias renders this header and must stay SSG. */
  actions?: ReactNode;
}

/**
 * Standardized top bar for every screen, in one line: Andiamo wordmark +
 * section name on the left, optional actions on the right.
 * Intra-section back navigation (e.g. guides hierarchy) lives in the page body,
 * never here — the TabBar already handles top-level navigation.
 *
 * The wordmark links to /stops#current so the itinerary opens scrolled to
 * today's stop (see HashScroller on the stops page). No cookies/DB here —
 * /guias must stay SSG.
 */
export function PageHeader({ subtitle, actions }: PageHeaderProps) {
  return (
    <StickyHeader>
      <div className="max-w-lg lg:max-w-4xl mx-auto flex items-center justify-between gap-2">
        <BrandLink>
          <Wordmark size="sm" />
          {subtitle && (
            <span className="ml-2.5 min-w-0 truncate border-l border-border-strong pl-2.5 text-sm font-medium text-ink-2 max-[22.4rem]:hidden">
              {subtitle}
            </span>
          )}
        </BrandLink>
        {actions && <div className="flex items-center gap-1 shrink-0">{actions}</div>}
      </div>
    </StickyHeader>
  );
}
