import { NextRequest } from "next/server";
import { geocodeCity } from "@/lib/geocode";
import { isLang } from "@/lib/i18n/lang";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  // In the URL, not read from the cookie: the response is cached by URL.
  const lang = req.nextUrl.searchParams.get("lang");
  // Bounded before it's forwarded upstream — the box is a free-text field.
  if (!q || q.length < 2 || q.length > 100) {
    return Response.json({ results: [] });
  }
  const results = await geocodeCity(q, isLang(lang) ? lang : "es");
  // `private`: this route sits behind the session cookie, so a shared proxy has
  // no business holding the response on behalf of another user.
  return Response.json({ results }, {
    headers: { "Cache-Control": "private, max-age=86400" },
  });
}
