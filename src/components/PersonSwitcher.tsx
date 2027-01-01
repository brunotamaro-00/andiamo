"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { setPerson } from "@/app/actions/person";
import { PEOPLE, personLabel, type Person } from "@/lib/person";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { LogoutButton } from "@/components/LogoutButton";
import { Modal } from "@/components/ui/Modal";
import { MutationErrorBanner } from "@/components/ui/MutationErrorBanner";
import { useT } from "@/components/LanguageProvider";

/** "Ya preguntamos en esta pestaña". sessionStorage y no un ref: cada navegación
 *  remonta el componente, así que sin esto el prompt reaparecería al volver a la
 *  lista. Se marca al cerrarlo, no al abrirlo — si el visitante se fue de la
 *  pantalla sin contestar, la pregunta sigue pendiente. */
const ASKED_KEY = "andiamo_person_asked";

/* El estado inicial no puede leer sessionStorage (no existe en el server), así
 * que el prompt se decide recién con la app hidratada. Derivado en el render, no en un efecto: un setState sincrónico en
 * useEffect encadena renders (y lo prohíbe react-hooks/set-state-in-effect). */
const subscribeNoop = () => () => {};
const getTrue = () => true;
const getFalse = () => false;

function alreadyAsked(): boolean {
  try {
    return sessionStorage.getItem(ASKED_KEY) === "1";
  } catch {
    // Safari en modo privado tira al tocar el storage. Sin memoria preferimos no
    // insistir: sin elegir se ve como Bruno, no queda nada a medio llenar.
    return true;
  }
}

function markAsked() {
  try {
    sessionStorage.setItem(ASKED_KEY, "1");
  } catch {
    /* idem */
  }
}

/** Cada cuánto se empuja a React mientras la pantalla nueva no aparece, y cuándo
 *  se deja de esperar y se recarga. */
const NUDGE_MS = 150;
const GIVE_UP_MS = 5_000;

interface Props {
  person: Person;
  /** Abre el modal solo/solita la primera vez de la sesión. Lo pasa `/stops`
   *  cuando no hay cookie `trip_person` — el login ya no pregunta quién sos, así
   *  que la pregunta se hace acá, una vez, con la app ya a la vista. */
  promptWhenUnset?: boolean;
}

/** Header chip showing who is viewing the expenses, with a sheet to switch. The
 *  sheet also holds the language and "Salir", the same as in Spitwise.
 *  Only the Spitwise spend surfaces read this — everything else is shared. */
export function PersonSwitcher({ person, promptWhenUnset = false }: Props) {
  const t = useT();
  const hydrated = useSyncExternalStore(subscribeNoop, getTrue, getFalse);
  const [open, setOpen] = useState(false);
  const [promptAnswered, setPromptAnswered] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** A quién se está cambiando. `saved` = el servidor ya contestó y solo falta que
   *  la página nueva llegue a la pantalla. */
  const [target, setTarget] = useState<Person | null>(null);
  const [saved, setSaved] = useState(false);
  const busy = target !== null;

  const prompting = promptWhenUnset && hydrated && !promptAnswered && !alreadyAsked();

  // La hoja se cierra recién cuando `person` (que viene de la página) ya es la
  // elegida: nunca queda a la vista la pantalla de la otra persona.
  if (saved && person === target) {
    setSaved(false);
    setTarget(null);
    setPromptAnswered(true);
    setOpen(false);
  }

  /* El React que trae Next 16.2.6 a veces deja retenida la página que devuelve una
   * Server Action: los datos llegaron, pero no se pintan hasta que otra cosa
   * actualiza la pantalla (1 de cada 3 cambios, medido). Editar una parada o una
   * nota no lo sufre porque su aviso ya provoca esa actualización; acá no hay
   * aviso, así que se provoca a mano. Si al actualizar Next deja de hacer falta,
   * este efecto se puede sacar. */
  const [, nudge] = useState(0);
  useEffect(() => {
    if (!saved) return;
    const interval = setInterval(() => nudge((n) => n + 1), NUDGE_MS);
    const giveUp = setTimeout(() => window.location.reload(), GIVE_UP_MS);
    return () => {
      clearInterval(interval);
      clearTimeout(giveUp);
    };
  }, [saved]);

  const close = () => {
    if (prompting) {
      markAsked();
      setPromptAnswered(true);
    }
    setOpen(false);
  };

  const choose = async (value: Person) => {
    // Sin elegir, la vista por defecto igual hay que guardarla: es la respuesta.
    if (value === person && !prompting) {
      close();
      return;
    }
    setError(null);
    setOpen(true); // markAsked() apaga la pregunta inicial; la hoja sigue hasta el final
    setTarget(value);
    try {
      // setPerson resolves { error } instead of throwing — keep the sheet open
      // and surface it rather than reporting a switch that never happened.
      const result = await setPerson(value);
      if (result?.error) {
        setError(result.error);
        setTarget(null);
        return;
      }
      markAsked();
      setSaved(true);
    } catch {
      setError(t.person.switchError);
      setTarget(null);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t.person.trigger(personLabel(person))}
        className="group flex min-h-[44px] items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick"
      >
        <span className="rounded-full bg-surface-2 px-3 py-1.5 text-meta font-semibold text-ink transition-colors duration-150 group-hover:bg-border">
          {personLabel(person)}
        </span>
      </button>

      {(open || prompting) && (
        <Modal title={t.person.title} onClose={close} locked={busy}>
          <p className="text-sm text-ink-2 mb-4">
            {t.person.body}
          </p>
          <MutationErrorBanner message={error} />
          <div className="space-y-2">
            {PEOPLE.map((p, i) => {
              const active = person === p;
              return (
                <button
                  key={p}
                  type="button"
                  autoFocus={i === 0}
                  disabled={busy}
                  onClick={() => void choose(p)}
                  className={`w-full text-left min-h-[56px] px-4 py-3 rounded-2xl transition-colors duration-150 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick ${
                    active
                      ? "bg-brick-bg"
                      : "bg-surface-2 hover:bg-border"
                  }`}
                >
                  <span
                    className={`block text-base font-bold ${
                      active ? "text-brick-ink" : "text-ink"
                    }`}
                  >
                    {personLabel(p)}
                  </span>
                  <span className="block text-meta text-ink-2 mt-0.5">{t.person.hintOne}</span>
                </button>
              );
            })}
          </div>
          {/* En la pregunta del primer ingreso no van: recién estás entrando. */}
          {!prompting && (
            <div className="mt-2">
              <LanguageSwitch className="w-full" disabled={busy} />
              <LogoutButton className="w-full" />
            </div>
          )}
        </Modal>
      )}
    </>
  );
}
