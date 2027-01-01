"use client";

import { useState, useRef, useId, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  BedDouble, Ticket, Car, TrainFront, ShieldCheck, Plane, FileText,
  ArrowUpRight, Trash2, Plus, Upload, AlertCircle, Loader2, Download, Pencil,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { DocumentKind } from "@/generated/prisma/enums";
import { createDocumentLink, updateDocument, deleteDocument } from "@/app/actions/documents";
import { fetchWithTimeout, TIMEOUT_INTERACTIVE_MS } from "@/lib/fetch-timeout";
import { haptics } from "@/lib/haptics";
import { isTempId, tempId } from "@/lib/temp-id";
import { useOptimisticList } from "@/lib/use-optimistic-list";
import { Card, SectionHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal, SaveBar } from "@/components/ui/Modal";
import { Field, SelectField, TextareaField, inputClass, labelClass } from "@/components/ui/Field";
import { EmptyState } from "@/components/ui/EmptyState";
import { InlineDeleteConfirm } from "@/components/ui/InlineDeleteConfirm";
import { MutationErrorBanner } from "@/components/ui/MutationErrorBanner";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useToast } from "@/components/ui/Toast";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { IS_DEMO } from "@/lib/demo";
import { rowActionBtn as actionBtn } from "@/components/ui/row-action";
import { useLang, useT } from "@/components/LanguageProvider";
import type { Lang } from "@/lib/i18n/lang";

/* Keep in sync with the server route validation. */
const MAX_BYTES = 20 * 1024 * 1024;
const ALLOWED_EXT = ["pdf", "jpg", "jpeg", "png", "webp"];
const ACCEPT = ".pdf,.jpg,.jpeg,.png,.webp";

interface Document {
  id: string;
  label: string;
  note: string | null;
  kind: string;
  source: string;
  fileName: string | null;
  externalUrl: string | null;
  sizeBytes: number | null;
  docDate: string | null;
}

// `satisfies Record<DocumentKind, string>` makes the compiler reject a missing kind:
// DOCUMENT_KINDS feeds the edit <select>, so a kind without an <option> made the
// browser fall back to the first one and silently rewrite the document on save.
function useKindLabel(): (kind: string) => string {
  const kinds: Record<string, string> = useT().docs.kinds satisfies Record<DocumentKind, string>;
  return (kind) => kinds[kind] ?? kind;
}

const KIND_ICON: Record<string, LucideIcon> = {
  checkin:   BedDouble,
  voucher:   Ticket,
  ticket:    Ticket,
  carRental: Car,
  train:     TrainFront,
  insurance: ShieldCheck,
  flight:    Plane,
  other:     FileText,
} satisfies Record<DocumentKind, LucideIcon>;

// Ordered by the schema enum, so the <select> can never drift from the DB.
const DOCUMENT_KINDS: string[] = Object.values(DocumentKind);

