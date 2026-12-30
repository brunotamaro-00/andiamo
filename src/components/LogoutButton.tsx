"use client";

import { useState, useTransition } from "react";
import { LogOut } from "lucide-react";
import { logout } from "@/app/actions/auth";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { fetchWithTimeout, TIMEOUT_INTERACTIVE_MS } from "@/lib/fetch-timeout";
import { TRIP_DOWNLOADED_KEY } from "@/lib/offline-download";

/** Total budget for the cache wipe. Logging out must never be blocked by the
 *  service worker, and `navigator.serviceWorker.ready` is the trap: it does not
 *  reject, it just never settles while `install` is stuck fetching the shell. So
 *  the 1 s answer timer below — armed only *after* that await — could not save
 *  us, and neither could `.catch()`. "Salir" stayed disabled forever. Bound the
 *  whole thing, not just the reply. */
const WIPE_BUDGET_MS = 2_000;

/** Asks the service worker to drop every cache before the cookie is cleared,
 *  so cached authenticated pages can't be served after logout. */
async function clearSwCaches(): Promise<void> {
  if (!("serviceWorker" in navigator)) return;
  const registration = await navigator.serviceWorker.ready;
  if (!registration.active) return;
  await new Promise<void>((resolve) => {
    const channel = new MessageChannel();
    const done = () => {
      clearTimeout(timer);
      channel.port1.onmessage = null;
      channel.port1.close();
      resolve();
    };
    const timer = setTimeout(done, 1000);
    channel.port1.onmessage = done;
    registration.active!.postMessage({ type: "CLEAR_ALL_CACHES" }, [channel.port2]);
  });
}

/** `clearSwCaches` that always settles, whatever the service worker is doing. */
function clearSwCachesBounded(): Promise<void> {
  return Promise.race([
    clearSwCaches().catch(() => {}),
    new Promise<void>((resolve) => setTimeout(resolve, WIPE_BUDGET_MS)),
  ]);
}

/** Whether the server answers right now. `navigator.onLine` alone is not enough:
 *  a hotel wifi that doesn't route still reports online. HEAD never goes through
 *  the service worker's cache. */
async function serverReachable(): Promise<boolean> {
  if (!navigator.onLine) return false;
  try {
    await fetchWithTimeout("/login", { method: "HEAD", cache: "no-store" }, TIMEOUT_INTERACTIVE_MS);
    return true;
  } catch {
    return false;
  }
}

/** "Salir", with its confirmation. Leaving wipes the downloaded trip, so it asks
 *  first and says so — and without a connection it does nothing at all: the wipe
 *  would go through and the logout wouldn't, leaving you with an empty app and
 *  no way to load it again. Lives in the person sheet and in /general, never in
 *  the header, where it was one stray tap away on every screen. */
export function LogoutButton({ className }: { className?: string }) {
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const leave = () =>
    startTransition(async () => {
      setError(null);
      if (!(await serverReachable())) {
        setError("Sin conexión no se puede salir. No se borró nada.");
        return;
      }
      await clearSwCachesBounded();
      try {
        localStorage.removeItem(TRIP_DOWNLOADED_KEY);
      } catch {
        /* storage blocked: nothing was saved there either */
      }
      await logout();
    });

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        className={className}
        onClick={() => {
          setError(null);
          setAsking(true);
        }}
      >
        <LogOut size={16} strokeWidth={2} aria-hidden="true" />
        Salir
      </Button>

      {asking && (
        <ConfirmDialog
          title="¿Salir de Andiamo?"
          message="Se borra el viaje descargado en este dispositivo. Para leerlo sin conexión vas a tener que descargarlo de nuevo."
          confirmLabel="Salir"
          busy={isPending}
          error={error}
          onConfirm={leave}
          onClose={() => setAsking(false)}
        />
      )}
    </>
  );
}
