"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import { BookOpen, List, MapPin, FileText, Search } from "lucide-react";
import { haptics } from "@/lib/haptics";
import { springNav } from "@/lib/motion";
import { useCurrentStopSlug } from "@/components/CurrentStopContext";

const TABS = [
  {
    href: "/stops",
    label: "Itinerario",
    icon: List,
    // Itinerario owns the whole itinerary section: the list and any stop detail.
    match: (p: string) => p === "/stops" || p.startsWith("/stops/"),
  },
  {
    href: "/hoy",
    label: "Hoy",
    icon: MapPin,
    match: (p: string) => p === "/hoy",
  },
  {
    href: "/guias",
    label: "Guías",
    icon: BookOpen,
    match: (p: string) => p.startsWith("/guias"),
  },
  {
    href: "/search",
    label: "Buscar",
    icon: Search,
    match: (p: string) => p.startsWith("/search"),
  },
  {
    href: "/general",
    label: "General",
    icon: FileText,
    match: (p: string) => p.startsWith("/general"),
  },
] as const;

export function TabBar() {
  const pathname = usePathname();
  const currentStopSlug = useCurrentStopSlug();
  const onStopDetail = pathname.startsWith("/stops/");

  // The current stop's detail belongs to "Hoy"; every other stop detail (and
  // the list) belongs to "Itinerario".
  const currentStopPath = currentStopSlug ? `/stops/${currentStopSlug}` : null;
  const onCurrentStop = onStopDetail && pathname === currentStopPath;

  // Remember the last stop detail visited this session, so returning to the
  // Itinerario tab reopens it instead of the list. Tapping Itinerario while
  // already on a stop detail goes back up to the list.
  //
  // Derived from `pathname` during render, not synced from an effect (that
  // cascaded a second paint — react-hooks/set-state-in-effect) and not a ref
  // (react-hooks/refs forbids reading refs during render, and the href of the
  // Itinerario tab *is* rendered). React's "adjust state when a prop changes"
  // pattern: the update is discarded and re-run before commit, so there is no
  // second visible render.
  const [lastStopPath, setLastStopPath] = useState<string | null>(null);
  if (onStopDetail && lastStopPath !== pathname) setLastStopPath(pathname);

  if (pathname === "/login") return null;

  return (
    // Floats over the content; pages leave room with `pb-tabbar`. The canvas
    // fade keeps rows from showing through between the bar and the edge.
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center bg-linear-to-t from-canvas from-35% to-transparent px-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] pt-8">
      <nav
        aria-label="Navegación principal"
        className="pointer-events-auto w-full max-w-md rounded-full border border-border bg-surface p-1.5 float-shadow"
      >
        <ul className="flex">
          {TABS.map(({ href, label, icon: Icon, match }) => {
            const active =
              href === "/hoy"
                ? pathname === "/hoy" || onCurrentStop
                : href === "/stops"
                  ? match(pathname) && !onCurrentStop
                  : match(pathname);
            // Itinerario reopens the last stop unless we're already on a detail
            // (then it goes up to the list).
            const targetHref =
              href === "/stops" && !onStopDetail
                ? (lastStopPath ?? "/stops")
                : href;
            return (
              <li key={href} className="min-w-11 flex-auto">
                <Link
                  href={targetHref}
                  aria-current={active ? "page" : undefined}
                  onClick={() => { if (!active) haptics.tap(); }}
                  className={[
                    "relative flex h-12 flex-col items-center justify-center gap-1 rounded-full px-1.5",
                    "text-caption font-semibold leading-none tracking-[-0.01em] transition-colors duration-150",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brick/40",
                    active ? "text-brick-ink" : "text-ink-2 hover:text-ink",
                  ].join(" ")}
                >
                  {/* The pill slides from one section to the other */}
                  {active && (
                    <motion.span
                      layoutId="tab-pill"
                      transition={springNav}
                      className="absolute inset-0 rounded-full bg-brick-bg"
                      aria-hidden="true"
                    />
                  )}
                  <Icon
                    size={20}
                    strokeWidth={active ? 2.25 : 1.75}
                    aria-hidden="true"
                    className="relative"
                  />
                  <span className="relative">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
