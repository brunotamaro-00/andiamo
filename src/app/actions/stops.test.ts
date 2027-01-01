import { describe, expect, it, vi, beforeEach } from "vitest";

const revalidatePath = vi.fn();
const redirect = vi.fn((url: string) => {
  const err = new Error(`NEXT_REDIRECT:${url}`);
  // Next's redirect throws; mirror that so createStop does not fall through.
  throw err;
});
const findUnique = vi.fn();
const findMany = vi.fn();
const create = vi.fn();
const update = vi.fn();
const recalculateItinerary = vi.fn();
const notifyStopsChanged = vi.fn();

vi.mock("next/cache", () => ({ revalidatePath: (...a: unknown[]) => revalidatePath(...a) }));
vi.mock("next/navigation", () => ({ redirect: (url: string) => redirect(url) }));
vi.mock("next/server", () => ({ after: (fn: () => void) => fn() }));
vi.mock("@/lib/auth", () => ({ requireAuth: vi.fn().mockResolvedValue(undefined) }));
const requestLang = vi.fn();
vi.mock("@/lib/i18n/server", () => ({ requestLang: () => requestLang() }));
vi.mock("@/lib/spitwise", () => ({
  notifyStopsChanged: () => notifyStopsChanged(),
}));
vi.mock("@/lib/itinerary", () => ({
  recalculateItinerary: (...a: unknown[]) => recalculateItinerary(...a),
}));
vi.mock("@/lib/db", () => ({
  db: {
    stop: {
      findUnique: (...a: unknown[]) => findUnique(...a),
    },
    $transaction: async (fn: (tx: unknown) => Promise<unknown>) =>
      fn({
        stop: {
          findMany: (...a: unknown[]) => findMany(...a),
          create: (...a: unknown[]) => create(...a),
          update: (...a: unknown[]) => update(...a),
        },
      }),
  },
  isUniqueViolation: () => false,
  isRecordMissing: () => false,
}));

import { createStop, updateStop } from "./stops";

function form(fields: Record<string, string>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  return fd;
}

beforeEach(() => {
  vi.clearAllMocks();
  requestLang.mockResolvedValue("es");
  findUnique.mockResolvedValue(null); // uniqueSlug: name is free
  findMany.mockResolvedValue([]); // shiftOrders: nothing to move
  create.mockResolvedValue({ id: "new" });
  recalculateItinerary.mockResolvedValue({});
});

describe("createStop revalidations", () => {
  it("revalida /stops, todos los detail pages y /search después de recalcular fechas", async () => {
    // recalculateItinerary rewrites arrival/departure of every stop after the
    // insert point. Without revalidating /stops/[slug] those detail pages keep
    // the old arrival and countdown for the whole staleTimes window; without
    // /search the city just added is not findable by name.
    await expect(
      createStop(
        form({
          name: "Brujas",
          country: "Bélgica",
          countryCode: "BE",
          latitude: "51.2093",
          longitude: "3.2247",
          timezone: "Europe/Brussels",
          nights: "3",
          insertAfterOrder: "1",
          isCandidate: "false",
        }),
      ),
    ).rejects.toThrow(/NEXT_REDIRECT:\/stops\/brujas/);

    expect(recalculateItinerary).toHaveBeenCalledOnce();
    // The real routes, one per language — not the public URL (lib/i18n/revalidate.ts).
    for (const lang of ["es", "en"]) {
      expect(revalidatePath).toHaveBeenCalledWith(`/${lang}/stops`);
      expect(revalidatePath).toHaveBeenCalledWith(`/${lang}/search`);
    }
    expect(revalidatePath).toHaveBeenCalledWith("/[lang]/stops/[slug]", "page");
    expect(redirect).toHaveBeenCalledWith("/stops/brujas");
  });

  it("no revalida si el formulario es inválido", async () => {
    const result = await createStop(form({ name: "" }));
    expect(result).toEqual(expect.objectContaining({ error: expect.any(String) }));
    expect(revalidatePath).not.toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });
});

describe("escribir desde la app en inglés", () => {
  const edit = (name: string) => form({ name, nights: "4", isCandidate: "false" });

  beforeEach(() => {
    requestLang.mockResolvedValue("en");
    findUnique.mockResolvedValue({ slug: "londres", name: "Londres" });
  });

  it("cambiar las noches de London no renombra Londres", async () => {
    await updateStop("id", edit("London"));
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ name: "Londres", nights: 4 }) }),
    );
  });

  it("un nombre editado de verdad sí se guarda", async () => {
    await updateStop("id", edit("London, again"));
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ name: "London, again" }) }),
    );
  });

  it("guarda el país en español, como el resto de la base", async () => {
    findUnique.mockResolvedValue(null);
    await expect(
      createStop(
        form({
          name: "Bruges",
          country: "Belgium",
          countryCode: "BE",
          latitude: "51.2",
          longitude: "3.2",
          timezone: "Europe/Brussels",
          nights: "2",
          insertAfterOrder: "1",
          isCandidate: "false",
        }),
      ),
    ).rejects.toThrow(/NEXT_REDIRECT/);
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ country: "Bélgica" }) }),
    );
  });

  it("explica los errores en inglés", async () => {
    expect(await updateStop("id", form({ name: "X", nights: "999" }))).toEqual({
      error: "nights: 365 at most",
    });
  });
});
