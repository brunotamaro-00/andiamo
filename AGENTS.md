<!-- BEGIN:nextjs-agent-rules -->
# Agent Guide — Andiamo Trip App

## What this app is

Personal PWA travel guide for a ~30-stop Europe trip (Aug–Nov 2026) — branded **Andiamo**.

**Status (2026-12): the trip is over and the private production app is shut down. The only thing deployed is the public demo, `demo.andiamo.lat`** (Vercel + Neon, invented data, reset nightly); `andiamo.lat` just redirects there, and a push to `main` deploys it. So the demo is the product: check every change with `NEXT_PUBLIC_DEMO_MODE=1`. The non-demo mode (password gate, real guides, R2 uploads, trip-wide docs) still exists in the code and runs locally, but nobody uses it — keep it working, don't invest in it, and don't assume real users, phones or data behind it.

In non-demo mode it is a private couple app: `/login` only asks for a shared password (`LOGIN_PASSWORDS`); *who* you are (Bruno/Katia) is decided inside the app. Main routes (5-tab TabBar):

- `/hoy` — **not a dashboard**: it resolves the current stop (per viewer + today's date via `computeCurrentStopSlug`) and redirects to `/stops/[slug]`. `/` redirects here. The old phase-aware dashboard was removed deliberately — don't reintroduce it without asking.
- `/stops` — itinerary timeline with stats, TodayCard, add/edit/reorder stops; `/stops/[slug]` detail: notes, documents, currency, guide links.
- `/guias` — markdown guides synced from `~/Desktop/Trip/Itinerary` via `npm run guides:sync` (SSG, no cookies).
- `/search` — cross-entity search (stops, notes, documents, guides).
- `/general` — trip-wide notes and documents (`stopId: null`).

## Stack — version-specific gotchas

| Library | Version | Gotcha |
|---|---|---|
| Next.js | 16.2.6 | App Router only. Read `node_modules/next/dist/docs/` before changes. |
| React | 19.2.4 | Server Components by default. Add `"use client"` only when you need interactivity. |
| Tailwind CSS | 4.x | Config lives in `src/app/globals.css` under `@theme {}`. There is no `tailwind.config.js` — do not create one. |
| Prisma | 7.x | Client is generated at `src/generated/prisma/client`. Import as `@/generated/prisma/client`, not `@prisma/client`. |
| Prisma adapter | 7.x | Uses `PrismaPg` driver adapter — always instantiate with it (see `src/lib/db.ts`). |

## Auth

Custom HMAC cookie auth. Logic in `src/lib/session.ts`. Edge enforcement lives in `src/proxy.ts` (Next.js 16's middleware convention — the file is named `proxy.ts` and exports a `proxy` function). Its matcher excludes `api/documents`, `api/stops`, `api/notes`, `api/guides`, `api/integration` and `api/cron`: the last checks `CRON_SECRET` (`lib/cron-auth.ts`), the first validates the session cookie itself, the rest authenticate with `X-Api-Key` via `isValidApiKey()` (`lib/session.ts`, constant-time, fails closed when the env var is unset). `/api/*` requests with an invalid session get a **401 JSON** response (never a redirect — clients `fetch` these). As defense-in-depth, Server Actions and auth-gated pages also call `requireAuth()` from `@/lib/auth`. Login sets `trip_session` (90 days) and nothing else — it is only the door. It writes `trip_person` in exactly one case: the public demo, which always enters as Bruno (`DEMO_PERSON`) so a visitor is never asked a question that means nothing to them.

**Password gate (non-demo only, so not on any deploy today)** — it dates from when `andiamo.lat`, printed on a CV, served the private app. `src/lib/login-passwords.ts` validates the form field against `LOGIN_PASSWORDS` (comma-separated list, so a password can be rotated without locking anyone out), constant-time against *every* entry and failing closed when unset. It is a separate module from `session.ts` on purpose: that one is bundled for the edge by `proxy.ts`, and the login secret has no business there. `src/lib/login-throttle.ts` adds an in-process 8-failures/10-min limit per IP (single standalone process, so a module-level Map is enough) plus a 300 ms delay on failure. **`IS_DEMO` short-circuits the whole gate** — the public demo is meant to be walked into. Person stays a *view preference*, not a security boundary.

The `/login` screen is the portfolio's front door: recruiters coming from the CV land there through the redirect. In the demo it is one card with "Entrar a la demo". In non-demo mode the CTA to `DEMO_URL` is the **single focal point** of the screen and the password gate is folded into a `<details>` ("Soy Bruno o Katia") below it, opened server-side only when there's an error to show. Don't demote that CTA and don't re-inflate the gate. The card holds copy + CTA + a stack line and nothing else: an editorial stat strip was tried there (2026-08) and removed at Bruno's request — don't reintroduce it. Whatever goes on this screen must render **without the DB**: `/login` has to keep working with Postgres down.

## Architecture patterns

- **Mutations** → Server Actions in `src/app/actions/` (marked `"use server"`). Validate FormData with the Zod schemas in `_schemas.ts` (`parseForm` never throws; nights must be within `[0, MAX_NIGHTS]` — an unbounded value reaches `addDaysStr` and throws `RangeError`, poisoning every later itinerary recalc — dates `YYYY-MM-DD`, coords required and range-checked — tested in `_schemas.test.ts`).
- **Action errors** → actions return `{ error: string }` instead of throwing for expected failures (validation, missing records). Catch Prisma P2025/P2003 with `isRecordMissing()` from `@/lib/db`; deletes treat "already gone" as success. Clients MUST check the resolved value — `useOptimisticList` (`mutate`/`run`) already reverts and shows the error banner when a resolved `{ error }` comes back.
- **Spitwise integration** (formerly codenamed "Botardo") → `src/lib/spitwise.ts`; env `SPITWISE_URL` (legacy fallback: `BOTARDO_URL`) + `TRIP_SHARED_API_KEY`. Andiamo is the source of truth for stops: `GET /api/stops` (X-Api-Key) feeds Spitwise's cache, and every stop mutation in `src/app/actions/stops.ts` fires `after(() => notifyStopsChanged())` so Spitwise re-pulls instantly (its 6h lazy pull is the fallback — the ping must never block or fail a stop edit). Spend data flows back via `fetchStopSpendDetail`, rendered by `StopSpendPanel` on stop detail — it degrades to nothing when Spitwise is down.
- **Guías: región → ciudad → docs** → El manifest (`content/guides/manifest.json`, generado por `scripts/sync-guides.ts`) tiene país → guía → *ciudad*, más un nivel de **guías anidadas** bajo contenedores (`REGION_CONTAINERS` en el sync: hoy `Sur de Italia`). Una guía normal (Roma, París) es una ciudad y tiene `cities: []` y `guides: []`. En el **Sur de Italia** el contenedor (`sur-de-italia`) es la guía de **decisión** (README + opciones) y sus hijos (`sicilia`, `puglia`, `calabria`, `costa-amalfitana`, `itinerarios`) son guías con ruta propia `/guias/[slug]` y `parentSlug: "sur-de-italia"` — Italia lista solo Florencia / Nápoles / Roma / Sur de Italia. En cada región los docs de región viven en la raíz y cada ciudad (Palermo, Bari…) es un `GuideCity` anidado; **las ciudades no tienen ruta propia** — sus slugs se prefijan (`palermo-transporte`). Recorré docs de una guía con `guideDocs(guide)` y **todas** las guías (anidadas incluidas) con `flattenGuides` / `getAllGuides` — usar `country.guides` a secas se saltea los hijos del contenedor; para construir URLs `/guias/...` usá `getRoutedGuides()`, que además saca los pseudo-guides trip-wide. Nápoles queda fuera del contenedor y conserva `costa-amalfitana` como guía secundaria. La sección **"El viaje"** (`manifest.general` + `manifest.resources`) es una **allowlist** en el sync (`TRIP_WIDE_FILES`): la raíz del Itinerary es el workspace de planificación (checklist de reservas, itinerario general, README) y eso no llega a la app — solo Eurail, presupuesto, apps útiles y lista de equipaje. **No vive en `/guias`**: esos docs se leen en `/general/[doc]`, con el resto del material trip-wide, así que las dos listas comparten un solo namespace de slug (el sync falla si se pisan). Siguen siendo pseudo-guides (`general` / `recursos`) para que búsqueda y export sean uniformes, pero no tienen página propia — `guideDocHref()` es el único que decide la ruta y `isTripGuide()` los excluye de los hits de búsqueda por título. `STOP_TO_GUIDES` mapea stops → guía regional; `STOP_TO_GUIDE_CITY` afina la `GuideCard` de un stop-ciudad. Solo poné slugs de stops **reales** en esos mapas.
- **Una sección por país, no por estado** → `COUNTRY_SPLITS` en el sync parte una carpeta del Itinerary en varias secciones de `/guias`. Hoy `01_Reino_Unido` sale como **Inglaterra** 🏴󠁧󠁢󠁥󠁮󠁧󠁿 (Londres, York) y **Escocia** 🏴󠁧󠁢󠁳󠁣󠁴󠁿 (Edimburgo, Highlands): `/guias` es la única pantalla con una bandera por sección y la del Reino Unido era incorrecta en las dos. Cada parte declara sus carpetas de guía (una carpeta sin dueño hace fallar el sync) y sus docs sueltos exclusivos; los docs que **nadie** reclama se copian en todas las partes a propósito — `frases_utiles.md` es el mismo inglés de los dos lados. `order` es `NN*10 + parte`, así que las partes quedan juntas sin chocar con el país siguiente. Los títulos de los docs de país se estandarizan por *tipo* (`PRETTY_NAMES` + `COUNTRY_DOC_NAMES` + `DOC_ALIASES`): "Costumbres", "Frases útiles", "Trekkings", "Resumen" — sin el país detrás, que ya está en el header de la sección.
- **Vista por persona (solo gastos)** → `src/lib/person.ts` (constantes puras, importable desde el cliente) + `src/lib/person-server.ts` (`getPerson()`, lee la cookie `trip_person`). **No se elige en el login** — esa pantalla es solo la puerta. Se elige y se cambia con `PersonSwitcher`, montado en el slot `actions` de `PageHeader` en `/stops`, `/search` y `/stops/[slug]`. Cuando no hay cookie (login nuevo, o logout previo, que la borra), `/stops` le pasa `promptWhenUnset` y el modal se abre solo una vez por pestaña (`sessionStorage: andiamo_person_asked`, marcado al cerrarlo — si te fuiste sin contestar, la pregunta sigue pendiente). El prompt se deriva en el render con `useSyncExternalStore`: en el estado inicial no se puede leer `sessionStorage`, y un `setState` sincrónico en `useEffect` lo prohíbe el lint. En la demo no se pregunta nunca (entra como Bruno), pero el switcher sigue disponible: el split por persona es una feature que vale la pena mostrar. Se pasa a Spitwise como `?user=` y este devuelve el `user_share`: mitad de un gasto compartido, entero de uno propio, y los privados del otro no se envían. `null` = "Ambos" (totales gross del hogar, comportamiento previo y fallback de sesiones viejas). Es una preferencia de vista y aplica a gastos — notas, documentos y guías son idénticos para los dos. **Única excepción:** los stops se filtran por persona vía `stopVisibleTo(stop, viewer)` (`person.ts`) según `Stop.ownerPerson` (`null` = compartido). Es el swap "Pititas": mientras Bruno está en Portugal (`lisboa`/`porto` con `ownerPerson='bruno'`), Katia ve la pseudo-ciudad `pititas` (`ownerPerson='katia'`, `isLocal=true`) en su lugar; "Ambos" ve todo. **No es un límite de seguridad**: `PersonSwitcher` permite pasar a "Ambos" sin fricción, ambas personas comparten el mismo token de sesión y las mutaciones no chequean `stopVisibleTo`. El `notFound()` por persona en `/stops/[slug]` mantiene la URL coherente con la lista, no oculta datos. Un stop `isLocal` no tiene bandera/sol/clima/moneda, se excluye de `/api/stops` (sync a Spitwise) y de `recalculateItinerary` (corre en paralelo a la secuencia, no la desplaza). No leas la cookie desde `PageHeader` ni desde `/guias`: son SSG y `cookies()` los volvería dinámicos. Stop slugs are immutable (set once at creation) — they are the join key for expenses; never add slug editing without treating it as delete + create.
- **External data** → API routes in `src/app/api/` (geocode, document upload/download). External fetches (`geocode.ts`, `temp-range.ts`) degrade gracefully (`[]`/`null`/DB fallback) — never let a third-party failure 500 a page, y nunca persistas un payload vacío encima de un fallback bueno (`refreshTempRanges` solo escribe `tempRange` cuando no es `null`). **Toda llamada saliente lleva deadline**: `fetchWithTimeout` + `TIMEOUT_*` de `src/lib/fetch-timeout.ts` (también en cliente — es API de browser), el `requestHandler` del `S3Client` en `r2.ts`, y `swFetch()` en `public/sw.js`, que replica el patrón porque el service worker no puede importar de `src/`. El modo de falla que importa no es la conexión rechazada sino el wifi que asocia y no rutea: sin `AbortSignal`, `fetch` ni resuelve ni rechaza y ningún `catch` de degradación llega a correr.
- **DB access** → import `db` from `@/lib/db` (Prisma singleton, never instantiate directly)
- **Revalidation** → Server Actions call `revalidatePath()` — no client state library. Mutations affecting notes/documents must also revalidate `"/search"` (it indexes note and document text). `setPerson` revalidates `/stops`, `/stops/[slug]` and `/search`, because person swaps which stops are visible. Revalidating `"/hoy"` is pointless — it only redirects.
- **Service worker** → `public/sw.js`. Navigation is **network-first** (`networkFirstNavigate`): online you always get fresh HTML (pages are `force-dynamic`); the fresh copy is cached in `TRIP_CACHE` for offline. Offline, App Router soft-nav RSC fetches fail and Next falls back to a hard navigation, served from cache; `/` and `/hoy` redirect (uncacheable) so offline they fall back to the cached `/stops`. Shell routes (`/stops`, `/guias`, `/general`, `/search`, `/offline.html`) are precached on install — adding a top-level route = add it to `SHELL_ROUTES` and bump `CACHE_VERSION`. **Never precache with `cache.addAll`**: those routes are auth-gated and the SW can install pre-login, so `addAll` follows the redirect and stores the login HTML under the real key. `precacheShell()` caches only non-redirected 200s, and `networkFirstNavigate` re-warms a missing shell route on the first authenticated visit. Only GET reaches the cache — a `<form action={serverAction}>` submit is also `mode: "navigate"` and `cache.put` throws on POST. **"Descargar viaje"** (`DownloadTripButton` in `/general`) fetches `/api/offline/manifest` (all stop/guide routes + uploaded document ids) and posts `PRECACHE_TRIP` to the SW, which warms `TRIP_CACHE` (route HTML) and `DOCS_CACHE` (files), reporting progress over a `MessageChannel`. Offline = read-only (no mutation queue). Caches: `SHELL_CACHE`/`TRIP_CACHE`/`DOCS_CACHE`, all in `KNOWN_CACHES`; logout still wipes everything via `CLEAR_ALL_CACHES`. `SHELL_CACHE` and `TRIP_CACHE` share `CACHE_VERSION` and must stay versioned together — cached HTML in `TRIP_CACHE` references `/_next/static` chunks living in `SHELL_CACHE`, so bumping one alone yields unhydratable offline pages. `DOCS_CACHE` is versioned separately (documents are keyed by immutable id) y se **poda** al final de cada "Descargar viaje" contra la lista del manifest: sin eso todo documento borrado quedaba cacheado para siempre y el quota es lo que empieza a hacer fallar `safePut`. Además: un match de navegación reintenta con `ignoreSearch` **solo** para `SHELL_ROUTES` (si no, `/search?q=…` no existe offline); `precacheTrip` cuenta aparte `failed` (quota/red, reintentable) de `gone` (4xx de un doc que ya no existe, permanente) — el cliente solo falla por `failed`, porque una fila huérfana hacía que la descarga se reportara rota para siempre; y solo corre una descarga a la vez (`activePrecache` se aborta antes de arrancar otra).
- **Salir** → `LogoutButton` vive en la hoja de `PersonSwitcher` y al pie de `/general`, nunca en el header (estaba a un toque de borrar todo lo descargado). Siempre confirma, y antes de borrar cachés comprueba que el servidor responda: sin conexión no borra nada y lo dice. También limpia `TRIP_DOWNLOADED_KEY`.
- **Numeración de `/stops`** → `stopNumbers()` (`lib/stop-numbers.ts`) numera solo lo que cuenta el encabezado, así el último número coincide con "N paradas". Una tentativa no lleva número pero conserva la columna. El fin del viaje lo decide `isTripOver()` (`lib/trip.ts`).
- **Índice de las guías** → `GuideMarkdown` muestra `GuideIndex` (plegado, con la cantidad a la vista) desde 4 secciones `##`. `guideSections()` (`lib/guide-sections.ts`) da los ids por número de línea; `HashScroller` hace andar los enlaces directos.
- **Títulos de las guías** → acentos (`DISPLAY_NAMES`), "Salir de noche" y excursiones sin "Day Trip:" los pone `scripts/sync-guides.ts`; no edites `manifest.json` a mano. Los títulos entran en la versión del export, así Spitwise los relee.
- **Date logic** → always compare `YYYY-MM-DD` strings via helpers in `@/lib/trip` (`todayStr()` anchored to Europe/Madrid); `toLocaleDateString` always with `timeZone: "UTC"`. "Current stop" (`computeCurrentStopSlug`) apunta a la **próxima** parada cuando hoy no cae en ninguna ventana — sirve tanto para "el viaje no empezó" como para un hueco a mitad de viaje; solo cae a la última cuando no queda nada por delante. `isActive` ≠ "estás acá": verificá que hoy esté dentro de `[arrival, departure)` antes de afirmarlo (`isHere` en `/stops/[slug]`).
- **Itinerario: orden + noches** → `recalculateItinerary()` corre después de **cada** mutación de parada y reescribe todas las fechas, sin confirmación ni undo. El walk de `computeItinerary` es un cursor **estrictamente contiguo**: `arrival = cursor`, `departure = arrival + nights`, y el cursor avanza a la salida. No lee ninguna fecha guardada, así que el itinerario no puede sostener un hueco — si querés días libres entre dos ciudades, subile las noches a alguna parada. `Setting.tripStartDate` es la **única** fecha de entrada del sistema (editable con el `TripStartEditor` en `/stops`); todo lo demás se deriva. Reglas: una candidata recibe fecha tentativa pero **nunca** mueve el cursor (es una alternativa, no una etapa extra); las paradas `isLocal` (pseudo-ciudades tipo Pititas) quedan fuera del recálculo con sus fechas del seed; y no hay guardarraíl de drift — mover el inicio del viaje *debe* correr todo. Antes de tocar el itinerario o después de un seed, corré **`npm run itinerary:check`**: es un dry-run contra la DB que sale 1 si algo se movería. Un itinerario sano es un punto fijo.

## Local dev

DB runs in Docker: `open -a Docker && docker start trip-postgres` (postgres:17, db `tripguide`) before `npm run dev`. Prisma `ECONNREFUSED` means the container is down, not a code bug.

**Pruebas visuales / browser (MCP Playwright o Claude in Chrome):** siempre con viewport **iPhone 17** — `402×874` CSS px, `deviceScaleFactor: 3`, mobile UA. No probar el frontend en desktop por defecto.

**Seeds:** `npm run db:seed` loads the real itinerary (Aug–Nov 2026 dates, real notes). `npm run db:seed:dev` (`prisma/seed-dev.ts`) loads **dummy data for local testing**: it reuses the exported `STOPS` from `seed.ts` but rebases every date around *today* so the trip appears at its midpoint — this is what makes a stop actually "current", exercising the in-stay UI (countdown, weather/sun, `/hoy` resolving to a real stop). It also **wipes and regenerates** notes/documents with itinerary-aligned placeholders (Auschwitz, zakaz handlu, monedas, vouchers por parada; `source:"link"`, no R2). Destructive to child tables — re-run `db:seed` to restore the real itinerary. `npm run db:seed:demo` (`prisma/seed-demo.ts`) es la variante del deploy público: mismo motor (`prisma/seed-dummy.ts`) con cuatro opciones — documentos a un PDF real en `public/demo/`, `shiftDates: false` (las fechas son las literales del itinerario porque la demo congela su "hoy"), `excludeSlugs` (la parada local y las candidatas que quedaron en el pasado), `clearOwners` (sin dueño, para que los dos viajeros vean lo mismo) y `globalDocNotes` (vouchers sin los montos de compra reales). Sus opciones viven en `prisma/demo-options.ts`, compartidas con `/api/cron/reset-demo`, que lo corre cada noche desde Vercel Cron. Ojo con `Stop.order`, que es `@unique`: excluir una parada corre a todas las siguientes, así que el motor niega los `order` existentes antes del loop de upsert — sin eso, alternar entre los dos datasets explota con P2002.

**`andiamo.lat` solo redirige a la demo** (`redirects` de `vercel.json`, por host). La excepción es `/sw.js`, que ahí responde 200 con `public/sw-retire.js` (rewrite en `next.config.ts`) para desinstalar el worker de la producción vieja. No volver a poner la redirección en el dominio desde el panel de Vercel: tapa `/sw.js` y el navegador rechaza un service worker redirigido.

**Demo pública (`demo.andiamo.lat`):** el único deploy (sale de `main`), gobernada por `NEXT_PUBLIC_DEMO_MODE=1` → `IS_DEMO` (`src/lib/demo.ts`). Cambia: `DemoBanner` en el layout; `/login` muestra una sola tarjeta que dice qué es la app, con el botón a la vista (no hay modal de presentación: tapaba el botón y repetía lo mismo); los seeds no marcan cada dato como «(dummy)» porque el banner ya lo avisa; `/` redirige a `/stops#current` en vez de al detalle de la parada de hoy; y en `DocumentsPanel` se cae la subida de archivos porque ese servicio no tiene credenciales R2 (el `POST /api/documents/upload` también responde 403). **Las guías se vacían de contenido**: la estructura queda intacta (países, guías, ciudades, day trips, títulos, contadores) pero cada doc renderiza un template placeholder corto elegido por *tipo* de doc — `demoDocMarkdown()` en `src/lib/guides-demo.ts`, con `docKind()` (`guide-types.ts`, compartido con el icono de la doc card) resolviendo el prefijo de ciudad. Se aplica en los dos únicos lectores del corpus: `/guias/[guide]/[doc]` y `buildGuidesExport()` (si no, el bot de la demo contestaría con la investigación real). Además se caen los docs trip-wide de "El viaje" (`manifest.general` + `manifest.resources`): `getManifest()` los devuelve vacíos y `PSEUDO_GUIDES` omite `general`/`recursos`, y de ahí se caen solas las rutas `/general/[doc]` (404 vía `dynamicParams:false`), el precache offline, la búsqueda y el export. Aparte, `NEXT_PUBLIC_DEMO_TODAY=2026-09-25` **congela el "hoy"** en `todayStr()` (`src/lib/trip.ts`), el único punto donde la lógica de viaje lee el reloj: sin eso el itinerario se corre solo y deja de coincidir con Spitwise, que congela el suyo con `DEMO_TODAY`. Las dos variables llevan **la misma fecha**. Runbook completo — variables, aislamiento de la key compartida, cron de reset — en `../DEPLOY-spitwise.md` (fuera de los repos), secciones *Cómo se despliega* y *La demo*; lo de Railway ahí es histórico.

## Design system

**Andiamo** uses a warm cream light theme inspired by the **Panini editorial aesthetic** (7a0.com.br) — hex palette, light sticker cards, Anton display type, stagger animations. Since 2026-12 ("rediseño sutil", sibling of the one in Spitwise) it is a quieter version of the same look: one hairline border, short hard shadow, pill buttons, small text in normal case. Don't turn it into Botardo: solid brick blocks and a font change were tried and rejected. Tokens live in `src/app/globals.css` under `@theme {}`. Do NOT use arbitrary Tailwind values for colors.

### Color tokens (Panini warm paper)

| Token | Role |
|---|---|
| `canvas` | Page background — warm cream `#F3ECD8` |
| `surface` | Cards — white `#FFFFFF` |
| `surface-2` | Inputs / muted / nested elements `#EAE2CB` |
| `border` | Default border / rule `#D8CFB4` |
| `border-strong` | Hover/active border `#C2B08A` |
| `ink` | Primary text — warm near-black `#1B1A17` |
| `ink-2` | Secondary text `#5A5242` |
| `ink-3` | Muted `#6B6152` (AA also on `surface-2`; don't lighten) |
| `ink-faint` | Placeholder / disabled `#ABA090` |
| `brick` | `#C44428` — ladrillo CTA / accent (was `coral`) |
| `brick-hover` / `brick-press` | Hover / press states |
| `brick-ink` | Ladrillo text on light bg `#832C18` |
| `brick-border` / `brick-bg` | Accent border `#EAAD9C` / surface `#FAE8E3` |
| `gold` | `#C8A24B` — Panini gold accent |
| `gold-bg` / `gold-ink` | Gold surface / text |
| `success` / `success-bg` | Success / pitch green `#2F7D4F` |
| `warning` / `warning-bg` | Warning states |
| `danger` / `danger-bg` | Error / destructive |
| `special` / `special-bg` | Candidate / special states `#7C3AED` |

### Elevation (light sticker: hairline border + short hard offset)

- `card-shadow` — `1.5px 1.5px 0 border` — every card, always with `border border-border`
- `hard-shadow-ink` — `1.5px 1.5px 0 ink` — primary buttons only
- `card-shadow-lg` — `2px 2px 0 ink` + diffuse — toasts
- `float-shadow` — soft diffuse, only for what floats (tab bar, pull-to-refresh)
- `hover-shadow-ink` — hover lift; NEVER inline hex shadows
- Primary active state: `active:translate-x-[1.5px] active:translate-y-[1.5px] active:shadow-none` — sticker press effect

### Animations

- **`motion` (motion/react)** for interactive animation — springs by default, only in `"use client"` components. `MotionConfig reducedMotion="user"` lives in `Providers.tsx` (mounted in `layout.tsx`); pages stay RSC.
- Canonical springs (`src/lib/motion.ts`), without bounce: sheet/Modal `{bounce:0, visualDuration:0.32}` · nav/segmented pill `{bounce:0, visualDuration:0.25}` · toast `{stiffness:500, damping:32}`
- Page transition = `src/app/template.tsx` (fade + rise 8px/0.25s — `--distance-base`/`--duration-fast` — ease `[0.22,1,0.36,1]`) — do NOT add `animate-fade-in` at page-container level (double animation); per-card `animate-fade-in` + `stagger-*` is fine
- Open/close asymmetry: sheets/modals/toasts open with their spring but **exit in 150ms** (`--duration-quick` + `easeSmooth`) — closes must never feel springy
- `animate-fade-in` — `fadeIn var(--duration-slow) var(--ease-smooth-out) both` (Y 8px → 0, opacity 0→1); `animate-slide-up` — same tokens (Y 16px → 0). Defined once as `@utility` in `globals.css` (no `--animate-*` mirrors in `@theme`)
- `stagger-1` … `stagger-6` — animation-delay in 40ms steps (40…240ms, `--duration-stagger`), same rhythm as the JS-computed stagger in `/stops`
- `animate-pulse-skeleton` + `skeleton-shimmer` — skeleton loaders (Skeleton component has both)
- `prefers-reduced-motion` is handled globally in `globals.css` (entry animations off, smooth scroll off) — new keyframe utilities must be added to that media query; gate hover translates with `motion-reduce:`; motion springs are covered by `MotionConfig reducedMotion="user"` + `useReducedMotion` where imperative

### Feedback (toasts / errors / deletes)

- Success confirmation → `useToast()` from `@/components/ui/Toast` (pill over the TabBar, one at a time). Wire via the optional `onSuccess` callback of `useOptimisticList`'s `mutate`/`run`.
- Expected mutation errors → `MutationErrorBanner` (inline, persistent) — never a toast.
- Delete policy: individual row (nota/doc) = `InlineDeleteConfirm`; entity with children or expensive data (stop) = `ConfirmDialog` (`@/components/ui/ConfirmDialog`, `busy` locks the sheet).

### Fonts

- `font-display` → **Anton** (400) — headings, wordmark, CTA buttons (always uppercase)
- `font-sans` → **Hanken Grotesk** (400–800) — body copy (default body font)
- `font-numeral` → **Archivo** (900) — large editorial numerals (stats, counts)
- `font-tabular` — tabular nums for inline data values

### Text case (critical)

Uppercase belongs to **Anton** (`font-display`): titles, city names, sheet titles, primary buttons. Small Hanken text is never uppercase.

- Section and card titles: `SectionHeader` / `text-title-lg font-bold text-ink`, normal case, no rule beside them.
- Small labels and metadata: `label-text` utility (13px · 600 · normal case — color NOT included, pair explicitly). Form labels: `<Label>` / `labelClass` from `ui/Label.tsx`. Never re-type the raw string.
- Don't chain facts with " · ": use a right-hand column, separate lines or a sentence (`Quedan 3 días` / `hasta el 28 sept`). Browser tab titles and user content are the exception.

### Marca

Todo vive en `src/components/Brand.tsx` (inline SVG, cero requests, funciona offline sin el SW): `<Wordmark size="sm" | "lg" | "xl" tone>` — mano en brick + "Andiamo" en Anton, uppercase, `tracking-tight`; **obligatorio en el header de cada pantalla**, en una sola línea con el nombre de la sección y las acciones (`PageHeader`). Además `<Mark>` (la mano sola, pintada con `currentColor`; aparece en vacíos —`EmptyState`—, en errores y al final de las listas largas —`ListEnd`—, nunca al lado de un dato), `<Lockup>` (login/404) y `<BrandDots>` (acento decorativo, tres puntos decrecientes). `tone="dark"` = mano y texto en crema.

Los assets rasterizados (favicon, iconos PWA, `og-image`) **se generan**, no se editan: master en `brand/logo-master.svg` → `npm run brand:build` (`scripts/build-brand.ts`, usa `ImageResponse` de `next/og`, sin deps nuevas) → `public/brand/*`, `public/icon-*`, `src/app/favicon.ico`. Los PNG se commitean. Detalle completo en `BRAND.md`.

Copy de marca (título, tagline, `SITE_URL`, path del og-image) en `src/lib/brand.ts` — no duplicar strings. La tarjeta de link (Word/WhatsApp/Slack) depende de tres cosas frágiles: `metadataBase` en `layout.tsx` (si no, `og:image` sale relativo y los crawlers lo tiran), la metadata repetida en `login/page.tsx` (`/` redirige ahí sin sesión, así que **esa** es la página que ve el crawler) y `"/brand/"` en `PUBLIC_PATHS` de `src/proxy.ts` (si no, la imagen contesta 307 a `/login`). Y una cuarta: `public/robots.txt` **no puede** llevar `Disallow: /` — LinkedInBot (y Slackbot, Twitterbot) obedecen robots.txt y, bloqueados, no leen los Open Graph de `/login`, así que la tarjeta sale vacía (pasó en 2026-10). Solo bloquea `/api/`; la privacidad la da la sesión y el no-indexado el `robots: { index: false }` de `layout.tsx`.

### Style conventions

- Cards: `rounded-xl` + `border border-border` + `card-shadow` (`cardClass`). **`border-2` is reserved for one thing: the gold "estás acá" card** (`/stops` and city header).
- No cards inside cards: rows inside a card are full-bleed and separated with `divide-y divide-border` (notes, documents, guides, search results). `/stops` keeps one card per city, flat, with its flag (product decision).
- Visited stops are one 46px row (check, flag, name, country, date) and recede with a paler surface and `ink-2`, never with `opacity` — they must stay readable.
- Modals/sheets: `rounded-t-3xl sm:rounded-3xl`, full width on mobile (Modal handles it). The main action goes in `SaveBar` (`ui/Modal.tsx`), last child of the form: always in view, also with the keyboard open (`--kb`, set by `lib/keyboard.ts`).
- Long forms: what almost never changes goes in `ui/Fold`, closed, with its summary in the row (see "Posición y estado").
- Buttons: `rounded-full`. Primary = brick + Anton uppercase + `hard-shadow-ink`, 50px. Secondary = `bg-surface-2`, no border. One primary per view.
- Inputs: `rounded-xl`, `bg-surface-2`, no border, 50px — use `Field`/`inputClass`/`Label` from `ui/`, never reimplement inline
- Type scale: named tokens in `@theme` — `text-caption` (12) · `text-meta` (13) · `text-title-sm` (14) · `text-title` (16) · `text-title-lg` (18) · `text-title-xl` (22) · `text-numeral` (26) · `text-reading` (15/1.65, long-form guide prose); standard Tailwind steps (`text-xs`…`text-7xl`) for everything else. **No arbitrary `text-[..px]`.**
- Type floor: **12px** (`text-caption`)
- Touch targets: **44px minimum everywhere** (`min-h-[44px]`, `rowActionBtn`, `h-11 w-11`; use negative margins to keep visual density)
- Transitions: `duration-150`
- Focus rings: `ring-brick`, full strength (`/40` was 1.8:1 on cream; WCAG asks 3:1)
- Icons (lucide): four sizes — 14 (inside text and chips) · 16 (rows and buttons) · 20 (tab bar, section) · 24 (alone) — always the default stroke of 2, so never pass `strokeWidth`
- Every screen has exactly one `h1` (`sr-only` where the header already names it)
- `text-wrap: balance` on Anton is set through `text-wrap-style`: the shorthand undoes `truncate`
- Flags carry their own hairline (`Flag.tsx`), so white ones don't dissolve into the card
- Wide screens (`lg`, 1024px): header and cards share `max-w-lg lg:max-w-4xl`. `/stops` (list + tools), `/stops/[slug]` (city, guide, expenses + documents, notes) and `/guias` go to two columns; reading and single-list screens stay in one at `lg:max-w-2xl`. Below 1024px nothing changes, and `loading.tsx` mirrors both
- UI copy is Spanish only: "Excursiones", "Salir de noche", "temas", "Texto". The slugs `nightlife` and `day-trips` stay — they are URLs and offline cache keys
- TabBar: floating rounded bar, fixed over the content; active item `text-brick-ink` on a `bg-brick-bg` pill (`motion.span layoutId="tab-pill"`). Every page's `<main>` ends with `pb-tabbar` so its last item clears the bar.
- Fixed bottom overlays: offset with `max(0.875rem, env(safe-area-inset-bottom))` plus the bar's height (see Toast)
- `Modal` focuses `[autofocus]` first, then the body's first focusable — put `autoFocus` on the primary input. On mobile it's a bottom sheet with drag-to-dismiss (handle + header zone); `locked` blocks all close paths during mutations.
- `loading.tsx` skeletons must mirror the real layout (use `HeaderSkeleton` + `rounded-xl` cards) — no shape jumps on hydrate
- Segmented choices (2–4 options): `SegmentedControl` from `ui/` instead of adjacent buttons or a select
<!-- END:nextjs-agent-rules -->
