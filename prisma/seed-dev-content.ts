/**
 * Contenido dummy por parada para seed-dev — tips y docs coherentes con
 * Itinerary (actividades / transporte / costumbres). No son bookings reales.
 *
 * Cada texto tiene su versión en inglés en `seed-dev-content.en.ts`, en el mismo
 * orden: si tocás uno, tocá el otro.
 */
import type { DocumentKind } from "../src/generated/prisma/client";

export type DummyNote = { title: string; body: string; pinned?: boolean };
export type DummyDoc = { label: string; kind: DocumentKind; note: string };

export type StopDummy = { notes: DummyNote[]; docs: DummyDoc[] };

/** Notas y documentos del viaje entero (sin parada). Nada de un solo país: eso
 *  va en la parada. `docDate` es la fecha literal del itinerario; el seed la
 *  corre junto con las paradas. */
export const GLOBAL_DUMMY: {
  notes: DummyNote[];
  docs: (DummyDoc & { docDate?: string })[];
} = {
  docs: [
    {
      label: "Vuelo ida BUE → LHR",
      kind: "flight",
      note: "Smiles · ~USD 484 pp · 4→5 ago",
      docDate: "2026-08-05",
    },
    {
      label: "Seguro PAX Assistance Long Stay",
      kind: "insurance",
      note: "BASIC 4 meses · USD 350 pp · COMPRADO",
    },
    {
      label: "Eurail Pass Global",
      kind: "train",
      note: "Activar en ventana correcta — ver EURAIL.md",
    },
    {
      label: "Vuelo regreso MAD → BUE",
      kind: "flight",
      note: "Plus Ultra · USD 473 pp · 21 nov",
      docDate: "2026-11-21",
    },
  ],
  notes: [
    {
      title: "UK ETA",
      body: "Ambos necesitan UK ETA (~£16 pp). Solo irlandeses exentos. Pedir antes del tramo UK.",
      pinned: true,
    },
    {
      title: "Días en Schengen",
      body: "89 días de los 90 permitidos, desde Ámsterdam hasta el final del viaje.",
      pinned: true,
    },
    {
      title: "Monedas no-Euro",
      body:
        "CHF (Suiza) · CZK (Chequia) · PLN (Polonia) · HUF (Hungría). " +
        "En Hungría: cajero OTP Bank, nunca Euronet. Cambiar poco y pagar contactless cuando se pueda.",
      pinned: true,
    },
    {
      title: "Eurail / trenes",
      body:
        "Activar el pass en la ventana correcta. Reservas obligatorias en Eurostar, algunos TGV e Italo. " +
        "En Italia preferir tren a bus interurbano.",
      pinned: false,
    },
    {
      title: "eSIM y datos",
      body: "Plan de datos largo (3–4 meses). Guardar QR offline; Roam/Airalo como backup si falla la red local.",
      pinned: false,
    },
  ],
};

