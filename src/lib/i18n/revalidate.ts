import { revalidatePath } from "next/cache";
import { LANGS } from "./lang";

/** `revalidatePath` para rutas de la app. Con rewrites hay que pasarle la ruta
 *  de destino (`/es/stops`), no la que muestra el navegador. Con un patrón
 *  (`/stops/[slug]`) alcanza una llamada: cubre todos los idiomas. */
export function revalidateApp(path: string, type?: "page" | "layout"): void {
  if (type) {
    revalidatePath(`/[lang]${path}`, type);
    return;
  }
  for (const lang of LANGS) revalidatePath(`/${lang}${path}`);
}
