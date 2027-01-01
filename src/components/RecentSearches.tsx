"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getRecentSearches } from "@/lib/recent-searches";
import { useT } from "@/components/LanguageProvider";

/** Chips with the last searches, shown on /search's empty state. Reads
 *  localStorage after mount (SSR renders nothing) — en viaje se repiten
 *  siempre las mismas búsquedas. */
export function RecentSearches() {
  const t = useT();
  const [recents, setRecents] = useState<string[]>([]);

  useEffect(() => {
    // Deferred a frame: SSR and hydration both render the empty state first.
    const id = requestAnimationFrame(() => setRecents(getRecentSearches()));
    return () => cancelAnimationFrame(id);
  }, []);

  if (recents.length === 0) return null;

  return (
    <div className="animate-fade-in">
      <h2 className="mb-2 text-title-lg font-bold text-ink">
        {t.search.recent}
      </h2>
      <div className="flex flex-wrap gap-1.5">
        {recents.map((q) => (
          <Link
            key={q}
            href={`/search?q=${encodeURIComponent(q)}`}
            className="inline-flex items-center min-h-[44px] px-3.5 rounded-full border border-border bg-surface text-sm text-ink-2 hover:border-border-strong hover:text-ink transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick"
          >
            {q}
          </Link>
        ))}
      </div>
    </div>
  );
}
