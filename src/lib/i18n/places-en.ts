/** Nombres de lugares y títulos de guías en inglés. Solo los que cambian: lo que
 *  no está acá ("York", "Matera", "Positano") se escribe igual en los dos. */

export const PLACES_EN: Record<string, string> = {
  // Países y secciones de /guias
  Alemania: "Germany",
  Chequia: "Czechia",
  Escocia: "Scotland",
  Eslovenia: "Slovenia",
  España: "Spain",
  Francia: "France",
  Hungría: "Hungary",
  Inglaterra: "England",
  Italia: "Italy",
  "Países Bajos": "Netherlands",
  Polonia: "Poland",
  "Reino Unido": "UK",
  Suiza: "Switzerland",
  // Ciudades y regiones
  Ámsterdam: "Amsterdam",
  Cracovia: "Krakow",
  Edimburgo: "Edinburgh",
  "Edimburgo (tránsito)": "Edinburgh (layover)",
  Estrasburgo: "Strasbourg",
  Florencia: "Florence",
  Friburgo: "Freiburg",
  Lisboa: "Lisbon",
  Liubliana: "Ljubljana",
  Londres: "London",
  Lucerna: "Lucerne",
  Nápoles: "Naples",
  París: "Paris",
  Praga: "Prague",
  Roma: "Rome",
  Sicilia: "Sicily",
  Siracusa: "Syracuse",
  Viena: "Vienna",
  // Guías que no son una ciudad
  "Costa Amalfitana": "Amalfi Coast",
  "Costa Eslovena y Trieste": "Slovenian Coast & Trieste",
  Itinerarios: "Routes",
  "Karst y Cuevas": "Karst and Caves",
  "Lagos Alpinos": "Alpine Lakes",
  "Sur de Italia": "Southern Italy",
  "Valle del Soča y Triglav": "Soča Valley and Triglav",
};

export const GUIDE_TITLES_EN: Record<string, string> = {
  ...PLACES_EN,
  // Tipos de documento
  Actividades: "Things to do",
  "Salir de noche": "Nightlife",
  Gastronomía: "Food and drink",
  Alojamiento: "Where to stay",
  Transporte: "Getting around",
  "Desvíos cercanos": "Nearby detours",
  "Contexto histórico": "History",
  "Notas Katia": "Katia's notes",
  Costumbres: "Local customs",
  "Frases útiles": "Useful phrases",
  Resumen: "Overview",
  Trekkings: "Hikes",
  // Material del viaje entero
  "El viaje": "The trip",
  Recursos: "Resources",
  General: "Trip",
  "Apps Útiles para el Viaje": "Useful Travel Apps",
  "Eurail — Tracker Maestro": "Eurail Tracker",
  "Lista de Equipaje - Europa 109 días": "Packing List: 109 Days in Europe",
  "Presupuesto del Viaje": "Trip Budget",
  // Sur de Italia: la guía de decisión
  "Sur de Italia — Índice": "Southern Italy: Index",
  "Sur de Italia — Tablero de decisión": "Southern Italy: the Options",
  "Escenario A — Full Puglia + Matera": "Plan A: All Puglia + Matera",
  "Escenario B — Vuelta completa a Sicilia": "Plan B: All Around Sicily",
  "Escenario C — Puglia + Sicilia este": "Plan C: Puglia + Eastern Sicily",
  "Escenario D — Puglia → Calabria → Sicilia (road trip)":
    "Plan D: Southern Road Trip",
  "Escenario E — Sicilia este, ritmo lento": "Plan E: Slow Eastern Sicily",
  "En bici por la Route des Vins d'Alsace desde Colmar":
    "Alsace Wine Route by Bike",
  // Excursiones
  "Acireale y la Riviera dei Ciclopi": "Acireale + the Cyclops Coast",
  "Baden-Baden (Alemania)": "Baden-Baden (Germany)",
  "Belchen / Wutachschlucht (trekking)": "Belchen / Wutachschlucht (hike)",
  "Bova y el área grecanica": "Bova and the Greek Villages",
  "Bronte (y el oeste del Etna)": "Bronte (and Western Etna)",
  "Colònia Güell (medio día)": "Colònia Güell (half day)",
  "Costa del Salento (norte y Jónico)": "Salento Coast",
  "Craco (el pueblo fantasma)": "Craco (the ghost town)",
  "El Escorial (+ Valle de Cuelgamuros)": "El Escorial (+ Cuelgamuros)",
  "En bici: Selva Negra desde Friburgo": "Black Forest by Bike",
  "Furore y Praiano": "Furore and Praiano",
  "Gerace y la costa jónica": "Gerace and the Ionian Coast",
  "Gödöllő (Palacio de Sissi)": "Gödöllő (Sisi's palace)",
  "Herculano (Ercolano Scavi)": "Herculaneum (Ercolano Scavi)",
  "Islas Eolias (desde Tropea)": "Aeolian Islands (from Tropea)",
  "Mina de Sal de Wieliczka": "Wieliczka Salt Mine",
  "Modica (desde Noto)": "Modica (from Noto)",
  "Monte Etna": "Mount Etna",
  "Pompeya (Pompei Scavi)": "Pompeii (Pompei Scavi)",
  "Recodo del Danubio (Visegrád + Esztergom)": "Danube Bend (Visegrád)",
  "Santa Maria di Leuca (el fin del tacón)": "Santa Maria di Leuca",
  "Scala dei Turchi (y la costa blanca)": "Scala dei Turchi (white cliffs)",
  "Scicli (desde Noto)": "Scicli (from Noto)",
  "Sentiero degli Dei (Camino de los Dioses)": "Path of the Gods",
  "Serra San Bruno y las Serre": "Serra San Bruno + the Serre",
  "Trapani y Marsala": "Trapani and Marsala",
  "Tívoli (Villa d'Este + Villa Adriana)": "Tivoli (Villa d'Este)",
  Versalles: "Versailles",
  "Vesubio (Gran Cono)": "Vesuvius (to the crater)",
  "Wachau (Melk + Dürnstein + Danubio)": "Wachau (Melk + Dürnstein)",
  "Zakopane / Montañas Tatra": "Zakopane / Tatra Mountains",
};

/** Lugares que en medio de una frase llevan artículo ("the Netherlands"). */
const WITH_ARTICLE = new Set([
  "Netherlands",
  "UK",
  "Highlands",
  "Amalfi Coast",
  "Slovenian Coast & Trieste",
  "Alpine Lakes",
  "Soča Valley and Triglav",
]);

/** El nombre de un lugar tal como va dentro de una oración en inglés. */
export function placeInSentence(place: string): string {
  return WITH_ARTICLE.has(place) ? `the ${place}` : place;
}
