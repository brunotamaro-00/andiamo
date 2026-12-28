import { Mark } from "@/components/Brand";

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

/** Empty state with the Andiamo hand — the same one closes long lists
 *  (`ListEnd`) and heads the error screen. */
export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center px-4 py-8 text-center">
      <Mark className="w-10" tone="light" />
      <p className="mt-4 text-title-lg font-bold text-ink">{title}</p>
      {description && (
        <p className="mt-1 max-w-[30ch] text-sm leading-relaxed text-ink-2">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** Closes a long list: you reached the end. */
export function ListEnd() {
  return (
    <div className="flex justify-center pt-6" aria-hidden="true">
      <Mark className="w-6 text-border-strong" />
    </div>
  );
}
