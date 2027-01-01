import { en } from "./en";
import { es } from "./es";
import type { Lang } from "./lang";

export type Messages = typeof es;

const MESSAGES: Record<Lang, Messages> = { es, en };

/** Textos de la interfaz. En componentes cliente usá `useT()`. */
export function messages(lang: Lang): Messages {
  return MESSAGES[lang];
}
