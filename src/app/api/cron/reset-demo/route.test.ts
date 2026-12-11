import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const seedDummyData = vi.fn();
vi.mock("../../../../../prisma/seed-dummy", () => ({ seedDummyData }));

async function call(demo: boolean, authorization?: string): Promise<Response> {
  vi.resetModules();
  vi.doMock("@/lib/demo", () => ({ IS_DEMO: demo }));
  const { GET } = await import("./route");
  return GET(
    new Request("http://test/api/cron/reset-demo", {
      headers: authorization ? { authorization } : {},
    })
  );
}

describe("GET /api/cron/reset-demo", () => {
  beforeEach(() => {
    vi.stubEnv("CRON_SECRET", "s3cret");
    seedDummyData.mockReset().mockResolvedValue(undefined);
  });
  afterEach(() => vi.unstubAllEnvs());

  it("never seeds outside demo mode, even with the right secret", async () => {
    expect((await call(false, "Bearer s3cret")).status).toBe(404);
    expect(seedDummyData).not.toHaveBeenCalled();
  });

  it("rejects a missing or wrong secret", async () => {
    expect((await call(true)).status).toBe(401);
    expect((await call(true, "Bearer nope")).status).toBe(401);
    expect(seedDummyData).not.toHaveBeenCalled();
  });

  it("fails closed when CRON_SECRET is unset", async () => {
    vi.stubEnv("CRON_SECRET", "");
    expect((await call(true, "Bearer ")).status).toBe(401);
    expect(seedDummyData).not.toHaveBeenCalled();
  });

  it("resets with the demo dataset", async () => {
    expect((await call(true, "Bearer s3cret")).status).toBe(200);
    expect(seedDummyData).toHaveBeenCalledWith(
      expect.objectContaining({ shiftDates: false, clearOwners: true })
    );
  });

  it("answers 500 when the seed fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    seedDummyData.mockRejectedValue(new Error("db down"));
    expect((await call(true, "Bearer s3cret")).status).toBe(500);
  });
});
