import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Globe } from "lucide-react";
import { getTripDoc, getTripDocs, readDocMarkdown } from "@/lib/guides";
import { GuideMarkdown } from "@/components/guides/GuideMarkdown";
import { HashScroller } from "@/components/HashScroller";
import { PageHeader } from "@/components/PageHeader";
import { cardClass } from "@/components/ui/Card";
import { messages } from "@/lib/i18n";
import { asLang } from "@/lib/i18n/lang";

/** Trip-wide docs ("El viaje": Eurail, presupuesto, packing list). They read
 *  here rather than under /guias because they belong with the trip-wide notes
 *  and documents, not with a country's guide. Static like the guide docs —
 *  the edge proxy is what gates them. In the demo `getTripDocs()` is empty, so
 *  there are no params and every URL 404s (`dynamicParams = false`). */
export const dynamicParams = false;

export function generateStaticParams() {
  return getTripDocs().map((doc) => ({ doc: doc.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; doc: string }>;
}): Promise<Metadata> {
  const { lang: langParam, doc: docSlug } = await params;
  const lang = asLang(langParam);
  const t = messages(lang).meta;
  const found = getTripDoc(docSlug, lang);
  return { title: found ? t.tripDoc(found.doc.title) : t.general };
}

/** Drops the first h1 when it repeats the page header (titles come from it). */
function stripLeadingH1(markdown: string): string {
  return markdown.replace(/^\s*#\s+[^\n]+\n/, "");
}

export default async function TripDocPage({ params }: { params: Promise<{ lang: string; doc: string }> }) {
  const { lang: langParam, doc: docSlug } = await params;
  const lang = asLang(langParam);
  const t = messages(lang).general;
  const found = getTripDoc(docSlug, lang);
  if (!found) notFound();

  const markdown = stripLeadingH1(await readDocMarkdown(found.doc.file));

  return (
    <div className="min-h-full bg-canvas">
      <PageHeader subtitle={found.doc.title} />

      <main className="px-4 py-5 max-w-lg lg:max-w-2xl mx-auto pb-tabbar">
        <HashScroller />
        <Link
          href="/general"
          className="inline-flex items-center gap-1.5 -mt-3 mb-1 min-h-[44px] label-text text-ink-2 hover:text-ink transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick rounded-lg"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span className="truncate max-w-[16rem]">{t.back}</span>
        </Link>

        <article className={`${cardClass} px-4 py-5 animate-fade-in`}>
          <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border">
            <Globe size={24} className="text-brick shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm text-ink-2">{t.trip}</p>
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
