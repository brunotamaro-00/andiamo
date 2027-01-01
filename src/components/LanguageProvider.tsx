"use client";

import { createContext, useContext, useEffect } from "react";
import { usePathname } from "next/navigation";
import { messages, type Messages } from "@/lib/i18n";
import { LANG_STORAGE_KEY, splitLang, type Lang } from "@/lib/i18n/lang";

const LanguageContext = createContext<Lang>("es");

/** Idioma para los componentes cliente. Lo monta el layout con el param `[lang]`;
 *  los Server Components reciben `lang` por props. */
export function LanguageProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      /* storage bloqueado: offline.html cae al español */
    }
  }, [lang]);
  return <LanguageContext.Provider value={lang}>{children}</LanguageContext.Provider>;
}

export function useLang(): Lang {
  return useContext(LanguageContext);
}

export function useT(): Messages {
  return messages(useContext(LanguageContext));
}

/** El pathname que ve la persona. Al prerenderizar, `usePathname()` devuelve la
 *  ruta interna (`/en/guias`) y en el navegador la pública (`/guias`): sin esto
 *  la TabBar hidrata distinto. Usalo siempre en lugar de `usePathname()`. */
export function useAppPathname(): string {
  return splitLang(usePathname()).path;
}
