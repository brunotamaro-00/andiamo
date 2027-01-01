import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, getExpectedToken } from "@/lib/session";
import { proxy } from "./proxy";

function visit(path: string, opts: { country?: string; lang?: string; session?: boolean } = {}) {
  const cookies = [
    opts.session === false ? null : `${SESSION_COOKIE_NAME}=${getExpectedToken()}`,
    opts.lang ? `andiamo_lang=${opts.lang}` : null,
  ].filter(Boolean);
  const headers = new Headers({ cookie: cookies.join("; ") });
  if (opts.country) headers.set("x-vercel-ip-country", opts.country);
  const res = proxy(new NextRequest(`https://demo.andiamo.lat${path}`, { headers }));
  const url = (name: string) => {
    const value = res.headers.get(name);
    return value && value.replace("https://demo.andiamo.lat", "");
  };
  return { rewrite: url("x-middleware-rewrite"), location: url("location"), res };
}

describe("proxy: idioma", () => {
  it("sirve la página en el idioma del país sin cambiar la URL", () => {
    expect(visit("/stops", { country: "AR" })).toMatchObject({ rewrite: "/es/stops", location: null });
    expect(visit("/stops", { country: "BR" })).toMatchObject({ rewrite: "/en/stops", location: null });
    expect(visit("/", { country: "US" }).rewrite).toBe("/en");
    expect(visit("/search?q=roma", { country: "ES" }).rewrite).toBe("/es/search?q=roma");
  });

  it("la elección manual gana", () => {
    expect(visit("/guias", { country: "AR", lang: "en" }).rewrite).toBe("/en/guias");
  });

  it("/login tiene idioma aunque no haya sesión", () => {
    expect(visit("/login", { country: "US", session: false }).rewrite).toBe("/en/login");
  });

  it("/en y /es eligen el idioma y siguen a la misma URL", () => {
    const { location, res } = visit("/en/stops/roma?x=1", { country: "AR", session: false });
    expect(location).toBe("/stops/roma?x=1");
    expect(res.cookies.get("andiamo_lang")?.value).toBe("en");
    expect(visit("/en").location).toBe("/");
  });

  it("?lang= hace lo mismo que el prefijo, como en Spitwise", () => {
    const { location, res } = visit("/stops?lang=en&x=1", { country: "AR" });
    expect(location).toBe("/stops?x=1");
    expect(res.cookies.get("andiamo_lang")?.value).toBe("en");
    expect(visit("/stops?lang=fr", { country: "AR" }).rewrite).toBe("/es/stops?lang=fr");
    // El buscador de ciudades manda su propio `lang`: es una API, no un link.
    expect(visit("/api/geocode?q=roma&lang=en", { country: "AR" }).location).toBeNull();
  });

  it("no toca la API ni los archivos", () => {
    for (const path of ["/api/offline/manifest", "/demo/voucher-demo.pdf", "/sw.js", "/offline.html"]) {
      expect(visit(path, { country: "US" })).toMatchObject({ rewrite: null, location: null });
    }
  });
});

describe("proxy: sesión", () => {
  it("sin sesión manda al login, también por la ruta con idioma", () => {
    expect(visit("/stops", { session: false }).location).toBe("/login?from=%2Fstops");
    // El prefijo no es un atajo: primero se saca y la URL limpia vuelve a pasar por acá.
    expect(visit("/en/stops", { session: false }).location).toBe("/stops");
    expect(visit("/api/offline/manifest", { session: false }).res.status).toBe(401);
  });
});
