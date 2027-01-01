import { ArrowUpRight, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { login } from "@/app/actions/auth";
import { Lockup } from "@/components/Brand";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { cardClass } from "@/components/ui/Card";
import { isAuthenticated } from "@/lib/auth";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { brandCard } from "@/lib/brand";
import { messages } from "@/lib/i18n";
import { asLang } from "@/lib/i18n/lang";
import { DEMO_URL, IS_DEMO } from "@/lib/demo";

// `/` redirige acá cuando no hay sesión, así que ESTA es la página que ve un
// crawler al desplegar la tarjeta del link (Word, WhatsApp, Slack). El título
// tiene que ser el de la marca, no "Acceder".
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return brandCard(asLang((await params).lang));
}

interface Props {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ error?: string; from?: string }>;
}

const CARD = `w-full ${cardClass} p-5`;

export default async function LoginPage({ params, searchParams }: Props) {
  const t = messages(asLang((await params).lang));
  const { error: errorCode, from = "/" } = await searchParams;
  const errorCopy: Record<string, string> = {
    empty: t.login.errorEmpty,
    password: t.login.errorPassword,
    throttled: t.login.errorThrottled,
  };
  const error = errorCode ? (errorCopy[errorCode] ?? errorCopy.password) : null;

  if (await isAuthenticated()) {
    const isSafePath = /^\/(?![/\\])/.test(from);
    redirect(isSafePath ? from : "/");
  }

  return (
    <main className="min-h-full flex flex-col items-center justify-center bg-canvas px-4 py-10 gap-7">
      <div className="animate-slide-up">
        <Lockup size="xl" tagline={t.brand.tagline} />
      </div>

      <div className="w-full max-w-sm flex flex-col gap-4">
        {IS_DEMO ? (
          /* Primera impresión de quien llega desde el CV: una sola tarjeta que
             dice qué es, con el botón a la vista. No hay presentación aparte ni
             nada que elegir: quién sos lo resuelve el server (siempre Bruno) —
             ver actions/auth.ts. El link a Spitwise vive en DemoBanner. */
          <form action={login} className={`${CARD} animate-slide-up stagger-2`}>
            <input type="hidden" name="from" value={from} />
            <h1 className="mb-1.5 text-title-lg font-bold text-ink">
              {t.login.demoTitle}
            </h1>
            <p className="text-title leading-relaxed text-ink-2">
              {t.login.demoBody}
            </p>
            <p className="mt-2 text-title leading-relaxed text-ink-2">
              {t.login.demoReset}
            </p>
            <Button type="submit" variant="primary" className="mt-4 w-full min-h-[52px]">
              {t.login.enterDemo}
            </Button>
            <p className="mt-2.5 text-caption text-ink-3 text-center text-balance">
              {t.login.demoStack}
            </p>
          </form>
        ) : (
          <>
            {/* Puerta principal: casi todo el tráfico de andiamo.lat llega desde
                el CV, así que la demo es el único focal de la pantalla y la
                contraseña se pliega abajo. */}
            <section className={`${CARD} animate-slide-up stagger-2`}>
              <h1 className="mb-1.5 text-title-lg font-bold text-ink">{t.login.prodTitle}</h1>
              <p className="text-title leading-relaxed text-ink-2">
                {t.login.prodBody}
              </p>

              <Button
                variant="primary"
                href={DEMO_URL}
                rel="noopener"
                className="mt-4 w-full min-h-[52px] gap-2"
              >
                {t.login.enterDemo}
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Button>
              <p className="mt-2.5 text-caption text-ink-3 text-center text-balance">
                {t.login.prodStack}
              </p>
            </section>

            {/* El gate no compite con el CTA: vive plegado y se abre solo cuando
                hay un error que mostrar. `<details>` nativo — la pantalla sigue
                funcionando sin JS, igual que el resto del login. */}
            <details open={error !== null} className="group animate-slide-up stagger-3">
              <summary className="flex items-center justify-center gap-1 min-h-[44px] cursor-pointer list-none text-sm font-semibold text-ink-2 hover:text-ink transition-colors duration-150 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick [&::-webkit-details-marker]:hidden">
                <ChevronRight
                  className="w-3.5 h-3.5 transition-transform duration-150 group-open:rotate-90 motion-reduce:transition-none"
                  aria-hidden="true"
                />
                {t.login.gate}
              </summary>

              <form action={login} className={`${CARD} mt-2 space-y-4`}>
                <input type="hidden" name="from" value={from} />

                <Field
                  label={t.login.password}
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  enterKeyHint="go"
                  autoFocus={error !== null}
                  aria-describedby={error ? "login-error" : undefined}
                  aria-invalid={errorCode === "password" || errorCode === "empty" || undefined}
                />

                <Button type="submit" variant="primary" className="w-full">
                  {t.login.enter}
                </Button>

                {/* Región siempre presente: si apareciera recién con el error,
                    algunos lectores de pantalla no anuncian el primero. */}
                <p
                  id="login-error"
                  role="alert"
                  aria-live="polite"
                  className="text-danger text-sm font-semibold empty:hidden"
                >
                  {error}
                </p>
              </form>
            </details>
          </>
        )}
        {/* Fuera de la tarjeta: no compite con el botón. */}
        <LanguageSwitch className="self-center animate-slide-up stagger-3" />
      </div>
    </main>
  );
}
