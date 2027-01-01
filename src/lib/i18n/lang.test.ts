import { describe, expect, it } from "vitest";
import { asLang, formatShortDate, pickLang, splitLang } from "./lang";

describe("pickLang", () => {
  it.each(["AR", "MX", "CO", "CL", "PE", "UY", "VE", "PR", "ES"])("%s ve español", (country) => {
    expect(pickLang({ country })).toBe("es");
  });

  it.each(["BR", "US", "GB", "FR", "IT", "PT", "DE", "JP"])("%s ve inglés", (country) => {
    expect(pickLang({ country })).toBe("en");
  });

  it("el país le gana al idioma del navegador", () => {
    expect(pickLang({ country: "BR", acceptLanguage: "es-AR,es" })).toBe("en");
    expect(pickLang({ country: "AR", acceptLanguage: "en-US,en" })).toBe("es");
  });

  it("la elección manual le gana al país", () => {
    expect(pickLang({ cookie: "en", country: "AR" })).toBe("en");
    expect(pickLang({ cookie: "es", country: "US" })).toBe("es");
    expect(pickLang({ cookie: "fr", country: "AR" })).toBe("es");
  });

  it("sin país usa el navegador, y sin nada, inglés", () => {
    expect(pickLang({ acceptLanguage: "es-AR,es;q=0.9,en;q=0.8" })).toBe("es");
    expect(pickLang({ acceptLanguage: "en-US,en;q=0.9,es;q=0.8" })).toBe("en");
    // "est" (estonio) no es "es".
    expect(pickLang({ acceptLanguage: "est" })).toBe("en");
    expect(pickLang({})).toBe("en");
  });
});

describe("splitLang", () => {
  it("separa el prefijo de las rutas internas", () => {
    expect(splitLang("/en/stops/roma")).toEqual({ lang: "en", path: "/stops/roma" });
    expect(splitLang("/es")).toEqual({ lang: "es", path: "/" });
  });

  it("deja intactas las públicas", () => {
    expect(splitLang("/stops")).toEqual({ lang: null, path: "/stops" });
    expect(splitLang("/")).toEqual({ lang: null, path: "/" });
    expect(splitLang("/english")).toEqual({ lang: null, path: "/english" });
  });
});

it("asLang cae a inglés", () => {
  expect(asLang("es")).toBe("es");
  expect(asLang("zz")).toBe("en");
});

it("formatShortDate lee la fecha en UTC", () => {
  expect(formatShortDate("2026-09-28", "en")).toBe("Sep 28");
  expect(formatShortDate("2026-09-28", "es")).toMatch(/^28 sept?$/);
});
