import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { COUNTRY_HEADER, LANG_COOKIE, LANG_MAX_AGE, isLang, pickLang, splitLang } from "@/lib/i18n/lang";
import { SESSION_COOKIE_NAME, isValidToken } from "@/lib/session";

// /sw.js must be public: browsers refuse to register a service worker whose
// script is behind a redirect, so the PWA could never install pre-login.
// /brand must be public too: the og:image is fetched by link-preview crawlers
// (Word, WhatsApp, Slack) with no cookie — behind the gate they'd get a 307 to
// /login and the preview card would render empty.
const PUBLIC_FILES = ["/_next", "/favicon.ico", "/manifest.json", "/manifest.webmanifest", "/manifest-en.webmanifest", "/icon-", "/apple-icon", "/brand/", "/robots.txt", "/sw.js", "/offline.html", "/logo.svg"];

/** Files under public/ that do need a session (the demo voucher). Page slugs
 *  never carry a dot. */
const IS_FILE = /\.[a-z0-9]+$/i;

/** Serves the page in the visitor's language. Every page lives under
 *  `app/[lang]`, but the URL never shows it (see lib/i18n/lang.ts). */
function localized(request: NextRequest): NextResponse {
  const lang = pickLang({
    cookie: request.cookies.get(LANG_COOKIE)?.value,
    country: request.headers.get(COUNTRY_HEADER),
    acceptLanguage: request.headers.get("accept-language"),
  });
  const url = request.nextUrl.clone();
  url.pathname = `/${lang}${url.pathname === "/" ? "" : url.pathname}`;
  return NextResponse.rewrite(url);
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (PUBLIC_FILES.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  // `/en/...` and `?lang=en` (the form Spitwise uses) are links to share, not
  // pages: they pick the language, as the switch does, and continue to the same
  // URL without it.
  const prefixed = splitLang(pathname);
  const fromQuery = request.nextUrl.searchParams.get("lang");
  const picked = prefixed.lang ?? (isLang(fromQuery) ? fromQuery : null);
  if (picked && !pathname.startsWith("/api/")) {
    const url = request.nextUrl.clone();
    url.pathname = prefixed.path;
    url.searchParams.delete("lang");
    const response = NextResponse.redirect(url);
    response.cookies.set(LANG_COOKIE, picked, {
      path: "/",
      maxAge: LANG_MAX_AGE,
      sameSite: "lax",
    });
    return response;
  }

  if (pathname === "/login") return localized(request);

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value ?? "";

  if (!isValidToken(token)) {
    // fetch() from client code can't use a redirect-to-login — it would parse
    // the login HTML as JSON. Fail with a clean 401 instead.
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname.startsWith("/api/") || IS_FILE.test(pathname)) return NextResponse.next();
  return localized(request);
}

export const config = {
  // Spitwise integration routes authenticate with X-Api-Key in the handler —
  // they must bypass the session cookie gate (same as /api/stops). api/cron
  // checks CRON_SECRET itself.
  matcher: [
    "/((?!api/documents|api/stops|api/notes|api/guides|api/integration|api/cron|_next/static|_next/image|favicon.ico).*)",
  ],
};