/** Format a YYYY-MM-DD entry/reservation date for display (UTC-anchored). */
function formatDocDate(dateStr: string | null, lang: Lang): string | null {
  if (!dateStr) return null;
  const d = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString(lang === "en" ? "en-US" : "es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Sort docs by their entry/reservation date, soonest first; dateless docs last. */
function sortByDate(docs: Document[]): Document[] {
  return [...docs].sort((a, b) => {
    if (a.docDate && b.docDate) return a.docDate.localeCompare(b.docDate);
    if (a.docDate) return -1;
    if (b.docDate) return 1;
    return 0;
  });
}

interface DocumentsPanelProps {
  stopId: string | null;
  slug: string | null;
  documents: Document[];
  path: string;
}

type DocAction =
  | { type: "delete"; id: string }
  | { type: "add"; doc: Document }
  | { type: "update"; doc: Document };

const docActionBtnClass =
  "flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-surface-2 px-4 py-2 text-title font-semibold text-ink min-h-[50px] transition-colors duration-150 hover:bg-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brick disabled:opacity-40";

/** Downloads an uploaded file to the device. On mobile, prefers the native
 *  share sheet (Save to Files / Photos). Offline cache is automatic via the
 *  service worker whenever the file is fetched (open or download). */
function DownloadDocButton({
  docId, fileName,
}: {
  docId: string;
  fileName: string | null;
}) {
  const t = useT();
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const url = `/api/documents/${docId}`;
  const name = fileName?.trim() || `documento-${docId}`;

  async function handleDownload() {
    if (saving) return;
    setSaving(true);
    try {
      // With no deadline a stalled socket never rejected, so the spinner spun
      // and `saving` never cleared — at the hostel desk, with the voucher
      // already in DOCS_CACHE and reachable on a second tap.
      const res = await fetchWithTimeout(url, {}, TIMEOUT_INTERACTIVE_MS);
      if (!res.ok) throw new Error("fetch failed");
      const blob = await res.blob();
      // Guard against saving a web page as a boarding pass. Uploaded documents
      // are PDFs and images; an HTML body here means something served a page
      // instead of the file (an offline fallback, a login redirect). Saving it
      // under the name "voucher.pdf" is worse than failing — you find out at
      // the check-in desk.
      if (blob.type.startsWith("text/html")) throw new Error("not a file");
      const type = blob.type || "application/octet-stream";
      const file = new File([blob], name, { type });

      // iOS / Android: share sheet → "Guardar en Archivos" / Downloads
      if (
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({ files: [file], title: name });
        return;
      }

      // Desktop / browsers without file sharing: trigger a real download
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = name;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (err) {
      // User dismissed the share sheet — not an error
      if (err instanceof DOMException && err.name === "AbortError") return;
      toast(
        err instanceof Error && err.message === "not a file"
          ? t.docs.downloadOffline
          : t.docs.downloadError,
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={saving}
      aria-label={t.docs.downloadLabel}
      className={docActionBtnClass}
    >
      {saving ? (
        <Loader2 size={14} className="animate-spin" aria-hidden="true" />
      ) : (
        <Download size={14} aria-hidden="true" />
      )}
      {saving ? "…" : t.docs.download}
    </button>
  );
}

export function DocumentsPanel({ stopId, slug, documents, path }: DocumentsPanelProps) {
  const t = useT();
  const lang = useLang();
  const kindLabel = useKindLabel();
  // The demo deploy has no R2 credentials, so /api/documents/upload would 500.
  // Adding by link still works, which is what the demo seed uses anyway.
  const addMode = IS_DEMO ? "link" : "upload";
  const [mode, setMode] = useState<"link" | "upload" | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const { toast } = useToast();

  const { items: optimisticDocs, mutate, mutationError, isPending } = useOptimisticList(
    documents,
    (state, action: DocAction) => {
      switch (action.type) {
        case "delete":
          return state.filter((d) => d.id !== action.id);
        case "add":
          return [...state, action.doc];
        case "update":
          return state.map((d) => (d.id === action.doc.id ? action.doc : d));
      }
    }
  );

  const sortedDocs = useMemo(() => sortByDate(optimisticDocs), [optimisticDocs]);
  const openDoc = openId ? optimisticDocs.find((d) => d.id === openId) ?? null : null;

  function handleDelete(id: string) {
    // deleteDocument swallows P2025 as success — a lie for a row whose create is
    // still in flight: it reported "Documento borrado" and the doc came back.
    if (isTempId(id)) return;
    setOpenId(null);
    haptics.warning();
    mutate({ type: "delete", id }, () => deleteDocument(id, path), t.docs.deleteError, () => toast(t.docs.deleted));
  }

  function handleUpdate(doc: Document, formData: FormData) {
    const updated: Document = {
      ...doc,
      label: (formData.get("label") as string)?.trim() || doc.label,
      note: ((formData.get("note") as string) ?? "").trim() || null,
      kind: (formData.get("kind") as string) || doc.kind,
      docDate: (formData.get("docDate") as string) || null,
      externalUrl:
        doc.source === "link" ? (formData.get("url") as string) || doc.externalUrl : doc.externalUrl,
    };
    if (isTempId(doc.id)) return;
    setEditError(null);
    haptics.success();
    // Closes on success only: label/nota/fecha/url used to be lost with the
    // unmounted sheet whenever the save failed.
    mutate(
      { type: "update", doc: updated },
      () => updateDocument(doc.id, formData, path),
      t.docs.saveError,
      () => {
        setOpenId(null);
        toast(t.docs.updated);
      },
      (msg) => setEditError(msg),
    );
  }

  function handleAddLink(formData: FormData) {
    if (stopId) formData.set("stopId", stopId);
    if (slug) formData.set("slug", slug);
    const temp: Document = {
      id: tempId(),
      label: (formData.get("label") as string) || "—",
      note: ((formData.get("note") as string) ?? "").trim() || null,
      kind: (formData.get("kind") as string) || "other",
      source: "link",
      fileName: null,
      externalUrl: (formData.get("url") as string) || null,
      sizeBytes: null,
      docDate: (formData.get("docDate") as string) || null,
    };
    setLinkError(null);
    haptics.success();
    mutate(
      { type: "add", doc: temp },
      () => createDocumentLink(formData),
      t.docs.linkError,
      () => {
        setMode(null);
        toast(t.docs.linkAdded);
      },
      (msg) => setLinkError(msg),
    );
  }

  return (
    <Card>
      <SectionHeader
        title={t.docs.title}
        count={optimisticDocs.length > 0 ? optimisticDocs.length : undefined}
        action={
          <Button variant="ghost" size="sm" onClick={() => setMode(addMode)}>
            <Plus size={14} aria-hidden="true" />
            {t.common.add}
          </Button>
        }
      />

      <MutationErrorBanner message={mutationError} />

      {optimisticDocs.length === 0 ? (
        <EmptyState
          title={t.docs.emptyTitle}
          description={IS_DEMO ? t.docs.emptyBodyDemo : t.docs.emptyBody}
          action={
            <Button variant="primary" size="sm" onClick={() => setMode(addMode)}>
              <Upload size={14} aria-hidden="true" />
              {t.docs.addTitle}
            </Button>
          }
        />
      ) : (
        <div
          className={`-mx-4 -mb-4 divide-y divide-border border-t border-border transition-opacity ${isPending ? "opacity-70" : ""}`}
        >
          {sortedDocs.map((doc) => {
            const Icon = KIND_ICON[doc.kind] ?? FileText;
            const date = formatDocDate(doc.docDate, lang);
            return (
              <div
                key={doc.id}
                className="flex items-center gap-1 pr-2"
              >
                {/* Tapping the row opens the detail sheet (edit/delete). */}
                <button
                  onClick={() => setOpenId(doc.id)}
                  disabled={isTempId(doc.id)}
                  className="flex min-h-[64px] min-w-0 flex-1 items-center gap-3 py-3 pl-4 text-left transition-colors hover:bg-surface-2/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brick disabled:cursor-default"
                  aria-label={t.docs.view(doc.label)}
                >
                  <KindIcon icon={Icon} />
                  <div className="min-w-0">
                    <p className="truncate text-title font-semibold text-ink">{doc.label}</p>
                    <p className="flex flex-wrap gap-x-3 text-meta text-ink-2">
                      <span>{kindLabel(doc.kind)}</span>
                      {date && <span>{date}</span>}
                    </p>
                    {doc.note && (
                      <p className="truncate text-meta text-ink-3">
                        {doc.note}
                      </p>
                    )}
                  </div>
                </button>
                {/* Explicit open icon — opens the document directly in one tap. */}
                <a
                  href={`/api/documents/${doc.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t.docs.openDoc(doc.label)}
                  className={`${actionBtn} text-brick hover:text-brick-hover hover:bg-surface-2`}
                >
                  <ArrowUpRight size={20} aria-hidden="true" />
                </a>
              </div>
            );
          })}
        </div>
      )}

      {mode !== null && (
        <AddDocumentModal
          initialMode={mode}
          stopId={stopId}
          onSubmitLink={handleAddLink}
          onClose={() => setMode(null)}
          linkError={linkError}
          linkBusy={isPending}
        />
      )}

      {openDoc && (
        <DocDetailModal
          doc={openDoc}
          onSave={(fd) => handleUpdate(openDoc, fd)}
          onDelete={() => handleDelete(openDoc.id)}
          onClose={() => setOpenId(null)}
          error={editError}
          busy={isPending}
        />
      )}
    </Card>
  );
}

/** Kind of document on its gold tint. The colour never travels alone: the name
 *  of the kind is always written beside it. */
function KindIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span
      aria-hidden="true"
      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold-bg text-gold-ink"
    >
      <Icon size={20} />
    </span>
  );
}

function DocEditForm({
  doc, onSave, onCancel, error, busy,
}: {
  doc: Document;
  onSave: (formData: FormData) => void;
  onCancel: () => void;
  error: string | null;
  busy: boolean;
}) {
  const t = useT();
  const kindLabel = useKindLabel();
  const [label, setLabel] = useState(doc.label);
  const [note, setNote] = useState(doc.note ?? "");
  const [kind, setKind] = useState(doc.kind);
  const [docDate, setDocDate] = useState(doc.docDate ?? "");
  const [url, setUrl] = useState(doc.externalUrl ?? "");

  function submit() {
    if (busy) return;
    const fd = new FormData();
    fd.set("label", label);
    fd.set("note", note);
    fd.set("kind", kind);
    fd.set("docDate", docDate);
    if (doc.source === "link") fd.set("url", url);
    onSave(fd);
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="space-y-3"
    >
      <Field
        label={t.docs.label}
        name="label"
        required
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        autoFocus
      />
      <TextareaField
        label={t.docs.note}
        name="note"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder={t.docs.noteEditPlaceholder}
      />
      <SelectField
        label={t.docs.kind}
        name="kind"
        value={kind}
        onChange={(e) => setKind(e.target.value)}
      >
        {DOCUMENT_KINDS.map((k) => (
          <option key={k} value={k}>
            {kindLabel(k)}
          </option>
        ))}
      </SelectField>
      <Field
        label={t.docs.date}
        name="docDate"
        type="date"
        value={docDate}
        onChange={(e) => setDocDate(e.target.value)}
        hint={t.docs.dateHint}
      />
      {doc.source === "link" && (
        <Field
          label="URL"
          name="url"
          type="url"
          required
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://..."
        />
      )}
      <MutationErrorBanner message={error} />
      <SaveBar>
        <Button type="button" variant="secondary" className="flex-1" onClick={onCancel} disabled={busy}>
          {t.common.cancel}
        </Button>
        <Button type="submit" variant="primary" className="flex-1" loading={busy}>
          {t.common.save}
        </Button>
      </SaveBar>
    </form>
  );
}

/** Per-document detail sheet: open/download the file, or switch to an inline
 *  edit form, or delete. Replaces the old row action icons. */
function DocDetailModal({
  doc, onSave, onDelete, onClose, error, busy,
}: {
  doc: Document;
  onSave: (formData: FormData) => void;
  onDelete: () => void;
  onClose: () => void;
  error: string | null;
  busy: boolean;
}) {
  const t = useT();
  const lang = useLang();
  const kindLabel = useKindLabel();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const Icon = KIND_ICON[doc.kind] ?? FileText;
  const date = formatDocDate(doc.docDate, lang);

  if (editing) {
    return (
      <Modal title={t.docs.editTitle} onClose={onClose} locked={busy}>
        {/* Controlled fields, not `<form action={fn}>` with defaultValue: React
            19 resets an action form's inputs once the action settles, so now
            that the sheet survives a failed save, the edits have to survive with
            it. */}
        <DocEditForm
          doc={doc}
          onSave={onSave}
          onCancel={() => setEditing(false)}
          error={error}
          busy={busy}
        />
      </Modal>
    );
  }

  return (
    <Modal title={t.docs.one} onClose={onClose}>
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <KindIcon icon={Icon} />
          <div className="min-w-0">
            <p className="text-title-lg font-bold leading-snug text-ink">{doc.label}</p>
            <p className="flex flex-wrap gap-x-3 text-meta text-ink-2">
              <span>{kindLabel(doc.kind)}</span>
              {date && <span>{date}</span>}
            </p>
          </div>
        </div>

        {doc.note && (
          <p className="text-title leading-relaxed text-ink-2 whitespace-pre-wrap">
            {doc.note}
          </p>
        )}

        <div className="flex items-center gap-2">
          {doc.source === "upload" && (
            <DownloadDocButton docId={doc.id} fileName={doc.fileName} />
          )}
          <a
            href={`/api/documents/${doc.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className={docActionBtnClass}
          >
            {t.common.open}
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>

        {confirming ? (
          <InlineDeleteConfirm label={doc.label} onConfirm={onDelete} onCancel={() => setConfirming(false)} />
        ) : (
          <div className="flex gap-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setEditing(true)}>
              <Pencil size={14} aria-hidden="true" />
              {t.common.edit}
            </Button>
            <Button type="button" variant="danger" className="flex-1" onClick={() => setConfirming(true)}>
              <Trash2 size={14} aria-hidden="true" />
              {t.common.delete}
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}

/** One "Agregar" modal for both sources; a segmented control switches
 *  between subir archivo y pegar link. */
function AddDocumentModal({
  initialMode, stopId, onSubmitLink, onClose, linkError, linkBusy,
}: {
  initialMode: "link" | "upload";
  stopId: string | null;
  onSubmitLink: (formData: FormData) => void;
  onClose: () => void;
  linkError: string | null;
  linkBusy: boolean;
}) {
  const t = useT();
  const [mode, setMode] = useState<"link" | "upload">(initialMode);
  const [uploadBusy, setUploadBusy] = useState(false);
  // The link form now also holds the sheet open while its mutation is in
  // flight, so either source can lock it.
  const busy = uploadBusy || linkBusy;

  return (
    <Modal title={t.docs.addTitle} onClose={onClose} locked={busy}>
      {/* Demo: only the link form exists, so the picker would offer a broken
          option (no R2 credentials on that deploy). */}
      {IS_DEMO ? null : (
        <SegmentedControl
          label={t.docs.source}
          value={mode}
          onChange={(v) => { if (!busy) setMode(v); }}
          options={[
            { value: "upload", label: t.docs.sourceFile },
            { value: "link", label: t.docs.sourceLink },
          ]}
        />
      )}
      {mode === "link" ? (
        <LinkForm onSubmit={onSubmitLink} onClose={onClose} error={linkError} busy={linkBusy} />
      ) : (
        <UploadForm stopId={stopId} onClose={onClose} onBusyChange={setUploadBusy} />
      )}
    </Modal>
  );
}

/** Controlled for the same reason as DocEditForm: the sheet now stays open when
 *  the mutation fails, and React 19 would otherwise have reset the fields. */
function LinkForm({
  onSubmit, onClose, error, busy,
}: {
  onSubmit: (formData: FormData) => void;
  onClose: () => void;
  error: string | null;
  busy: boolean;
}) {
  const t = useT();
  const kindLabel = useKindLabel();
  const [label, setLabel] = useState("");
  const [note, setNote] = useState("");
  const [kind, setKind] = useState("other");
  const [docDate, setDocDate] = useState("");
  const [url, setUrl] = useState("");

  function submit() {
    if (busy) return;
    const fd = new FormData();
    fd.set("label", label);
    fd.set("note", note);
    fd.set("kind", kind);
    fd.set("docDate", docDate);
    fd.set("url", url);
    onSubmit(fd);
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="space-y-3"
    >
        <Field
          label={t.docs.label}
          name="label"
          required
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder={t.docs.linkLabelPlaceholder}
        />
        <TextareaField
          label={t.docs.note}
          name="note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={t.docs.notePlaceholder}
        />
        <SelectField
          label={t.docs.kind}
          name="kind"
          value={kind}
          onChange={(e) => setKind(e.target.value)}
        >
          {DOCUMENT_KINDS.map((k) => (
            <option key={k} value={k}>
              {kindLabel(k)}
            </option>
          ))}
        </SelectField>
        <Field
          label={t.docs.date}
          name="docDate"
          type="date"
          value={docDate}
          onChange={(e) => setDocDate(e.target.value)}
          hint={t.docs.dateHint}
        />
        <Field
          label="URL"
          name="url"
          type="url"
          required
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://..."
          hint={t.docs.urlHint}
        />
        <MutationErrorBanner message={error} />
        <SaveBar>
          <Button type="button" variant="secondary" className="flex-1" onClick={onClose} disabled={busy}>
            {t.common.cancel}
          </Button>
          <Button type="submit" variant="primary" className="flex-1" loading={busy}>
            {t.common.save}
          </Button>
        </SaveBar>
    </form>
  );
}

/** No progress for this long = the connection died mid-upload. `xhr.onerror`
 *  does not fire for a socket that stays open and silent, which is exactly what
 *  hostel wifi does, and the sheet is `locked` while uploading: without this the
 *  promise never settles and the only way out of the modal is force-quitting
 *  the PWA. Measured between progress events, not from the start, so a genuinely
 *  slow 20 MB upload isn't cut off. */
const UPLOAD_STALL_MS = 30_000;

function uploadWithProgress(
  fd: FormData,
  onProgress: (pct: number) => void,
  registerAbort: (abort: () => void) => void,
): Promise<{ ok: boolean; status: number; body: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    let stallTimer: ReturnType<typeof setTimeout>;
    const armStallTimer = () => {
      clearTimeout(stallTimer);
      stallTimer = setTimeout(() => xhr.abort(), UPLOAD_STALL_MS);
    };
    const settle = (fn: () => void) => {
      clearTimeout(stallTimer);
      fn();
    };

    xhr.open("POST", "/api/documents/upload");
    registerAbort(() => xhr.abort());
    xhr.upload.onprogress = (e) => {
      armStallTimer();
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () =>
      settle(() =>
        resolve({
          ok: xhr.status >= 200 && xhr.status < 300,
          status: xhr.status,
          body: xhr.responseText,
        }),
      );
    xhr.onerror = () => settle(() => reject(new Error("network")));
    xhr.onabort = () => settle(() => reject(new UploadAbortedError()));
    armStallTimer();
    xhr.send(fd);
  });
}

class UploadAbortedError extends Error {
  constructor() {
    super("aborted");
    this.name = "UploadAbortedError";
  }
}

function UploadForm({
  stopId, onClose, onBusyChange,
}: {
  stopId: string | null; onClose: () => void; onBusyChange: (busy: boolean) => void;
}) {
  const t = useT();
  const kindLabel = useKindLabel();
  const router = useRouter();
  const fileInputId = useId();
  const { toast } = useToast();
  const [uploading, setUploadingState] = useState(false);
  const setUploading = (v: boolean) => {
    setUploadingState(v);
    onBusyChange(v);
  };
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [label, setLabel] = useState("");
  const [note, setNote] = useState("");
  const [kind, setKind] = useState("other");
  const [docDate, setDocDate] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<(() => void) | null>(null);

  function validate(file: File): string | null {
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!ALLOWED_EXT.includes(ext)) {
      return t.docs.fileBadType;
    }
    if (file.size > MAX_BYTES) {
      return t.docs.fileTooBig;
    }
    return null;
  }

  function handleFileChange() {
    setError(null);
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setFileName(null);
      return;
    }
    setFileName(file.name);
    const err = validate(file);
    if (err) setError(err);
    if (!label) setLabel(file.name.replace(/\.[^.]+$/, ""));
  }

  async function handleUpload() {
    const file = fileRef.current?.files?.[0];
    if (!file || !label.trim()) return;
    const err = validate(file);
    if (err) {
      setError(err);
      return;
    }

    setError(null);
    setUploading(true);
    setProgress(0);

    const fd = new FormData();
    fd.set("file", file);
    fd.set("label", label.trim());
    if (note.trim()) fd.set("note", note.trim());
    fd.set("kind", kind);
    if (docDate) fd.set("docDate", docDate);
    if (stopId) fd.set("stopId", stopId);

    try {
      const res = await uploadWithProgress(fd, setProgress, (abort) => {
        abortRef.current = abort;
      });
      if (!res.ok) {
        let message = t.docs.uploadError;
        try {
          message = JSON.parse(res.body)?.error ?? message;
        } catch {
          /* keep default */
        }
        setError(message);
        setUploading(false);
        return;
      }
      haptics.success();
      toast(t.docs.uploaded);
      router.refresh();
      onClose();
    } catch (e) {
      haptics.error();
      setError(
        e instanceof UploadAbortedError
          ? t.docs.uploadCancelled
          : t.docs.networkError,
      );
      setUploading(false);
    } finally {
      abortRef.current = null;
    }
  }

  /** Cancel while uploading aborts the request instead of doing nothing — the
   *  sheet is locked during the upload, so this is the only way out. */
  function handleCancel() {
    if (uploading) {
      abortRef.current?.();
      return;
    }
    onClose();
  }

  return (
      <div className="space-y-3">
        <Field
          label={t.docs.label}
          name="label"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder={t.docs.fileLabelPlaceholder}
        />
        <TextareaField
          label={t.docs.note}
          name="note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={t.docs.notePlaceholder}
        />
        <SelectField
          label={t.docs.kind}
          name="kind"
          value={kind}
          onChange={(e) => setKind(e.target.value)}
        >
          {DOCUMENT_KINDS.map((k) => (
            <option key={k} value={k}>
              {kindLabel(k)}
            </option>
          ))}
        </SelectField>
        <Field
          label={t.docs.date}
          name="docDate"
          type="date"
          value={docDate}
          onChange={(e) => setDocDate(e.target.value)}
          hint={t.docs.dateHint}
        />
        <div>
          <label htmlFor={fileInputId} className={labelClass}>{t.docs.file}</label>
          <input
            id={fileInputId}
            ref={fileRef}
            type="file"
            accept={ACCEPT}
            onChange={handleFileChange}
            disabled={uploading}
            className={`${inputClass} cursor-pointer file:mr-3 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-border file:text-ink hover:file:bg-border-strong`}
          />
          <p className="text-caption text-ink-3 mt-1">
            {t.docs.fileHint}
          </p>
        </div>

        {error && (
          <p className="text-danger text-sm flex items-center gap-1.5" role="alert">
            <AlertCircle size={14} aria-hidden="true" className="shrink-0" />
            {error}
          </p>
        )}

        {uploading && (
          <div aria-live="polite">
            <div className="flex items-center justify-between text-caption text-ink-3 mb-1">
              <span>{t.docs.uploadingFile(fileName ?? "")}</span>
              <span>{progress}%</span>
            </div>
            <ProgressBar value={progress} fillClass="bg-brick" />
          </div>
        )}

        <SaveBar>
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            onClick={handleCancel}
          >
            {uploading ? t.docs.cancelUpload : t.common.cancel}
          </Button>
          <Button
            variant="primary"
            className="flex-1"
            onClick={handleUpload}
            disabled={uploading || !label.trim() || !!error || !fileName}
          >
            {uploading ? (
              <>
                <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                {t.docs.uploading}
              </>
            ) : (
              t.docs.upload
            )}
          </Button>
        </SaveBar>
      </div>
  );
}
