"use client";

import { TRIP_DOWNLOADED_KEY } from "@/lib/offline-download";
import { LANG_COOKIE, LANG_MAX_AGE, type Lang } from "./lang";

/** Borra del caché offline las páginas ya pintadas en el idioma anterior. Los
 *  chunks, offline.html y los archivos descargados no tienen idioma y quedan.
 *  Sin esto, con la red lenta el service worker devolvería la copia vieja y
 *  parecería que el cambio no anduvo. */
async function dropCachedPages(): Promise<void> {
  if (!("caches" in window)) return;
  for (const name of await caches.keys()) {
    if (name.startsWith("andiamo-trip-")) await caches.delete(name);
    if (!name.startsWith("andiamo-shell-")) continue;
    const cache = await caches.open(name);
    for (const request of await cache.keys()) {
      const { pathname } = new URL(request.url);
      if (!pathname.startsWith("/_next/") && pathname !== "/offline.html") {
        await cache.delete(request);
      }
    }
  }
}

/** Guarda la elección y recarga: el idioma lo resuelve el proxy, así que hace
 *  falta pedir la página de nuevo. */
export async function switchLang(lang: Lang): Promise<void> {
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=${LANG_MAX_AGE}; samesite=lax`;
  try {
    await dropCachedPages();
    // Las páginas descargadas se fueron: /general tiene que ofrecerlas de nuevo.
    localStorage.removeItem(TRIP_DOWNLOADED_KEY);
  } catch {
    /* sin caché o sin storage no hay nada que limpiar */
  }
  window.location.reload();
}
