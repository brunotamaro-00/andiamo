import { cookies, headers } from "next/headers";
import { COUNTRY_HEADER, LANG_COOKIE, pickLang, type Lang } from "./lang";

/** Idioma del request, con la misma regla que el proxy. Para Server Actions y
 *  route handlers, que no reciben el param `[lang]`. Las páginas usan su param:
 *  leer cookies acá volvería dinámica a /guias. */
export async function requestLang(): Promise<Lang> {
  const [store, h] = await Promise.all([cookies(), headers()]);
  return pickLang({
    cookie: store.get(LANG_COOKIE)?.value,
    country: h.get(COUNTRY_HEADER),
    acceptLanguage: h.get("accept-language"),
  });
}
