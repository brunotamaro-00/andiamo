import { notFound } from "next/navigation";

/** Una URL que no existe. El root layout vive en `[lang]`, así que sin esta ruta
 *  Next respondería con su propio 404, sin marca, idioma ni salida. */
export default function UnknownPage() {
  notFound();
}
