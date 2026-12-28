/** Card chrome without padding — the single source of the card look. Use it
 *  directly on `<Link>` cards or `divide-y` list cards that own their inner
 *  spacing; `<Card>` below adds the default `p-4`. Never re-type the string. */
export const cardClass = "bg-surface rounded-xl border border-border card-shadow";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export function Card({ children, className, hover = false }: CardProps) {
  return (
    <div
      className={[
        cardClass,
        "p-4",
        hover && "card-hover hover:card-shadow-lg",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </div>
  );
}

interface SectionHeaderProps {
  title: string;
  count?: number | string;
  action?: React.ReactNode;
  className?: string;
}

/** Title of a card or page section: bold, normal case. `count` sits quietly
 *  beside it; `action` (or any trailing node) goes to the right. */
export function SectionHeader({ title, count, action, className = "mb-2" }: SectionHeaderProps) {
  return (
    <div className={`flex min-h-[44px] items-center justify-between gap-3 -mt-1.5 ${className}`}>
      <h2 className="min-w-0 truncate text-title-lg font-bold text-ink">
        {title}
        {count !== undefined && (
          <span className="ml-2 text-meta font-medium text-ink-3 font-tabular">{count}</span>
        )}
      </h2>
      {action && <div className="-mr-2 flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  );
}
