import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getRoutedGuides, getDoc, guideDocs, readDocMarkdown } from "@/lib/guides";
import { demoDocMarkdown } from "@/lib/guides-demo";
import { IS_DEMO } from "@/lib/demo";
import { GuideMarkdown } from "@/components/guides/GuideMarkdown";
import { HashScroller } from "@/components/HashScroller";
import { PageHeader } from "@/components/PageHeader";
import { Flag } from "@/components/Flag";
import { cardClass } from "@/components/ui/Card";
import { messages } from "@/lib/i18n";
import { asLang } from "@/lib/i18n/lang";

export const dynamicParams = false;

export function generateStaticParams() {
  return getRoutedGuides().flatMap((guide) =>
    guideDocs(guide).map((doc) => ({ guide: guide.slug, doc: doc.slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; guide: string; doc: string }>;
}): Promise<Metadata> {
  const { lang: langParam, guide: guideSlug, doc: docSlug } = await params;
  const lang = asLang(langParam);
  const found = getDoc(guideSlug, docSlug, lang);
  if (!found) return { title: messages(lang).meta.guides };
  const scope = found.city ? `${found.city.title} · ${found.guide.title}` : found.guide.title;
  return { title: `${found.doc.title} · ${scope} · Andiamo` };
}

/** Drops the first h1 when it repeats the page header (titles come from it). */
function stripLeadingH1(markdown: string): string {
  return markdown.replace(/^\s*#\s+[^\n]+\n/, "");
}

export default async function GuideDocPage({
  params,
}: {
  params: Promise<{ lang: string; guide: string; doc: string }>;
}) {
  const { lang: langParam, guide: guideSlug, doc: docSlug } = await params;
  const lang = asLang(langParam);
  const found = getDoc(guideSlug, docSlug, lang);
  if (!found) notFound();

  // The demo shows the file's structure, never the real research (guides-demo.ts)
  const markdown = IS_DEMO
    ? demoDocMarkdown({
        docSlug: found.doc.slug,
        cityPrefix: found.city?.slug,
        place: found.city?.title ?? found.guide.title,
        isDayTrip: found.isDayTrip,
        lang,
      })
    : stripLeadingH1(await readDocMarkdown(found.doc.file));

  return (
    <div className="min-h-full bg-canvas">
      <PageHeader subtitle={found.doc.title} />

      <main className="px-4 py-5 max-w-lg lg:max-w-2xl mx-auto pb-tabbar">
        <HashScroller />
        <Link
          href={`/guias/${found.guide.slug}`}
          className="inline-flex items-center gap-1.5 -mt-3 mb-1 min-h-[44px] label-text text-ink-2 hover:text-ink transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick rounded-lg"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span className="truncate max-w-[16rem]">
            {found.city ? `${found.guide.title}, ${found.city.title}` : found.guide.title}
          </span>
        </Link>

        <article className={`${cardClass} px-4 py-5 animate-fade-in`}>
          <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border">
            <Flag flag={found.guide.countryFlag} className="text-2xl leading-none" />
            <div className="min-w-0">
              {found.city && (
                <p className="text-sm text-ink-2">
                  {found.city.title}
                </p>
              )}
              <h1 className="font-display uppercase text-2xl leading-tight text-ink">
                {found.doc.title}
              </h1>
            </div>
          </div>
          <GuideMarkdown markdown={markdown} lang={lang} />
        </article>
      </main>
    </div>
  );
}
