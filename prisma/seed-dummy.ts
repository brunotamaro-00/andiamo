import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { STOPS } from "./stops-data";
import { GLOBAL_DUMMY, STOP_DUMMY } from "./seed-dev-content";
import { todayStr, addDaysStr, daysBetween } from "../src/lib/trip";

/**
 * seed-dummy.ts — motor de datos ficticios. NO se ejecuta solo: lo invocan dos
 * entradas finas, `seed-dev.ts` (local) y `seed-demo.ts` (deploy público), que
 * solo cambian a dónde apuntan los documentos. Sin auto-ejecución no hace falta
 * un guard de "corrí directo", que con `tsx` (que compila a CJS) obligaría a un
 * top-level await no soportado.
 *
 * Dos modos de fecha, según quién llame:
 *   - dev (`shiftDates: true`): rebasea el itinerario alrededor de HOY, para no
 *     tener que esperar a agosto de 2026 para ver la fase "durante" de /hoy.
 *   - demo (`shiftDates: false`): usa las fechas literales del itinerario. El
 *     deploy público congela su "hoy" con NEXT_PUBLIC_DEMO_TODAY, así que el
 *     offset daría 0 igual — mejor no dejar aritmética viva que pueda desalinearse
 *     del reloj congelado de Spitwise.
 *
 * Notes/docs: tips y vouchers coherentes con Itinerary (seed-dev-content.ts).
 * Cada parada toma al azar 1–4 notas y 1–4 docs de su pool. Sin archivos R2.
 *
 * DESTRUCTIVE: wipes all Note / Document rows and re-creates dummy ones.
 * Stops are upserted (slugs preserved). Run the real seed (`npm run db:seed`)
 * to restore the production dataset.
 */

export type DummySeedOptions = {
  /** Where every dummy document points. Absolute: `/api/documents/[id]` answers
   *  a link document with `Response.redirect`, which rejects a relative URL. */
  docUrl: string;
  /** Rebasear el itinerario alrededor de hoy (default true, ver docblock). */
  shiftDates?: boolean;
  /** Paradas que este dataset no tiene. Se borran, no alcanza con no upsertearlas:
   *  el seed es upsert por slug y una corrida previa las habría dejado vivas. */
  excludeSlugs?: string[];
  /** Deja el itinerario sin dueño: los dos viajeros ven exactamente lo mismo.
   *  Sin Pititas, dejar `ownerPerson` en Lisboa/Porto le abre a Katia un hueco
   *  de 8 noches y cada viewer ve un total de noches distinto. */
  clearOwners?: boolean;
  /** Pisa la nota de un documento global, por label. La demo no publica los
   *  montos de compra reales que sirven para el uso propio. */
  globalDocNotes?: Record<string, string>;
  /** Si true, siembra todo el pool de notas/docs por parada (no 1–4 al azar).
   *  La demo pública necesita cobertura completa en paradas nuevas (Bled, Bovec,
   *  Sur) para que el portfolio no se vea a medias. */
  fullPools?: boolean;
};

const adapter = new PrismaPg(process.env.DATABASE_URL!);
const prisma = new PrismaClient({ adapter });

const today = todayStr();
const vienaOrig = STOPS.find((s) => s.slug === "viena")!.arrivalDate!; // "2026-09-23"

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

/** Fisher–Yates shuffle (copia). */
function shuffled<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickN<T>(items: T[], n: number): T[] {
  return shuffled(items).slice(0, Math.min(n, items.length));
}

