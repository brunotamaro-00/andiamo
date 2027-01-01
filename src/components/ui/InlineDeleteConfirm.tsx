"use client";

import { Check, X } from "lucide-react";
import { rowActionBtn } from "./row-action";
import { useT } from "@/components/LanguageProvider";

interface InlineDeleteConfirmProps {
  label: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** "¿Borrar? ✓ ✗" inline confirmation — replaces the three-panel duplicated pattern. */
export function InlineDeleteConfirm({ label, onConfirm, onCancel }: InlineDeleteConfirmProps) {
  const t = useT();
  return (
    <div className="flex items-center gap-1 shrink-0">
      {/* Hidden on ultra-narrow screens to avoid horizontal overflow — the
          buttons keep their aria-labels */}
      <span className="hidden min-[360px]:inline text-sm font-medium text-danger mr-1 whitespace-nowrap">{t.inlineDelete.ask}</span>
      <button
        onClick={onConfirm}
        aria-label={t.inlineDelete.confirm(label)}
        className={`${rowActionBtn} text-danger hover:bg-danger-bg`}
      >
        <Check size={16} aria-hidden="true" />
      </button>
      <button
        onClick={onCancel}
        aria-label={t.inlineDelete.cancel}
        className={`${rowActionBtn} text-ink-2 hover:bg-surface-2`}
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
