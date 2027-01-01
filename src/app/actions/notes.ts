"use server";

import { after } from "next/server";
import { db, isRecordMissing } from "@/lib/db";
import { notifyNotesChanged } from "@/lib/spitwise";
import { requireAuth } from "@/lib/auth";
import { parseForm, CreateNoteSchema, UpdateNoteSchema, derivedTitle } from "./_schemas";
import { messages } from "@/lib/i18n";
import { keepStored } from "@/lib/i18n/content";
import { revalidateApp } from "@/lib/i18n/revalidate";
import { requestLang } from "@/lib/i18n/server";

export async function createNote(formData: FormData) {
  await requireAuth();
  const lang = await requestLang();

  const parsed = parseForm(formData, CreateNoteSchema, lang);
  if (!parsed.ok) return { error: parsed.error };
  const { slug, stopId, title: rawTitle, body, pinned } = parsed.data;

  try {
    await db.note.create({
      data: {
        stopId: stopId ?? null,
        title: derivedTitle(rawTitle, body, lang),
        body,
        pinned,
      },
    });
  } catch (e) {
    if (isRecordMissing(e)) return { error: messages(lang).errors.stopNotFound };
    throw e;
  }

  revalidateApp(slug ? `/stops/${slug}` : "/general");
  revalidateApp("/search");
  after(() => notifyNotesChanged());
}

export async function toggleNotePin(id: string, path: string) {
  await requireAuth();
  const t = messages(await requestLang()).errors;
  const note = await db.note.findUnique({ where: { id }, select: { pinned: true } });
  // Returning undefined read as success to useOptimisticList, which kept the
  // optimistic pin on screen even though nothing was written.
  if (!note) return { error: t.noteNotFound };
  try {
    await db.note.update({ where: { id }, data: { pinned: !note.pinned } });
  } catch (e) {
    if (isRecordMissing(e)) return { error: t.noteNotFound };
    throw e;
  }
  revalidateApp(path);
  // /search renders pinned notes first — same rule as every other note mutation.
  revalidateApp("/search");
  after(() => notifyNotesChanged());
}

export async function deleteNote(id: string, path: string) {
  await requireAuth();
  try {
    await db.note.delete({ where: { id } });
  } catch (e) {
    // Already gone (double-tap delete) — the desired state holds
    if (!isRecordMissing(e)) throw e;
  }
  revalidateApp(path);
  revalidateApp("/search");
  after(() => notifyNotesChanged());
}

export async function updateNote(id: string, formData: FormData, path: string) {
  await requireAuth();
  const lang = await requestLang();

  const parsed = parseForm(formData, UpdateNoteSchema, lang);
  if (!parsed.ok) return { error: parsed.error };
  let { title: rawTitle, body } = parsed.data;

  // Same as updateDocument: untouched English text keeps the stored original.
  if (lang !== "es") {
    const stored = await db.note.findUnique({ where: { id }, select: { title: true, body: true } });
    if (stored) {
      rawTitle = keepStored(rawTitle, stored.title, lang);
      body = keepStored(body, stored.body, lang);
    }
  }

  try {
    await db.note.update({
      where: { id },
      data: {
        title: derivedTitle(rawTitle, body, lang),
        body,
      },
    });
  } catch (e) {
    if (isRecordMissing(e)) return { error: messages(lang).errors.noteNotFound };
    throw e;
  }
  revalidateApp(path);
  revalidateApp("/search");
  after(() => notifyNotesChanged());
}
