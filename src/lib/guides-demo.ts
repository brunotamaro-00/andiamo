/** Placeholder guide content for the public demo (demo.andiamo.lat).
 *
 *  The real corpus in content/guides/ is personal research, so the demo shows
 *  the *structure* instead: same countries, guides, cities, day trips and doc
 *  titles, but every doc renders a short standard template picked by doc kind —
 *  identical for every city, only the place name interpolated. The point is
 *  that a visitor understands what was kept in each file.
 *
 *  Pure module (no fs, no cookies): the guide routes are SSG and must stay so.
 *  Gated by IS_DEMO at the call sites — /guias/[guide]/[doc] and the Spitwise
 *  export, the only two paths that read the markdown. */

import { docKind } from "./guide-types";
import type { Lang } from "./i18n/lang";
import { placeInSentence } from "./i18n/places-en";

interface Template {
  /** Noun phrase completing "esta página tiene …" in the notice line; ends
   *  with the preposition that introduces the place ("de" / "en" / "desde"). */
  lead: string;
  sections: [string, string[]][];
}

const TEMPLATES_ES: Record<string, Template> = {
  actividades: {
    lead: "la lista de qué ver y hacer en",
    sections: [
      ["Imperdibles", ["Los tres o cuatro lugares que justifican la parada.", "Horarios, precio y si conviene sacar entrada online."]],
      ["Si sobra tiempo", ["Museos, barrios y miradores de segunda vuelta."]],
      ["Notas", ["Qué cierra los lunes, qué se llena de gente y a qué hora."]],
    ],
  },
  nightlife: {
    lead: "la guía de salidas de noche en",
    sections: [
      ["Zonas", ["En qué barrios se sale y cuál va con nosotros."]],
      ["Bares", ["Lugares concretos, qué se toma y cuánto sale."]],
      ["Notas", ["Hasta qué hora hay transporte de vuelta."]],
    ],
  },
  gastronomia: {
    lead: "la guía de comida de",
    sections: [
      ["Qué probar", ["Los platos locales que no se comen en otro lado."]],
      ["Dónde", ["Restaurantes y mercados anotados, con rango de precio."]],
      ["Notas", ["Horarios de cocina, reservas y trampas para turistas."]],
    ],
  },
  alojamiento: {
    lead: "las notas de alojamiento en",
    sections: [
      ["Dónde conviene dormir", ["Qué barrio queda bien conectado y por qué."]],
      ["Opciones", ["Las alternativas comparadas antes de reservar."]],
      ["Notas", ["Check-in, depósitos de valijas y traslado desde la estación."]],
    ],
  },
  transporte: {
    lead: "la guía de transporte de",
    sections: [
      ["Llegada", ["Cómo se entra a la ciudad y desde dónde."]],
      ["Moverse", ["Transporte urbano, abonos y qué conviene caminar."]],
      ["Salida", ["La conexión hacia la próxima parada."]],
    ],
  },
  "desvios-cercanos": {
    lead: "las escapadas cerca de",
    sections: [
      ["Opciones", ["Pueblos y paisajes a menos de un par de horas."]],
      ["Cómo llegar", ["Tren o bus, duración y frecuencia."]],
      ["Notas", ["Cuál vale un día entero y cuál media mañana."]],
    ],
  },
  "contexto-historico": {
    lead: "el contexto histórico de",
    sections: [
      ["La línea de tiempo", ["De la fundación a hoy, en los hitos que se ven caminando."]],
      ["Por qué importa", ["Qué explica la forma de la ciudad y sus edificios."]],
      ["Para leer antes", ["Libros, películas y museos que ordenan el resto."]],
    ],
  },
  costumbres: {
    lead: "las costumbres locales de",
    sections: [
      ["Del día a día", ["Horarios de comida, propinas y formas de saludar."]],
      ["Qué no hacer", ["Los detalles que delatan al turista despistado."]],
      ["Notas", ["Feriados y días en que cierra todo."]],
    ],
  },
  "frases-utiles": {
    lead: "las frases útiles de",
    sections: [
      ["Lo básico", ["Saludos, por favor y gracias, con la pronunciación."]],
      ["En el restaurante", ["Pedir, preguntar el precio y pagar."]],
      ["Emergencias", ["Farmacia, médico y pedir ayuda."]],
    ],
  },
  trekkings: {
    lead: "los trekkings de",
    sections: [
      ["Las caminatas", ["Distancia, desnivel y cuántas horas lleva cada una."]],
      ["Cómo llegar", ["Bus o auto hasta el inicio del sendero."]],
      ["Notas", ["Temporada, refugios y qué llevar en la mochila."]],
    ],
  },
};

const DAY_TRIP_ES: Template = {
  lead: "la excursión desde",
  sections: [
    ["El plan", ["Cuánto lleva ir y volver, y a qué hora conviene salir."]],
    ["Qué ver", ["Los dos o tres puntos que hacen que valga el viaje."]],
    ["Notas", ["Tickets, última vuelta y qué comer en el camino."]],
  ],
};

const GENERIC_ES: Template = {
  lead: "el documento completo de",
  sections: [
    ["Qué guardábamos acá", ["Notas, links y decisiones tomadas sobre este tema."]],
    ["Notas", ["Lo que había que tener a mano el día de la visita."]],
  ],
};

