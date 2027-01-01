"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, X } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useDragControls,
  useReducedMotion,
} from "motion/react";
import { IconButton } from "./IconButton";
import { easeSmooth, springSheet } from "@/lib/motion";
import { useT } from "@/components/LanguageProvider";

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/* Hydration flag: false on the server snapshot, true on the client */
const subscribeNoop = () => () => {};
const getTrue = () => true;
const getFalse = () => false;

/* Bottom-sheet below the sm breakpoint, centered dialog above it */
const SHEET_QUERY = "(max-width: 639px)";
function subscribeSheet(cb: () => void) {
  const mq = window.matchMedia(SHEET_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/* Scroll lock, reference-counted across nested modals.
 *
 * The lock used to be per-instance and its cleanup released unconditionally.
 * EditStopPanel mounts ConfirmDialog (a second Modal) *inside* the still-open
 * edit sheet, so cancelling the delete handed scrolling and interactivity back
 * to the page behind a sheet that was still covering it. */
let scrollLockDepth = 0;
let restoreScrollY = 0;
let restorePath = "";

/** Open modals, innermost last — so only the top one answers Escape. */
const modalStack: string[] = [];

function acquireScrollLock(): () => void {
  const scrollRoot = document.getElementById("scroll-root");
  if (!scrollRoot) return () => {};

  if (scrollLockDepth === 0) {
    restoreScrollY = scrollRoot.scrollTop;
    restorePath = window.location.pathname;
    scrollRoot.style.overflow = "hidden";
    scrollRoot.setAttribute("inert", "");
  }
  scrollLockDepth += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    scrollLockDepth -= 1;
    if (scrollLockDepth > 0) return;
    scrollRoot.style.overflow = "";
    // A sheet that ends in a redirect (creating a city) unmounts on the new
    // page: that one opens at the top, not where the list was.
    scrollRoot.scrollTop = window.location.pathname === restorePath ? restoreScrollY : 0;
    scrollRoot.removeAttribute("inert");
  };
}

interface ModalProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  /** Blocks every close path (drag, Escape, backdrop, X) while a mutation is in flight. */
  locked?: boolean;
  /** When set, the header grows a back chevron — for sheets that swap their body
   *  between steps (city form ⇄ position picker) instead of stacking a second modal. */
  onBack?: () => void;
}

