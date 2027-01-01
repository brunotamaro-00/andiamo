import { manifestFor } from "../manifest";

export const dynamic = "force-static";

/** Manifest de la PWA en inglés (ver app/manifest.ts). */
export function GET(): Response {
  return Response.json(manifestFor("en"), {
    headers: { "Content-Type": "application/manifest+json" },
  });
}
