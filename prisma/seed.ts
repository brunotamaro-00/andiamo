import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { STOPS } from "./stops-data";

const adapter = new PrismaPg(process.env.DATABASE_URL!);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding stops...");

  for (let i = 0; i < STOPS.length; i++) {
    const stop = STOPS[i];
    const order = i + 1; // order is the array position
    await prisma.stop.upsert({
      where: { slug: stop.slug },
      update: {
        order,
        country: stop.country,
        countryFlag: stop.countryFlag,
        name: stop.name,
        category: stop.category,
        priceLevel: stop.priceLevel,
        arrivalDate: stop.arrivalDate ? new Date(stop.arrivalDate) : null,
        departureDate: stop.departureDate ? new Date(stop.departureDate) : null,
        nights: stop.nights,
        latitude: stop.latitude,
        longitude: stop.longitude,
        timezone: stop.timezone,
        currencyCode: stop.currencyCode,
        tempRange: stop.tempRange,
        isCandidate: stop.isCandidate ?? false,
        isFlexMargin: stop.isFlexMargin ?? false,
        ownerPerson: stop.ownerPerson ?? null,
        isLocal: stop.isLocal ?? false,
      },
      create: {
        order,
        country: stop.country,
        countryFlag: stop.countryFlag,
        name: stop.name,
        slug: stop.slug,
        category: stop.category,
        priceLevel: stop.priceLevel,
        arrivalDate: stop.arrivalDate ? new Date(stop.arrivalDate) : null,
        departureDate: stop.departureDate ? new Date(stop.departureDate) : null,
        nights: stop.nights,
        latitude: stop.latitude,
        longitude: stop.longitude,
        timezone: stop.timezone,
        currencyCode: stop.currencyCode,
        tempRange: stop.tempRange,
        isCandidate: stop.isCandidate ?? false,
        isFlexMargin: stop.isFlexMargin ?? false,
        ownerPerson: stop.ownerPerson ?? null,
        isLocal: stop.isLocal ?? false,
      },
    });
    console.log(`  ✓ ${stop.countryFlag} ${stop.name}`);
  }

  // GENERALES: tips / bookings del viaje entero. Detalle por país → nota de parada.
  const globalNotes = [
    { title: "UK ETA", body: "Ambos necesitan UK ETA (~£16 pp). Solo irlandeses están exentos. Solicitar antes del 5 ago.", pinned: true },
    { title: "Schengen — Persona 2", body: "89 días en Schengen (límite: 90). Ámsterdam → fin del viaje incluyendo Portugal.", pinned: true },
    { title: "Vuelo de ida", body: "4 ago → 5 ago. BUE → LHR. Smiles (millas), USD 484 pp.", pinned: false },
    { title: "Vuelo de regreso", body: "21 nov. MAD → BUE. Plus Ultra, USD 473 pp. 1 carry-on + 1 valija.", pinned: false },
    { title: "Seguro — PAX Assistance", body: "Long Stay 4 meses BASIC. USD 350 pp / USD 700 total. COMPRADO.", pinned: false },
    { title: "Vuelo: Edimburgo → Ámsterdam", body: "25 ago. USD 184 total (2p). COMPRADO.", pinned: false },
    { title: "Vuelo: París → Lisboa", body: "4 sept. ~USD 85 con equipaje (1 persona). COMPRADO.", pinned: false },
    { title: "Vuelo: Porto → Estrasburgo", body: "12 sept. Volotea, USD 90 (1 persona). COMPRADO.", pinned: false },
    { title: "Monedas no-Euro", body: "CHF (Suiza) · CZK (Chequia) · PLN (Polonia) · HUF (Hungría — cajero OTP Bank, NUNCA Euronet).", pinned: false },
    { title: "Eurail / trenes", body: "Activar el pass en la ventana correcta. Reservas en Eurostar / algunos TGV / Italo. En Italia preferir tren a bus.", pinned: false },
  ];

  console.log("\nSeeding global notes...");
  for (const note of globalNotes) {
    const existing = await prisma.note.findFirst({ where: { title: note.title, stopId: null } });
    if (!existing) {
      await prisma.note.create({ data: { ...note, stopId: null } });
      console.log(`  ✓ "${note.title}"`);
    }
  }

  console.log("\nDone! ✈️");
}

// Only auto-run when executed directly.
import { pathToFileURL } from "node:url";
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main()
    .catch((e) => { console.error(e); process.exit(1); })
    .finally(() => prisma.$disconnect());
}
