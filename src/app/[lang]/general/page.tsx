import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, FileText } from "lucide-react";
import { db } from "@/lib/db";
import { getTripDocs } from "@/lib/guides";
import { cardClass } from "@/components/ui/Card";
import { requireAuth } from "@/lib/auth";
import { NotesPanel } from "@/components/NotesPanel";
import { DocumentsPanel } from "@/components/DocumentsPanel";
import { LogoutButton } from "@/components/LogoutButton";
import { DownloadTripButton } from "@/components/DownloadTripButton";
import { PageHeader } from "@/components/PageHeader";
import { HashScroller } from "@/components/HashScroller";
import { messages } from "@/lib/i18n";
import { asLang } from "@/lib/i18n/lang";
import { localizeDoc, localizeNote } from "@/lib/i18n/content";
import { LanguageSwitch } from "@/components/LanguageSwitch";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: messages(asLang((await params).lang)).meta.general };
}

export default async function GeneralPage({ params }: Props) {
  await requireAuth();
  const lang = asLang((await params).lang);
  const t = messages(lang).general;
  // Trip-wide guide docs (Eurail, presupuesto, packing list) read here, not
  // under /guias: they are about the trip, not about a country. Empty in the
  // demo, which drops them from the manifest.
  const tripDocs = getTripDocs(lang);
  const [notes, documents] = await Promise.all([
    db.note.findMany({
      where: { stopId: null },
      orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
    }),
    db.document.findMany({
      where: { stopId: null },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  return (
    <div className="min-h-full bg-canvas">
      <PageHeader subtitle={t.title} />

      <main className="px-4 py-5 max-w-lg lg:max-w-2xl mx-auto space-y-4 pb-tabbar">
        <h1 className="sr-only">{t.title}</h1>
        <HashScroller />

        {tripDocs.length > 0 && (
          <section className="animate-fade-in">
            <h2 className="mb-2 text-title-lg font-bold text-ink">{t.trip}</h2>
            <div className={`${cardClass} divide-y divide-border`}>
              {tripDocs.map((doc) => (
                <Link
                  key={doc.slug}
                  href={`/general/${doc.slug}`}
                  className="flex items-center gap-3 min-h-[52px] px-4 py-2.5 transition-colors duration-150 hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick focus-visible:ring-inset"
                >
                  <FileText size={16} className="text-ink-3 shrink-0" aria-hidden="true" />
                  <span className="flex-1 min-w-0 text-title font-semibold text-ink truncate">
                    {doc.title}
                  </span>
                  <ChevronRight size={14} className="text-border-strong shrink-0" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>
        )}

        <div id="notas" className="scroll-mt-20">
          <NotesPanel
            stopId={null}
            slug={null}
            notes={notes.map((n) => localizeNote(n, lang))}
            path="/general"
          />
        </div>

        <DocumentsPanel
          stopId={null}
          slug={null}
          documents={documents.map((d) => ({
            ...localizeDoc(d, lang),
            docDate: d.docDate ? d.docDate.toISOString().slice(0, 10) : null,
          })) as Parameters<typeof DocumentsPanel>[0]["documents"]}
          path="/general"
        />

        <DownloadTripButton />

        <div>
          <LanguageSwitch className="w-full" />
          <LogoutButton className="w-full" />
        </div>
      </main>
    </div>
  );
}
