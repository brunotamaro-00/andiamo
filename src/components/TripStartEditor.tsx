"use client";

import { useRef, useState, useTransition } from "react";
import { CalendarDays, Loader2 } from "lucide-react";
import { setTripStart } from "@/app/actions/stops";
import { haptics } from "@/lib/haptics";
import { useToast } from "@/components/ui/Toast";
import { useLang, useT } from "@/components/LanguageProvider";
import { DATE_LOCALE, type Lang } from "@/lib/i18n/lang";

interface Props {
  value: string; // YYYY-MM-DD or "" — the Setting, the trip's only date input
  fallbackValue?: string; // YYYY-MM-DD — first stop's arrivalDate, for display before the Setting exists
}

function formatDisplay(dateStr: string, lang: Lang): string {
  return new Date(`${dateStr}T00:00:00.000Z`).toLocaleDateString(DATE_LOCALE[lang], {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * The trip's single date input, in the app's own type.
 *
 * `<input type="date">` paints its value with the platform's own font and
 * format ("05/08/2026" plus a system calendar glyph), which read as a foreign
 * control dropped into the itinerary. The input is still here — it's the only
 * way to get the OS date picker, which is the right picker on a phone — but it
 * sits transparent over the row, so what you see is Andiamo's date and what you
 * tap is the native wheel. Picking a date saves straight away: there was never
 * a confirmation step here anyway, since the recalculation is immediate.
 */
export function TripStartEditor({ value, fallbackValue = "" }: Props) {
  const t = useT();
  const lang = useLang();
  const displayValue = value || fallbackValue;
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  function handleSubmit(formData: FormData) {
    if (!formData.get("tripStartDate")) return;
    setError(null);
    startTransition(async () => {
      try {
        const result = await setTripStart(formData);
        if (result?.error) { setError(result.error); return; }
        haptics.success();
        toast(t.tripStart.saved);
      } catch {
        haptics.error();
        setError(t.tripStart.error);
      }
    });
  }

  return (
    <form ref={formRef} action={handleSubmit}>
      <div
        className={[
          "relative flex items-center min-h-[50px] gap-3 rounded-xl border bg-surface px-4 py-2.5 transition-colors duration-150",
          "focus-within:border-brick focus-within:ring-2 focus-within:ring-brick",
          error ? "border-danger/50" : "border-border hover:border-border-strong",
        ].join(" ")}
      >
        <span className="label-text text-ink-3 shrink-0">
          {t.tripStart.label}
        </span>
        <span
          className={`flex-1 truncate text-right text-sm font-semibold ${
            displayValue ? "text-ink" : "text-ink-3"
          }`}
          aria-hidden="true"
        >
          {displayValue ? formatDisplay(displayValue, lang) : t.tripStart.pick}
        </span>
        {isPending ? (
          <Loader2
            size={16}
            aria-hidden="true"
            className="shrink-0 animate-spin text-brick"
          />
        ) : (
          <CalendarDays
            size={16}
            aria-hidden="true"
            className="shrink-0 text-ink-3"
          />
        )}
        {/* Transparent, but a real input: it keeps the OS picker, the keyboard
            path and the accessible name. `sr-only` would remove the hit area. */}
        <input
          type="date"
          name="tripStartDate"
          defaultValue={displayValue}
          disabled={isPending}
          aria-label={t.tripStart.label}
          onChange={() => formRef.current?.requestSubmit()}
          className="absolute inset-0 h-full w-full cursor-pointer rounded-xl opacity-0 focus:outline-none disabled:cursor-wait"
        />
      </div>
      {error && (
        <p className="mt-1.5 text-caption font-medium text-danger" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
