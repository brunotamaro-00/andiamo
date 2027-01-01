import { NextRequest } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { db } from "@/lib/db";
import { IS_DEMO } from "@/lib/demo";
import {
  labelFromFileName,
  parseDocDate,
  parseDocKind,
  persistUploadedDocument,
  rejectOversizedBody,
  validateUploadFile,
} from "@/lib/document-upload";
import { messages } from "@/lib/i18n";
import { revalidateApp } from "@/lib/i18n/revalidate";
import { requestLang } from "@/lib/i18n/server";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  if (!(await isAuthenticated())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const t = messages(await requestLang());

  // The UI already hides file upload in demo mode; this keeps a hand-crafted
  // request from hitting R2 with no credentials and 500ing.
  if (IS_DEMO) {
    return Response.json(
      { error: t.errors.demoNoUpload },
      { status: 403 },
    );
  }

  const oversized = rejectOversizedBody(req);
  if (oversized) return Response.json({ error: t.docs.fileTooBig }, { status: oversized.status });

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const label = ((formData.get("label") as string) ?? "").trim();
  const note = ((formData.get("note") as string) ?? "").trim();
  // Untrusted: an out-of-enum value used to reach db.document.create and blow up
  // *after* the file was already in R2, 500ing without a JSON body.
  const kind = parseDocKind(formData.get("kind"));
  const stopId = (formData.get("stopId") as string) || null;
  const docDate = parseDocDate((formData.get("docDate") as string) ?? "");

  const invalid = validateUploadFile(file);
  if (invalid) {
    const error = invalid.status === 413 ? t.docs.fileTooBig : t.docs.fileBadType;
    return Response.json({ error }, { status: invalid.status });
  }

  if (stopId && !(await db.stop.findUnique({ where: { id: stopId }, select: { id: true } }))) {
    return Response.json({ error: t.errors.stopGone }, { status: 422 });
  }

  try {
    const doc = await persistUploadedDocument({
      file: file!,
      label: label || labelFromFileName(file!.name),
      note: note || null,
      kind,
      stopId,
      docDate,
    });
    // The client's router.refresh() only refreshes the route it's on. /search
    // indexes document text and would keep missing this one for the whole
    // staleTimes window — the voucher you just uploaded, unfindable.
    revalidateApp("/search");
    revalidateApp(stopId ? "/stops/[slug]" : "/general", "page");
    return Response.json({ id: doc.id });
  } catch (e) {
    // persistUploadedDocument already rolled the R2 object back. Answer with JSON
    // so the client shows a real message instead of "No se pudo subir el archivo".
    console.error("[documents/upload] persist failed:", e);
    return Response.json({ error: t.errors.docNotSaved }, { status: 500 });
  }
}