const TEMPLATES_EN: Record<string, Template> = {
  actividades: {
    lead: "our list of things to see and do in",
    sections: [
      ["Don't miss", ["The three or four places that make the stop worth it.", "Hours, prices, and whether to buy tickets online."]],
      ["If there's time", ["Museums, neighborhoods, and viewpoints for a second look."]],
      ["Notes", ["What closes on Mondays, what gets crowded, and when."]],
    ],
  },
  nightlife: {
    lead: "our guide to going out in",
    sections: [
      ["Areas", ["Where people go out, and which neighborhood is our style."]],
      ["Bars", ["Specific places, what to drink, and what it costs."]],
      ["Notes", ["How late public transit runs for the trip back."]],
    ],
  },
  gastronomia: {
    lead: "our guide to eating in",
    sections: [
      ["What to try", ["The local dishes you won't find anywhere else."]],
      ["Where", ["Restaurants and markets we saved, with price ranges."]],
      ["Notes", ["Kitchen hours, reservations, and tourist traps."]],
    ],
  },
  alojamiento: {
    lead: "our notes on where to stay in",
    sections: [
      ["Best area to stay", ["Which neighborhood is well connected, and why."]],
      ["Options", ["The places we compared before booking."]],
      ["Notes", ["Check-in, luggage storage, and getting there from the station."]],
    ],
  },
  transporte: {
    lead: "our guide to getting around",
    sections: [
      ["Getting there", ["How to get into the city, and from where."]],
      ["Getting around", ["Public transit, passes, and what's better on foot."]],
      ["Moving on", ["The connection to the next stop."]],
    ],
  },
  "desvios-cercanos": {
    lead: "the best side trips near",
    sections: [
      ["Options", ["Towns and scenery within a couple of hours."]],
      ["Getting there", ["Train or bus, how long it takes, and how often it runs."]],
      ["Notes", ["Which one deserves a full day and which just a morning."]],
    ],
  },
  "contexto-historico": {
    lead: "a short history of",
    sections: [
      ["Timeline", ["From its founding to today, through the landmarks you walk past."]],
      ["Why it matters", ["What explains the shape of the city and its buildings."]],
      ["Before you go", ["Books, movies, and museums that tie it all together."]],
    ],
  },
  costumbres: {
    lead: "the local customs of",
    sections: [
      ["Day to day", ["Mealtimes, tipping, and how people say hello."]],
      ["What not to do", ["The little things that give away a clueless tourist."]],
      ["Notes", ["Holidays and days when everything is closed."]],
    ],
  },
  "frases-utiles": {
    lead: "useful phrases for",
    sections: [
      ["The basics", ["Hello, please, and thank you, with pronunciation."]],
      ["At a restaurant", ["Ordering, asking for prices, and paying."]],
      ["Emergencies", ["Pharmacy, doctor, and asking for help."]],
    ],
  },
  trekkings: {
    lead: "the best hikes in",
    sections: [
      ["The hikes", ["Distance, elevation gain, and how many hours each one takes."]],
      ["Getting there", ["Bus or car to the trailhead."]],
      ["Notes", ["Season, mountain huts, and what to pack."]],
    ],
  },
};

const DAY_TRIP_EN: Template = {
  lead: "the plan for this day trip from",
  sections: [
    ["The plan", ["How long it takes to get there and back, and when to leave."]],
    ["What to see", ["The two or three spots that make the trip worth it."]],
    ["Notes", ["Tickets, the last ride back, and what to eat along the way."]],
  ],
};

const GENERIC_EN: Template = {
  lead: "our full notes on",
  sections: [
    ["What we kept here", ["Notes, links, and decisions on this topic."]],
    ["Notes", ["What we needed at hand on the day of the visit."]],
  ],
};

interface TemplateSet {
  kinds: Record<string, Template>;
  dayTrip: Template;
  generic: Template;
  /** Notice at the top of every placeholder. */
  notice: (lead: string, place: string) => string;
}

const SETS: Record<Lang, TemplateSet> = {
  es: {
    kinds: TEMPLATES_ES,
    dayTrip: DAY_TRIP_ES,
    generic: GENERIC_ES,
    notice: (lead, place) =>
      `Documento de ejemplo. En la app real esta página tiene ${lead} **${place}**.`,
  },
  en: {
    kinds: TEMPLATES_EN,
    dayTrip: DAY_TRIP_EN,
    generic: GENERIC_EN,
    notice: (lead, place) =>
      `Sample page. In the real app, this page has ${lead} **${placeInSentence(place)}**.`,
  },
};

/** A doc slug may qualify its kind (`costumbres-escocia`), so an exact hit
 *  isn't enough — fall back to the kind the slug starts with. */
function templateFor(kind: string, { kinds, generic }: TemplateSet): Template {
  const exact = kinds[kind];
  if (exact) return exact;
  const prefixed = Object.keys(kinds).find((k) => kind.startsWith(`${k}-`));
  return prefixed ? kinds[prefixed] : generic;
}

export interface DemoDocInput {
  /** Doc slug as it appears in the manifest (may carry the city prefix). */
  docSlug: string;
  /** City slug when the doc lives in a city group of a regional guide. */
  cityPrefix?: string;
  /** Place the doc talks about: the city group's title, else the guide's. */
  place: string;
  isDayTrip?: boolean;
  lang?: Lang;
}

/** Short standard markdown for a demo guide doc. Same text for every place —
 *  only `place` changes — so the demo reads as a structure, not as content. */
export function demoDocMarkdown({
  docSlug,
  cityPrefix,
  place,
  isDayTrip = false,
  lang = "es",
}: DemoDocInput): string {
  const set = SETS[lang];
  const template = isDayTrip ? set.dayTrip : templateFor(docKind(docSlug, cityPrefix), set);

  const body = template.sections
    .map(([heading, bullets]) => `## ${heading}\n${bullets.map((b) => `- ${b}`).join("\n")}`)
    .join("\n\n");

  return `> ${set.notice(template.lead, place)}\n\n${body}\n`;
}