export const STOP_DUMMY: Record<string, StopDummy> = {
  londres: {
    notes: [
      {
        title: "Oyster / contactless",
        body: "Misma tarjeta todo el día: tope Z1–2 ~£8.90. Piccadilly desde Heathrow ~£5.60; Citymapper > Google Maps.",
      },
      {
        title: "Museos gratis",
        body: "British Museum, Tate Modern, National Gallery: llegar 10am entre semana; no apilar 2 museos grandes el mismo día.",
      },
      {
        title: "Reservas agosto",
        body: "Tower, Churchill War Rooms y HP Studio: online con meses. Sky Garden gratis pero cupo ~1–2 semanas antes.",
      },
      {
        title: "Colas y pubs",
        body: "No colarse en filas. Sunday roast: reservar. Cena 18–20h; service charge 12,5% a veces opcional.",
      },
    ],
    docs: [
      { label: "Hostel Londres", kind: "checkin", note: "Check-in zona King's Cross · 8 noches" },
      { label: "LNER → York", kind: "train", note: "Advance ~£28+ · confirmación" },
      { label: "Tower of London", kind: "ticket", note: "Entrada online ~£37 · slot" },
      { label: "Harry Potter Studio", kind: "ticket", note: "Leavesden · reserva obligatoria" },
    ],
  },
  york: {
    notes: [
      {
        title: "Todo a pie",
        body: "Centro amurallado en 15–20 min; estación → Shambles ~5–10 min caminando. No hace falta bus.",
      },
      {
        title: "Shambles temprano",
        body: "Antes de las 9am para foto limpia; a las 11am es un caño. Inspiración Diagon Alley.",
      },
      {
        title: "AVG free tour",
        body: "Guías voluntarios 10:30 y 13:15 en Exhibition Square; reservar online, propina no esperada.",
      },
      {
        title: "Pubs Micklegate",
        body: "Pintas ~£4–5 vs £7–8 junto al Minster. Jueves noche estudiantil fuerte.",
      },
    ],
    docs: [
      { label: "York Minster", kind: "ticket", note: "~£26 online · válido 1 año · Central Tower" },
      { label: "JORVIK Viking Centre", kind: "ticket", note: "Slot online ~£17.50 · se llena en agosto" },
      { label: "LNER York → Edimburgo", kind: "train", note: "Advance · opcional parada Durham" },
      { label: "Ghost Walk", kind: "voucher", note: "~£10+ · reservar en temporada" },
    ],
  },
  edimburgo: {
    notes: [
      {
        title: "Fringe pleno",
        body: "Ciudad llena en agosto; madrugar Royal Mile. Shows gratis en la calle; comedias 1–2 semanas antes.",
      },
      {
        title: "Castillo y pases",
        body: "Edinburgh Castle: reservar semanas antes. Explorer Pass HES rinde si sumás Highlands.",
      },
      {
        title: "Arthur's Seat",
        body: "Amanecer = sin gente; 2–3h desde Holyrood. Abrigo: frío arriba aunque sea agosto.",
      },
      {
        title: "Transporte local",
        body: "Caminá casi todo. Contactless Lothian tope ~£5.70/día; bus tap al subir, tranvía on/off.",
      },
    ],
    docs: [
      { label: "Edinburgh Castle", kind: "ticket", note: "Online ~£21.50 · slot 9:30" },
      { label: "Auto Highlands", kind: "voucher", note: "Retiro/devolución EDI · Hertz" },
      { label: "Real Mary King's Close", kind: "ticket", note: "~£35 · pre-booking obligatorio" },
      { label: "Military Tattoo", kind: "ticket", note: "21h · plan B Calton Hill si agotado" },
    ],
  },
  "fort-william": {
    notes: [
      {
        title: "A82 y Glencoe",
        body: "Edimburgo → FW ~3h por Loch Lomond/Glencoe; Three Sisters y Glen Etive valen paradas foto.",
      },
      {
        title: "Steall Falls",
        body: "Plan chill en Glen Nevis 1.5–2h si no subís Ben Nevis. Comprar Smidge antes por midges.",
      },
      {
        title: "Glenfinnan tren",
        body: "Parking 45–60 min antes del Jacobite. Morning sale FW ~10:15; efectivo en taquilla FW.",
      },
      {
        title: "Nafta y single-track",
        body: "Tanque >½ siempre. Ceder paso en passing places; no estacionar en apartaderos para fotos.",
      },
    ],
    docs: [
      { label: "Auto circuito Highlands", kind: "other", note: "Seguro + millaje · maps offline" },
      { label: "Jacobite Steam Train", kind: "train", note: "Opcional return · reservar o cupos día" },
      { label: "Nevis Range gondola", kind: "ticket", note: "~£20 ida/vuelta · clima en webcam" },
      { label: "Alojamiento Fort William", kind: "checkin", note: "2 noches · cocina pubs cierra ~21h" },
    ],
  },
  portree: {
    notes: [
      {
        title: "Salir 8am Skye",
        body: "Storr, Fairy Pools y Quiraing: parking lleno antes de 9am. Norte y oeste en días separados.",
      },
      {
        title: "Cena reservada",
        body: "Agosto: reservar restaurante al volver del día; oferta limitada en Portree.",
      },
      {
        title: "Eilean Donan",
        body: "Camino A87: abre 9am, £13 solo en caja el día; llegar temprano.",
      },
      {
        title: "Fairy Pools",
        body: "Parking £5; piscinas más lejos del parking están más vacías. Agua fría pero aguantable.",
      },
    ],
    docs: [
      { label: "Parking Old Man of Storr", kind: "other", note: "£5–7 pay-and-display · efectivo backup" },
      { label: "Talisker Distillery", kind: "ticket", note: "Tour ~£15–20 · online" },
      { label: "Alojamiento Portree", kind: "checkin", note: "Noches Skye · reservar mesa cena" },
      { label: "Loch Coruisk boat", kind: "voucher", note: "Desde Elgol ~£20–25 · anticipado" },
    ],
  },
  inverness: {
    notes: [
      {
        title: "Urquhart + Games",
        body: "Si hay Highland Games en Drumnadrochit, combinar con Urquhart temprano (~9:30).",
      },
      {
        title: "Culloden y Clava",
        body: "Culloden ~£14 NTS; Clava Cairns gratis a 8 km — silencioso, vibes Outlander.",
      },
      {
        title: "Leakey's",
        body: "Librería en iglesia del s. XVIII en Church Street; chimenea enorme, libros hasta el techo.",
      },
      {
        title: "Hootananny",
        body: "Folk en vivo casi todas las noches ~21:30; mejor apuesta ceilidh del tramo rural.",
      },
    ],
    docs: [
      { label: "Urquhart Castle", kind: "ticket", note: "Explorer Pass o ~£12–14 online" },
      { label: "Culloden Battlefield", kind: "ticket", note: "NTS ~£14 · medio día" },
      { label: "Alojamiento Inverness", kind: "checkin", note: "Cargar nafta antes A9 sur" },
      { label: "Highland Games", kind: "other", note: "Drumnadrochit · horario del día" },
    ],
  },
  "edimburgo-2": {
    notes: [
      {
        title: "Tránsito sur A9",
        body: "Inverness → Rosyth ~3–3,5h por A9; hotel cerca del aeropuerto EDI para el vuelo a AMS.",
      },
      {
        title: "Devolver auto",
        body: "Devolver coche en EDI con margen antes del check-in del vuelo a Ámsterdam.",
      },
      {
        title: "Paradas A9",
        body: "Opcional: Pitlochry, Dunkeld, Stirling Castle (Explorer Pass) o The Kelpies en Falkirk.",
      },
      {
        title: "Equipaje vuelo",
        body: "Coordinar hora devolución Hertz con vuelo EDI→AMS ya comprado.",
      },
    ],
    docs: [
      { label: "Hotel tránsito Rosyth", kind: "checkin", note: "Noche pre-vuelo · cerca EDI" },
      { label: "Devolución auto EDI", kind: "other", note: "Mañana salida · Rentalcars/Hertz" },
      { label: "Vuelo EDI → Amsterdam", kind: "flight", note: "Confirmación comprada" },
      { label: "Lockers equipaje", kind: "other", note: "Solo si hay hueco antes del vuelo" },
    ],
  },
  amsterdam: {
    notes: [
      {
        title: "Anne Frank",
        body: "Tickets martes 10:00 CET, 6 semanas antes solo en annefrank.org. No reventa.",
      },
      {
        title: "Bici reglas",
        body: "Carril rojo ≠ acera; candado siempre. OVpay tope ~€10.50/día. Ferry IJ a Noord gratis.",
      },
      {
        title: "Museos top",
        body: "Van Gogh y Rijks reservar semanas antes. No caminar en carril bici — no frenan.",
      },
      {
        title: "RLD seguridad",
        body: "No fotografiar trabajadoras; pickpockets Centraal. Solo shops licenciados, no calle.",
      },
    ],
    docs: [
      { label: "Anne Frank House", kind: "ticket", note: "€16.50 online · slot" },
      { label: "Van Gogh Museum", kind: "ticket", note: "€25–27 · obligatorio online" },
      { label: "Hostel Ámsterdam", kind: "checkin", note: "4 noches · zona centro" },
      { label: "Eurostar → París", kind: "train", note: "Centraal → Gare du Nord" },
    ],
  },
  paris: {
    notes: [
      {
        title: "Bonjour primero",
        body: "Entrar diciendo bonjour cambia el trato. Carafe d'eau gratis; evitar menús con fotos junto a monumentos.",
      },
      {
        title: "Louvre y Sainte-Chapelle",
        body: "Louvre 2–3h con foco, no todo. Sainte-Chapelle mejor 10:30–14:30 con sol en vitrales.",
      },
      {
        title: "Navigo semana",
        body: "Singles finde; lun–jue Navigo Semaine + foto — incluye Versalles y aeropuerto.",
      },
      {
        title: "Estafas metro",
        body: "Pulseras Sacré-Cœur, anillo falso, clipboard: ignorar. Mochila adelante L1 y Châtelet.",
      },
    ],
    docs: [
      { label: "Louvre / Sainte-Chapelle", kind: "ticket", note: "Slots online" },
      { label: "Torre Eiffel", kind: "ticket", note: "Cima online semanas antes" },
      { label: "Catacumbas", kind: "ticket", note: "Reserva obligatoria · slot temprano" },
      { label: "Vuelo París → Lisboa", kind: "flight", note: "Navigo cubre traslado aeropuerto" },
    ],
  },
  lisboa: {
    notes: [
      {
        title: "Lunes Belém",
        body: "Jerónimos y Torre de Belém cierran lunes — mover Belém a sáb/dom o mar. Feira da Ladra mar/sáb.",
      },
      {
        title: "Tranvía 28",
        body: "Pickpockets #1: mochila adelante. Subir desde Campo Ourique para asiento vs Martim Moniz.",
      },
      {
        title: "Sintra entre semana",
        body: "Mar/mié mejor que finde; tickets Pena online días antes. Bolt > taxi sin taxímetro.",
      },
      {
        title: "Alfama madrugada",
        body: "Antes de 8am o después de 18h = barrio real. Miradouro Senhora do Monte vista top.",
      },
    ],
    docs: [
      { label: "Pastéis de Belém", kind: "other", note: "Fila rápida · canela en el local" },
      { label: "Lisboa Card", kind: "voucher", note: "48–72h si Jerónimos + castillo + transporte" },
      { label: "Hostel Lisboa (Bruno)", kind: "checkin", note: "Viva Viagem si no card" },
      { label: "Tren Lisboa → Porto", kind: "train", note: "Alfa/CP advance" },
    ],
  },
  porto: {
    notes: [
      {
        title: "Livraria Lello",
        body: "9:30 o post 17h; €10 ticket desconta en libro €10+. Cola 11–15h enorme.",
      },
      {
        title: "Bodegas Gaia",
        body: "Máximo 2 bodegas/día; reservar Sandeman/Graham's. Cena lejos de Ribeira.",
      },
      {
        title: "Francesinha",
        body: "Probar una vez (Café Santiago vs Brasão). Matosinhos > Ribeira para mariscos.",
      },
      {
        title: "Andante metro",
        body: "Tarjeta €0.60; línea E aeropuerto. Ciudad empinada: calzado con agarre.",
      },
    ],
    docs: [
      { label: "Livraria Lello", kind: "ticket", note: "Silver ~€10 · slot online" },
      { label: "Crucero 6 puentes", kind: "voucher", note: "~€15 · atardecer Ribeira" },
      { label: "Bodega Gaia", kind: "ticket", note: "Sandeman o Graham's" },
      { label: "Alojamiento Porto", kind: "checkin", note: "Bolhão sáb mañana antes salida" },
    ],
  },
  pititas: {
    notes: [
      {
        title: "Tramo Katia",
        body: "Mientras Bruno está en Lisboa/Porto; notas y gastos solo tuyos en Pititas.",
        pinned: true,
      },
      {
        title: "Plan flexible",
        body: "Sin guía fija: anotá trenes, cenas y entradas que compren entre ustedes.",
      },
      {
        title: "Gastos Spitwise",
        body: "Gastos en Pititas van solo Katia por default; Bruno carga si pagó algo del tramo.",
      },
      {
        title: "Cierre del tramo",
        body: "Alinear fin con la salida de Porto de Bruno; guardar vouchers propios.",
      },
    ],
    docs: [
      { label: "Alojamiento amigas", kind: "checkin", note: "Confirmación grupo" },
      { label: "Tren / bus del tramo", kind: "train", note: "Transporte Pititas" },
      { label: "Entrada museo / evento", kind: "ticket", note: "Lo que reserven juntas" },
      { label: "Salida del tramo", kind: "flight", note: "Tren o vuelo de cierre" },
    ],
  },
  estrasburgo: {
    notes: [
      {
        title: "Petite France",
        body: "Antes de 9am o atardecer; restaurantes del canal caros — cenar en Krutenau.",
      },
      {
        title: "Reloj astronómico",
        body: "Show ~12:30: llegar 11:30 para ticket €3. No hay show domingos.",
      },
      {
        title: "Winstubs",
        body: "Reservar Chez Yvonne o Fink Stuebel; flammekueche mediodía ~€10–14.",
      },
      {
        title: "Barrage Vauban",
        body: "Terraza gratis: mejor vista Ponts Couverts + catedral; mejor al atardecer.",
      },
    ],
    docs: [
      { label: "Catedral Notre-Dame", kind: "ticket", note: "Plataforma e interior" },
      { label: "Batorama Ill", kind: "voucher", note: "Crucero canales ~1h" },
      { label: "Winstub cena", kind: "other", note: "Reserva nombre + hora" },
      { label: "Tren → Colmar", kind: "train", note: "~15 min TER frecuente" },
    ],
  },
  colmar: {
    notes: [
      {
        title: "Petite Venise AM",
        body: "Foto matutina sin tours; casco histórico 30 min a pie.",
      },
      {
        title: "Unterlinden martes",
        body: "Retablo de Isenheim: museo cierra martes. Audioguía €3 recomendada.",
      },
      {
        title: "Kut'zig Bus",
        body: "Route des Vins sin auto: reservar online (mar–dom, no lunes).",
      },
      {
        title: "Vendimia",
        body: "Septiembre plena vendimia; bici 6 km llana a Eguisheim ~€10–15/día.",
      },
    ],
    docs: [
      { label: "Musée Unterlinden", kind: "ticket", note: "Retablo Isenheim · evitar martes" },
      { label: "Kut'zig Bus", kind: "ticket", note: "Eguisheim / Kaysersberg" },
      { label: "Winstub Colmar", kind: "other", note: "Cena día 1 Petite Venise" },
      { label: "Alojamiento Colmar", kind: "checkin", note: "2 noches Alsacia" },
    ],
  },
  friburgo: {
    notes: [
      {
        title: "Bächle y Münster",
        body: "No pisar acequias; subir plataforma Münster y Schlossberg atardecer. Bici ~€10–15/día.",
      },
      {
        title: "Wutachschlucht",
        body: "Wanderbus solo fines de semana mid-week hay que planear vuelta. Impermeable en Selva Negra.",
      },
      {
        title: "Titisee bici",
        body: "Tren con bici a Titisee, bajar ~31 km downhill por Dreisamtal — Frelo ~€12/día.",
      },
      {
        title: "Vauban",
        body: "Barrio sostenible sin coches; contraste con Altstadt medieval — medio día suave.",
      },
    ],
    docs: [
      { label: "Augustinermuseum", kind: "ticket", note: "Plan día gris" },
      { label: "Wanderbus Wutach", kind: "train", note: "Solo finde · PDF horarios" },
      { label: "Alquiler bici Frelo", kind: "voucher", note: "Titisee → Friburgo downhill" },
      { label: "Alojamiento Friburgo", kind: "checkin", note: "Münstermarkt sáb" },
    ],
  },
  interlaken: {
    notes: [
      {
        title: "Ost vs West",
        body: "Ost: Lauterbrunnen/Grindelwald y Brienz; West: Thun/Berna. Elegí base según salidas.",
      },
      {
        title: "Bettag domingo",
        body: "Feriado suizo: todo más quieto; comprar provisiones el sábado. Coop estación abre domingo más caro.",
      },
      {
        title: "Parapente AM",
        body: "Reservar online; mañana aire más calmo. Pagar CHF, rechazar conversión automática EUR.",
      },
      {
        title: "Guest Card",
        body: "Pedir Interlaken Guest Card en hostel: buses locales + descuentos atracciones.",
      },
    ],
    docs: [
      { label: "Parapente / canyoning", kind: "voucher", note: "CHF 115–208 · cancelación por viento" },
      { label: "Harder Kulm", kind: "ticket", note: "Funicular · sunset" },
      { label: "Alojamiento Interlaken", kind: "checkin", note: "Ost o West según treks" },
      { label: "SBB / Jungfrau", kind: "train", note: "First/Schynige según clima · Eurail" },
    ],
  },
  grindelwald: {
    notes: [
      {
        title: "First vs Jungfrau",
        body: "First mejor precio/experiencia: Bachalpsee + Cliff Walk. Jungfraujoch solo cielo azul — webcam Sphinx.",
      },
      {
        title: "Terminal vs pueblo",
        body: "Eiger Express y Männlichen salen de Grindelwald Terminal, no siempre de la estación del pueblo.",
      },
      {
        title: "Capas mismo día",
        body: "15 °C pueblo / bajo cero Jungfraujoch; tickets montaña comprar día previo online.",
      },
      {
        title: "Komoot trails",
        body: "Eiger trails y First→Faulhorn→Schynige: app offline para senderos.",
      },
    ],
    docs: [
      { label: "Grindelwald First", kind: "ticket", note: "Return · −25% Eurail" },
      { label: "Jungfraujoch", kind: "ticket", note: "Solo buen tiempo · webcam" },
      { label: "Pfingstegg", kind: "ticket", note: "Teleférico barato · mirador glaciar" },
      { label: "Hostel Grindelwald", kind: "checkin", note: "Provisiones Coop" },
    ],
  },
  lauterbrunnen: {
    notes: [
      {
        title: "Provisiones",
        body: "Comprar en Interlaken antes de subir: Coop Lauterbrunnen pequeño y más caro.",
      },
      {
        title: "Schilthorn clima",
        body: "Desde Mürren return; −25% Eurail. Mismo día 15 °C valle / 3 °C cumbre.",
      },
      {
        title: "Trümmelbach",
        body: "Plan lluvia: cascadas dentro de la montaña; bus desde valle aparte.",
      },
      {
        title: "Mürren sin autos",
        body: "Pueblo sin coches; tren/cable con Eurail desde Lauterbrunnen — no pagar suelto si tenés pase.",
      },
    ],
    docs: [
      { label: "Schilthorn Piz Gloria", kind: "ticket", note: "Desde Mürren · vistas Eiger" },
      { label: "Trümmelbachfälle", kind: "ticket", note: "Interior montaña · plan lluvia" },
      { label: "Alojamiento valle", kind: "checkin", note: "Lauterbrunnen / Mürren / Wengen" },
      { label: "Wengen–Männlichen", kind: "train", note: "Panoramaweg · jungfrau.ch" },
    ],
  },
  innsbruck: {
    notes: [
      {
        title: "Innsbruck Card",
        body: "48h rinde con Nordkette + Ambras + Alpenzoo + IVB si hacés 2+ atracciones.",
      },
      {
        title: "Nordkette webcam",
        body: "Ver visibilidad antes de subir; con niebla no vale. Capas: valle vs cumbre.",
      },
      {
        title: "Euro al llegar",
        body: "Después de Suiza CHF, Austria en € — más simple para pagos.",
      },
      {
        title: "Altstadt a pie",
        body: "Casco + Bergisel caminables; lockers Hauptbahnhof si es tránsito.",
      },
    ],
    docs: [
      { label: "Innsbruck Card 48h", kind: "voucher", note: "Nordkette + museos" },
      { label: "Nordkette cable", kind: "ticket", note: "Card o suelto · webcam primero" },
      { label: "Schloss Ambras", kind: "ticket", note: "Card o entrada individual" },
      { label: "Hostel Innsbruck", kind: "checkin", note: "Tránsito o 1–2 noches" },
    ],
  },
  viena: {
    notes: [
      {
        title: "Hostel Viena",
        body: "Wombats City · check-in 15:00. Prioridad: Schönbrunn jardines (gratis) + Belvedere con slot. Naschmarkt sáb.",
        pinned: true,
      },
      {
        title: "Café vienés",
        body: "UNESCO: sentarse horas OK. Café Central turístico pero vale. Melange + Apfelstrudel.",
      },
      {
        title: "Tranvía Ring",
        body: "Líneas 1 y 2 recorren Ringstrasse: tour arquitectónico barato con ticket normal.",
      },
      {
        title: "Grüß Gott",
        body: "Saludo austríaco. Propina 5–10%; tarjetas casi everywhere. City Card si usás transporte diario.",
      },
    ],
    docs: [
      { label: "Check-in Wombats Vienna", kind: "checkin", note: "15:00 · locker · WiFi" },
      { label: "Voucher Wombats", kind: "voucher", note: "Booking · dorm · cancelación" },
      { label: "Entrada Belvedere", kind: "ticket", note: "Upper Belvedere · El Beso" },
      { label: "Vienna City Card", kind: "voucher", note: "72h si transporte diario" },
    ],
  },
  praga: {
    notes: [
      {
        title: "Comida Praga",
        body: "Salir 10–15 min del tourist highway. Svíčková ~180–250 CZK. Cerveza tanque 50–70 CZK. Koláče de barrio sí.",
        pinned: true,
      },
      {
        title: "Propina Chequia",
        body: "Redondear / ~10%. Pedir cuenta: 'Účet, prosím'. No es el dziękuję polaco.",
      },
      {
        title: "Puente Carlos amanecer",
        body: "5:30–7h de los mejores momentos. Josefov cerrado sábados (Shabat).",
      },
      {
        title: "Castillo patios",
        body: "Patios y jardines del castillo gratis; interiores aparte. Vinohrady/Letná menos masificado.",
      },
    ],
    docs: [
      { label: "Hostel Prague", kind: "voucher", note: "Check-in 14:00 · cerca Náměstí Míru" },
      { label: "Castillo de Praga", kind: "ticket", note: "Interiores + Golden Lane" },
      { label: "Concierto / jazz", kind: "ticket", note: "Iglesia barroca o club" },
      { label: "Tren Praga → Cracovia", kind: "train", note: "RegioJet / PKP advance" },
    ],
  },
  cracovia: {
    notes: [
      {
        title: "Auschwitz — crítico",
        body: "Reserva visit.auschwitz.org 1–2 meses. Día completo; silencio; no selfies. Bus MDA ~1h30.",
        pinned: true,
      },
      {
        title: "Wieliczka",
        body: "Online 3–5 días antes; 700 escalones, 14 °C — abrigo. Capilla Santa Kinga imperdible.",
      },
      {
        title: "PLN y propina",
        body: "Efectivo milk bars. Propina ~10% cash. dziękuję al pagar = no querés vuelto.",
      },
      {
        title: "Domingo comercial",
        body:
          "Zakaz handlu: súper grandes cerrados la mayoría de los domingos. " +
          "Comprar el sábado. Abren Żabka, panaderías y gastronomía.",
      },
      {
        title: "Schindler lunes",
        body: "Fábrica cerrada lunes; sinagogas Kazimierz cerradas sábados. Mochila Auschwitz max chica.",
      },
    ],
    docs: [
      { label: "Auschwitz — visit.auschwitz.org", kind: "ticket", note: "Slot · tour educator EN" },
      { label: "Check-in Cracovia", kind: "checkin", note: "Código puerta · check-in 15hs" },
      { label: "Minas Wieliczka", kind: "ticket", note: "Ruta turística · slot online" },
      { label: "Wawel", kind: "ticket", note: "Salas Reales · reservar online" },
    ],
  },
  budapest: {
    notes: [
      {
        title: "Baños térmicos",
        body: "Széchenyi o Gellért: comprar online. Evitar vendedores de calle. Forint en cajero OTP.",
        pinned: true,
      },
      {
        title: "Forint no euro",
        body: "1 EUR ≈ 390–410 HUF; efectivo para termas y puestos. Bolt/Uber > taxi calle.",
      },
      {
        title: "Tranvía 2",
        body: "Recorre el Danubio — trayecto más bonito en tranvía. Metro 1 Földalatti bajo Andrássy.",
      },
      {
        title: "Distrito VII",
        body: "Pest caminable; ruin bars de noche. Traje de baño + chanclas para termas.",
      },
    ],
    docs: [
      { label: "Széchenyi baths", kind: "ticket", note: "Online · evitar reventa calle" },
      { label: "Parlamento tour", kind: "ticket", note: "Slot idioma · online" },
      { label: "BKK travel pass", kind: "voucher", note: "Según días · bkk.hu" },
      { label: "Hostel Budapest", kind: "checkin", note: "Tramo Hungría" },
    ],
  },
  liubliana: {
    notes: [
      {
        title: "Centro peatonal",
        body: "Casco histórico enorme para el tamaño; casi todo a pie. Prosim / hvala se agradece.",
      },
      {
        title: "Bicikelj",
        body: "1h gratis con tarjeta turística; útil para Tivoli o Metelkova.",
      },
      {
        title: "Day trip cuevas",
        body: "Postojna / Predjama o Bled según energía; tren+bus o tour.",
      },
      {
        title: "Euro desde 2007",
        body: "País en €; Urbana bus ~€1.30 single o bono 10 viajes.",
      },
    ],
    docs: [
      { label: "Castillo funicular", kind: "ticket", note: "Ljubljana Castle · vista" },
      { label: "Postojna / Predjama", kind: "ticket", note: "Day trip cuevas" },
      { label: "Ljubljana Card", kind: "voucher", note: "Transporte + museos si rinde" },
      { label: "Alojamiento Liubliana", kind: "checkin", note: "Noches Eslovenia" },
    ],
  },
  bled: {
    notes: [
      {
        title: "Lago + isla",
        body: "Pletna a la isla o remar. Castillo arriba. Si nubes: Vintgar o Bohinj; si abre el cielo, priorizar miradores.",
      },
      {
        title: "Vintgar Gorge",
        body: "Slot en tickets.vintgar.si (suele 9–15h). Un solo sentido; shuttle desde parkings oficiales.",
      },
      {
        title: "Ojstrica / Mala Osojnica",
        body: "Mini treks a miradores; con lluvia reciente Ojstrica suele ser más seguro que los altos.",
      },
      {
        title: "Bohinj day trip",
        body: "~30' en auto: más salvaje y menos postal que Bled. Savica = escalones; Mostnica 2–3h.",
      },
    ],
    docs: [
      { label: "Vintgar Gorge", kind: "ticket", note: "tickets.vintgar.si · slot" },
      { label: "Pletna / bote isla", kind: "voucher", note: "Lago Bled" },
      { label: "Castillo de Bled", kind: "ticket", note: "Entrada + vista" },
      { label: "Hostel / apt Bled", kind: "checkin", note: "Candidata lagos" },
    ],
  },
  bovec: {
    notes: [
      {
        title: "Valle del Soča",
        body: "Capital de hiking en Eslovenia. ~1h30 en auto desde Bled (pasa por Italia). En bus no conviene.",
      },
      {
        title: "Octubre corto",
        body: "Un trekking principal + 2–3 paradas cortas. Kozjak + gargantas de Tolmin si hay energía.",
      },
      {
        title: "Clima manda",
        body: "Si está feo, no meterse profundo en montaña; quedarse más cerca de Kobarid/Tolmin.",
      },
      {
        title: "Rafting off-season",
        body: "El Soča es icónico pero en octubre hace frío: priorizar senderos y cascadas.",
      },
    ],
    docs: [
      { label: "Parking / info Tolmin", kind: "voucher", note: "Gargantas · temporada" },
      { label: "Alojamiento Bovec", kind: "checkin", note: "Candidata Soča" },
      { label: "Mapa Triglav / Soča", kind: "other", note: "Offline en el celu" },
      { label: "Bus / transfer Bled", kind: "train", note: "Si no hay auto" },
    ],
  },
  florencia: {
    notes: [
      {
        title: "Brunelleschi Pass",
        body: "€30 cubre Duomo complejo 3 días; Cúpola reservar semanas antes en temporada.",
      },
      {
        title: "Uffizi + Accademia",
        body: "David online obligatorio; Uffizi cerrado lunes. Café al banco €1.20 vs mesa €3–5.",
      },
      {
        title: "Coperto",
        body: "€1.50–3 legal en mesa, no es propina extra. Pietra serena resbala con lluvia — buen calzado.",
      },
      {
        title: "Octubre lluvia",
        body: "Capa para museos con calefacción. No apilar Uffizi + Accademia + Cúpola el mismo día.",
      },
    ],
    docs: [
      { label: "Brunelleschi Pass", kind: "ticket", note: "€30 · Cúpola slot" },
      { label: "Galería Accademia", kind: "ticket", note: "David · reserva online" },
      { label: "Uffizi", kind: "ticket", note: "Slot · evitar lunes" },
      { label: "Tren Firenze → Roma", kind: "train", note: "Italo advance" },
    ],
  },
  roma: {
    notes: [
      {
        title: "Nasoni",
        body: "Fuentes públicas: tapar agujero inferior, beber del chorro superior. Botella rellenable everywhere.",
      },
      {
        title: "Vaticano",
        body: "Museos online; Capilla Sixtina reserva obligatoria. Mochila adelante metro línea A.",
      },
      {
        title: "Coliseo",
        body: "Online 24h; arena/hipogeo extra. Multa por sentarse en Trevi/Spagna.",
      },
      {
        title: "City tax",
        body: "Algunos hostels piden city tax en cash al check-in. Pickpockets Termini.",
      },
    ],
    docs: [
      { label: "Coliseo + Foro", kind: "ticket", note: "Full Experience opcional" },
      { label: "Museos Vaticanos", kind: "ticket", note: "Online · horario" },
      { label: "Hostel Roma", kind: "checkin", note: "City tax cash posible" },
      { label: "Tren Roma → Napoli", kind: "train", note: "Italo advance" },
    ],
  },
  napoles: {
    notes: [
      {
        title: "Pompeya temprano",
        body: "Circumvesuviana; bajar en Pompei Scavi. Carteristas en tren: mochila adelante.",
      },
      {
        title: "Campania Express",
        body: "Verificar si opera en octubre; si no, Circumvesuviana con A/C.",
      },
      {
        title: "Auto solo al salir",
        body: "Retirar coche en aeropuerto al ir al Sur; no manejar centro Napoli.",
      },
      {
        title: "Pizza napolitana",
        body: "Da Michele o 50 Kalò; un plato por persona, cola normal.",
      },
    ],
    docs: [
      { label: "Entrada Pompeya", kind: "ticket", note: "Parque arqueológico" },
      { label: "Circumvesuviana", kind: "train", note: "Day trip · EAV" },
      { label: "Ferry / Sur", kind: "other", note: "Opcional nocturno a Sicilia" },
      { label: "Hostel Napoles", kind: "checkin", note: "Antes salida Sur" },
    ],
  },
  puglia: {
    notes: [
      {
        title: "Base Bari",
        body: "Orecchiette en Via dell'Arco Basso; focaccia barese €2–3. Hub a Polignano (~30'), Matera (~75' bus), Alberobello.",
      },
      {
        title: "Valle d'Itria",
        body: "Ostuni / Locorotondo / Alberobello: trulli y pueblos blancos. Evitar Polignano masificado el finde.",
      },
      {
        title: "Trenes > buses",
        body: "En Italia priorizar tren; buses interurbanos suelen ser más lentos e impredecibles.",
      },
      {
        title: "Noviembre sin playa",
        body: "Focaccia, Matera de noche y cascos históricos. Castillo Svevo ~€10 si hay hueco.",
      },
    ],
    docs: [
      { label: "Hostel Bari / Puglia", kind: "checkin", note: "5 noches hub" },
      { label: "Tren/bus Matera", kind: "train", note: "Bus suele ser más rápido" },
      { label: "Castello Svevo", kind: "ticket", note: "AditusCulture online" },
      { label: "Tren Bari → Lecce", kind: "train", note: "Frecuente · barato" },
    ],
  },
  calabria: {
    notes: [
      {
        title: "Candidata Tropea/Scilla",
        body: "Ritmo lento, menos turismo. Encaja si se baja hacia Sicilia en auto/ferry Messina.",
      },
      {
        title: "Logística noviembre",
        body: "Día corto; 1 pueblo fuerte por día. Verificar ferry Villa S. Giovanni ↔ Messina si se cruza con auto.",
      },
      {
        title: "Comida de costa",
        body: "Pesce spada, 'nduja, granita. Menos postal que Amalfi; más sur profundo.",
      },
      {
        title: "Plan B",
        body: "Si el tiempo o las ganas no dan, saltear y volar/trenes directo a Sicilia desde Nápoles.",
      },
    ],
    docs: [
      { label: "Ferry / auto Messina", kind: "other", note: "Cruce Calabria→Sicilia" },
      { label: "Alojamiento Tropea", kind: "checkin", note: "Candidata 2–3n" },
      { label: "Tren Lamezia / Reggio", kind: "train", note: "Hub costa" },
      { label: "Mapa costa tirrena", kind: "other", note: "Offline" },
    ],
  },
  sicilia: {
    notes: [
      {
        title: "Eje Palermo–Catania",
        body: "Palermo mercados/Ballarò; Catania base Etna + salida. Auto para Agrigento/Val di Noto; ciudad a pie.",
      },
      {
        title: "Etna noviembre",
        body: "Teleférico + 4x4 opcional; capas 0–5 °C arriba. Día gris → mercados / Monastero Benedettini.",
      },
      {
        title: "Ortigia / Noto",
        body: "Siracusa caminable sin playa; Val di Noto barroco más tranquilo. No fragmentar demasiado al final del viaje.",
      },
      {
        title: "Street food",
        body: "Arancina/arancino, panelle, cannolo al momento €2–3. Cappella Palatina no saltear.",
      },
    ],
    docs: [
      { label: "Hostel Palermo / Catania", kind: "checkin", note: "8 noches Sicilia" },
      { label: "Funivia Etna", kind: "ticket", note: "funiviaetna.com · capas" },
      { label: "Valle dei Templi", kind: "ticket", note: "Agrigento · online" },
      { label: "Vuelo / ferry salida", kind: "flight", note: "Hacia BCN · equipaje" },
    ],
  },
  barcelona: {
    notes: [
      {
        title: "Sagrada Família",
        body: "Horario obligatorio online semanas antes; mejor luz matinal fachada Este.",
      },
      {
        title: "T-Casual",
        body: "10 viajes zona 1; metro L4/L5 cubren casco y Sagrada. Bon dia / Gràcies suman puntos.",
      },
      {
        title: "Bunkers Carmel",
        body: "Atardecer noviembre: subir antes. Chaqueta; playa para pasear no baño.",
      },
      {
        title: "Park Güell",
        body: "Franja horaria zona monumental; no ir sin ticket en temporada.",
      },
    ],
    docs: [
      { label: "Sagrada Família", kind: "ticket", note: "Slot · torre opcional" },
      { label: "Park Güell", kind: "ticket", note: "Franja zona monumental" },
      { label: "Hostel Barcelona", kind: "checkin", note: "Eixample o Born" },
      { label: "Vuelo / tren salida", kind: "flight", note: "Fin tramo o hacia Madrid" },
    ],
  },
  madrid: {
    notes: [
      {
        title: "Horario cena",
        body: "Cena 21–22h mínimo; a las 20h barrio vacío. Siesta 14–17h cierran comercios.",
      },
      {
        title: "Abono turístico",
        body: "CRTM zona A cubre centro; ver precios actuales en crtm.es.",
      },
      {
        title: "Museos gratis",
        body: "Prado / Reina Sofía franjas gratis según día — verificar calendario.",
      },
      {
        title: "Noviembre frío",
        body: "Abrigo y calzado cómodo. Carteristas Metro Sol/Gran Vía.",
      },
    ],
    docs: [
      { label: "Abono Turístico CRTM", kind: "voucher", note: "Zona A · días del tramo" },
      { label: "Prado / Reina Sofía", kind: "ticket", note: "Slot gratis o paid" },
      { label: "Hostel Madrid", kind: "checkin", note: "Lavapiés / Malasaña" },
      { label: "Vuelo Madrid → BUE", kind: "flight", note: "Fin viaje · equipaje" },
    ],
  },
};
