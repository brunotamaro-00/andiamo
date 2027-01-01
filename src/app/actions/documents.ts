"use server";

import { after } from "next/server";
import { db, isRecordMissing } from "@/lib/db";
import { notifyDocumentsChanged } from "@/lib/spitwise";
import { requireAuth } from "@/lib/auth";
import { DocumentKind } from "@/generated/prisma/enums";
import { parseForm, CreateDocumentLinkSchema, UpdateDocumentSchema } from "./_schemas";
import { messages } from "@/lib/i18n";
import { keepStored } from "@/lib/i18n/content";
import { revalidateApp } from "@/lib/i18n/revalidate";
import { requestLang } from "@/lib/i18n/server";

export async function createDocumentLink(formData: FormData) {
  await requireAuth();
  const lang = await requestLang();

  const parsed = parseForm(formData, CreateDocumentLinkSchema, lang);
  if (!parsed.ok) return { error: parsed.error };
  const { slug, stopId, label, note, kind, docDate, url } = parsed.data;

  try {
    await db.document.create({
      data: {
        stopId: stopId ?? null,
        label,
        note: note || null,
        kind: (kind as DocumentKind) ?? "other",
        source: "link",
        externalUrl: url,
        docDate: docDate ? new Date(docDate) : null,
      },
    });
  } catch (e) {
    if (isRecordMissing(e)) return { error: messages(lang).errors.stopNotFound };
    throw e;
  }

  revalidateApp(slug ? `/stops/${slug}` : "/general");
  // /search indexes document.label — notes.ts already does this.
  revalidateApp("/search");
  // Uploads ping from persistUploadedDocument; links have no other path.
  after(() => notifyDocumentsChanged());
}

export async function updateDocument(id: string, formData: FormData, path: string) {
  await requireAuth();
  const lang = await requestLang();

  const parsed = parseForm(formData, UpdateDocumentSchema, lang);
  if (!parsed.ok) return { error: parsed.error };
  const { kind, docDate, url } = parsed.data;
  let { label, note } = parsed.data;

  // The form was filled with the English version of a Spanish row: what came
  // back untouched must not overwrite the original.
  if (lang !== "es") {
    const stored = await db.document.findUnique({
      where: { id },
      select: { label: true, note: true },
    });
    if (stored) {
      label = keepStored(label, stored.label, lang);
      note = keepStored(note, stored.note ?? "", lang);
    }
  }

  try {
    await db.document.update({
      where: { id },
      data: {
        label,
        note: note || null,
        kind: (kind as DocumentKind) ?? "other",
        docDate: docDate ? new Date(docDate) : null,
        // Only link documents send a URL; uploads omit it and keep their file.
        ...(url !== undefined ? { externalUrl: url } : {}),
      },
    });
  } catch (e) {
    if (isRecordMissing(e)) return { error: messages(lang).errors.docNotFound };
    throw e;
  }

  revalidateApp(path);
  revalidateApp("/search");
  after(() => notifyDocumentsChanged());
}

export async function deleteDocument(id: string, path: string) {
  await requireAuth();

  const doc = await db.document.findUnique({ where: { id }, select: { storagePath: true } });

  // DB first, R2 after — same order as deleteStop. Deleting the file first meant
  // that any DB failure other than "already gone" left the row pointing at a
  // storagePath that no longer existed, so /api/documents/[id] 404'd forever.
  // The reverse leaves at worst an orphaned file, which is recoverable.
  try {
    await db.document.delete({ where: { id } });
  } catch (e) {
    // Already gone (double-tap delete) — the desired state holds
    if (!isRecordMissing(e)) throw e;
  }

  if (doc?.storagePath) {
    const { deleteFromR2 } = await import("@/lib/r2");
    await deleteFromR2(doc.storagePath).catch(() => {});
  }

  revalidateApp(path);
  revalidateApp("/search");
  after(() => notifyDocumentsChanged());
}