export function Modal({ title, onClose, children, locked = false, onBack }: ModalProps) {
  const t = useT();
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  // Consumers mount/unmount the modal conditionally; the internal flag lets the
  // exit animation finish before onClose() unmounts us (AnimatePresence).
  const [open, setOpen] = useState(true);
  const dragControls = useDragControls();
  const reduced = useReducedMotion();
  // Portal requires the DOM — only mount client-side
  const mounted = useSyncExternalStore(subscribeNoop, getTrue, getFalse);
  const isSheet = useSyncExternalStore(
    subscribeSheet,
    () => window.matchMedia(SHEET_QUERY).matches,
    () => false,
  );

  const lockedRef = useRef(locked);
  useEffect(() => {
    lockedRef.current = locked;
  }, [locked]);

  function requestClose() {
    if (lockedRef.current) return;
    setOpen(false);
  }

  /* Focus first focusable element + iOS-safe scroll-lock + inert background.
     Safe to inert #scroll-root because the modal is rendered outside it via portal.
     On close, focus goes back to the opener — after the release, because an
     element inside an inert tree can't take focus. */
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    if (panel) {
      // Honor autoFocus first; otherwise focus the body's first focusable —
      // the panel-wide query would land on the header's close button.
      const target =
        panel.querySelector<HTMLElement>("[autofocus]") ??
        bodyRef.current?.querySelector<HTMLElement>(FOCUSABLE) ??
        panel.querySelector<HTMLElement>(FOCUSABLE);
      target?.focus();
    }
    const releaseLock = acquireScrollLock();
    modalStack.push(titleId);
    return () => {
      releaseLock();
      opener?.focus({ preventScroll: true });
      const at = modalStack.lastIndexOf(titleId);
      if (at !== -1) modalStack.splice(at, 1);
    };
  }, [titleId]);

  /* Escape to close + focus trap */
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        // Both instances of a nested pair listen on `document`, so one Escape
        // used to close the ConfirmDialog *and* the sheet behind it.
        if (modalStack.at(-1) !== titleId) return;
        requestClose();
        return;
      }
      if (e.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const elements = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (elements.length === 0) return;
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [titleId]);

  const content = (
    <AnimatePresence onExitComplete={onClose}>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: reduced ? { duration: 0 } : { duration: 0.15 } }}
          transition={reduced ? { duration: 0 } : { duration: 0.18 }}
          className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center bg-ink/45 pb-(--kb) sm:px-4"
          onMouseDown={(e) => { if (e.target === e.currentTarget) requestClose(); }}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={isSheet ? { y: "100%" } : { opacity: 0, scale: 0.96, y: 8 }}
            animate={isSheet ? { y: 0 } : { opacity: 1, scale: 1, y: 0 }}
            // Close faster than open (--duration-quick): the user already
            // decided to leave — a springy exit would feel like friction.
            exit={
              isSheet
                ? { y: "100%", transition: reduced ? { duration: 0 } : { duration: 0.15, ease: easeSmooth } }
                : { opacity: 0, scale: 0.97, y: 8, transition: reduced ? { duration: 0 } : { duration: 0.15, ease: easeSmooth } }
            }
            transition={reduced ? { duration: 0 } : springSheet}
            // Drag-to-dismiss: mobile sheet only. The drag listens on the
            // handle+header zone (dragControls), never the scrollable body.
            drag={isSheet && !locked ? "y" : false}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.55 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 110 || info.velocity.y > 700) requestClose();
            }}
            className="w-full max-w-lg sm:max-w-md overflow-hidden bg-surface rounded-t-3xl sm:rounded-3xl max-h-[calc(92dvh-var(--kb))] flex flex-col"
            onMouseDown={(e) => e.stopPropagation()}
          >
            {/* Drag zone: handle + header (mobile) */}
            <div
              className="shrink-0 sm:touch-auto touch-none"
              onPointerDown={(e) => {
                if (isSheet && !locked) dragControls.start(e);
              }}
            >
              <div className="flex justify-center pt-2.5 sm:hidden" aria-hidden="true">
                <div className="h-1.5 w-10 rounded-full bg-border" />
              </div>
              <div className="flex items-center justify-between px-5 pt-2 sm:pt-4 pb-2">
                <div className="flex items-center gap-1 min-w-0">
                  {onBack && (
                    <IconButton
                      label={t.common.back}
                      icon={ChevronLeft}
                      onClick={onBack}
                      disabled={locked}
                      className="-ml-3 shrink-0"
                    />
                  )}
                  <h3 id={titleId} className="font-display text-title-xl uppercase text-ink truncate">
                    {title}
                  </h3>
                </div>
                <IconButton label={t.common.close} icon={X} iconSize={20} onClick={requestClose} className="-mr-3" />
              </div>
            </div>
            {/* Scrollable body */}
            <div ref={bodyRef} className="px-5 pt-1 pb-(--sheet-pb) [--sheet-pb:max(1.25rem,env(safe-area-inset-bottom))] overflow-y-auto overscroll-contain scroll-pb-24 space-y-4 flex-1">
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // Render into #modal-root (outside #scroll-root and body flex flow)
  // so inert on #scroll-root doesn't block modal interaction.
  if (!mounted) return null;
  const portalTarget = document.getElementById("modal-root") ?? document.body;
  return createPortal(content, portalTarget);
}

/** Footer of a sheet with its main action. It sticks to the bottom edge, so
 *  Guardar stays in view however long the form is, also with the phone keyboard
 *  open (`--kb`). Must be the last child of the form, and the form the last
 *  child of the sheet: it paints over the body's bottom padding. */
export function SaveBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky bottom-[calc(-1*var(--sheet-pb))] z-10 -mx-5 -mb-(--sheet-pb) flex gap-2 bg-surface px-5 pb-(--sheet-pb) pt-3">
      {children}
    </div>
  );
}