export async function seedDummyData({
  docUrl,
  shiftDates = true,
  excludeSlugs = [],
  clearOwners = false,
  globalDocNotes = {},
  fullPools = false,
}: DummySeedOptions) {
  const offset = shiftDates ? daysBetween(vienaOrig, addDaysStr(today, -2)) : 0;
  const shift = (dateStr: string | null): string | null =>
    dateStr ? addDaysStr(dateStr, offset) : null;

  const dropped = new Set(excludeSlugs);
  const stopsToSeed = STOPS.filter((s) => !dropped.has(s.slug));

  console.log(`Seeding dummy data — hoy=${today}, offset=${offset}d (Viena = parada actual)`);
  if (dropped.size) console.log(`Excluidas: ${[...dropped].join(", ")}`);
  console.log("");

  console.log("Limpiando notas / documentos previos...");
  await prisma.note.deleteMany({});
  await prisma.document.deleteMany({});

  // Después de vaciar notas y documentos: son quienes referencian stopId.
  if (dropped.size) {
    const { count } = await prisma.stop.deleteMany({ where: { slug: { in: [...dropped] } } });
    console.log(`  ✓ ${count} paradas excluidas borradas`);
  }

  // `Stop.order` es @unique y el orden se deriva de la posición en la lista, así
  // que excluir una parada corre a todas las siguientes. Sin esto, reseedear una
  // DB que ya tenía otro orden explota con P2002 a mitad del loop: el slug A
  // quiere el puesto 12 que todavía ocupa el slug B. Negarlos los saca del rango
  // de destino; los que sobrevivan al loop se reescriben igual.
  await prisma.$executeRaw`UPDATE "Stop" SET "order" = -"order" WHERE "order" > 0`;

  console.log("Reescribiendo fechas de paradas...");
  for (let i = 0; i < stopsToSeed.length; i++) {
    const stop = stopsToSeed[i];
    const arrival = shift(stop.arrivalDate);
    const departure = shift(stop.departureDate);
    const data = {
      order: i + 1,
      country: stop.country,
      countryFlag: stop.countryFlag,
      name: stop.name,
      category: stop.category,
      priceLevel: stop.priceLevel,
      arrivalDate: arrival ? new Date(arrival) : null,
      departureDate: departure ? new Date(departure) : null,
      nights: stop.nights,
      latitude: stop.latitude,
      longitude: stop.longitude,
      timezone: stop.timezone,
      currencyCode: stop.currencyCode,
      tempRange: stop.tempRange,
      isCandidate: stop.isCandidate ?? false,
      isFlexMargin: stop.isFlexMargin ?? false,
      ownerPerson: clearOwners ? null : stop.ownerPerson ?? null,
      isLocal: stop.isLocal ?? false,
    };
    await prisma.stop.upsert({
      where: { slug: stop.slug },
      update: data,
      create: { ...data, slug: stop.slug },
    });
  }

  // Keep tripStartDate in lockstep with the shifted walk. Without this,
  // seed:dev moves every stop around today but leaves the Setting on the
  // production start date, so the next recalculateItinerary (and
  // itinerary:check) would rewrite every booked date — the opposite of a
  // fixed point.
  const firstDated = stopsToSeed.find((s) => !s.isCandidate && s.arrivalDate);
  const tripStart = shift(firstDated?.arrivalDate ?? null);
  if (tripStart) {
    await prisma.setting.upsert({
      where: { key: "tripStartDate" },
      create: { key: "tripStartDate", value: tripStart },
      update: { value: tripStart },
    });
  }

  const dbStops = await prisma.stop.findMany({ orderBy: { order: "asc" } });
  const currentStop = dbStops.find((s) => {
    if (!s.arrivalDate) return false;
    const arr = s.arrivalDate.toISOString().slice(0, 10);
    const dep = s.departureDate?.toISOString().slice(0, 10) ?? arr;
    return arr <= today && today < dep;
  });

  // --- Documentos (links dummy; coherentes con el viaje) ---------------------
  console.log("Generando documentos dummy...");
  for (const d of GLOBAL_DUMMY.docs) {
    const docDate = shift(d.docDate ?? null);
    await prisma.document.create({
      data: {
        stopId: null,
        label: d.label,
        kind: d.kind,
        note: globalDocNotes[d.label] ?? d.note ?? null,
        source: "link",
        externalUrl: docUrl,
        docDate: docDate ? new Date(docDate) : null,
      },
    });
  }

  // --- Documentos por parada (pool Itinerary; demo = pool completo) ----------
  let stopDocCount = 0;
  const missingDocSlugs: string[] = [];
  for (const stop of dbStops) {
    const pool = STOP_DUMMY[stop.slug]?.docs ?? [];
    if (pool.length === 0) {
      missingDocSlugs.push(stop.slug);
      continue;
    }
    const picked = fullPools ? pool : pickN(pool, randInt(1, 4));
    for (const d of picked) {
      await prisma.document.create({
        data: {
          stopId: stop.id,
          label: d.label,
          kind: d.kind,
          note: d.note,
          source: "link",
          externalUrl: docUrl,
        },
      });
      stopDocCount++;
    }
  }
  console.log(
    `  ✓ ${GLOBAL_DUMMY.docs.length} globales + ${stopDocCount} por parada` +
      (missingDocSlugs.length ? ` · sin pool: ${missingDocSlugs.join(",")}` : ""),
  );

  // --- Notas (contenido que el bot de Spitwise puede citar vía /api/notes) --
  console.log("Generando notas dummy...");
  for (const n of GLOBAL_DUMMY.notes) {
    await prisma.note.create({ data: { ...n, stopId: null } });
  }

  let stopNoteCount = 0;
  const missingNoteSlugs: string[] = [];
  for (const stop of dbStops) {
    const pool = STOP_DUMMY[stop.slug]?.notes ?? [];
    if (pool.length === 0) {
      missingNoteSlugs.push(stop.slug);
      continue;
    }
    const picked = fullPools ? pool : pickN(pool, randInt(1, 4));
    for (const n of picked) {
      await prisma.note.create({
        data: {
          stopId: stop.id,
          title: n.title,
          body: n.body,
          pinned: n.pinned ?? false,
        },
      });
      stopNoteCount++;
    }
  }
  console.log(
    `  ✓ ${GLOBAL_DUMMY.notes.length} globales + ${stopNoteCount} por parada` +
      (missingNoteSlugs.length ? ` · sin pool: ${missingNoteSlugs.join(",")}` : ""),
  );

  console.log(`\nListo. Estás \"en\" ${currentStop?.name ?? "—"} 🎯`);
  console.log("Guías markdown: content/guides (npm run guides:sync desde Itinerary).");
}

/** Entry point compartido por `db:seed:dev` y `db:seed:demo`. */
export function runDummySeed(options: DummySeedOptions) {
  seedDummyData(options)
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(() => prisma.$disconnect());
}
