"use client";

import { useId } from "react";
import { ChevronDown } from "lucide-react";

/** A part of a form that almost never changes: closed, it is one row with its
 *  summary; tapping it opens the fields in place. `inert` keeps the closed
 *  fields out of the tab order and away from screen readers. The state lives in
 *  the parent so it survives a trip to another step of the same sheet. */
export function Fold({
  label,
  summary,
  open,
  onToggle,
  children,
}: {
  label: string;
  summary: React.ReactNode;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        className="flex min-h-[56px] w-full items-center gap-3 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick/40"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-ink">{label}</span>
          {!open && <span className="mt-0.5 block text-meta text-ink-2">{summary}</span>}
        </span>
        <ChevronDown
          size={18}
          strokeWidth={2}
          aria-hidden="true"
          className={`shrink-0 text-ink-3 transition-transform duration-150 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div id={id} className="fold" data-open={open} inert={!open}>
        <div>
          {/* Padding gives the focus rings room inside the clipped box. */}
          <div className="space-y-3 p-1 -mx-1">{children}</div>
        </div>
      </div>
    </div>
  );
}
