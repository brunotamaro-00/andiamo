"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useAppPathname, useT } from "@/components/LanguageProvider";

/**
 * Wordmark wrapper: goes to /stops#current. When already on the itinerary,
 * Next soft-nav won't remount HashScroller or fire hashchange — scroll here.
 */
export function BrandLink({ children }: { children: ReactNode }) {
  const pathname = useAppPathname();
  const t = useT();

  function handleClick(e: React.MouseEvent<HTMLAnchorElement>) {
    if (pathname !== "/stops") return;

    e.preventDefault();
    if (window.location.hash !== "#current") {
      window.history.pushState(null, "", "/stops#current");
    }
    const target = document.getElementById("current");
    if (!target) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "center",
    });
  }

  return (
    <Link
      href="/stops#current"
      onClick={handleClick}
      aria-label={t.header.goToItinerary}
      className="flex min-h-[44px] min-w-0 items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick"
    >
      {children}
    </Link>
  );
}
