import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";
import { Check, HelpCircle } from "lucide-react";
import { GuideIndex } from "@/components/guides/GuideIndex";
import { MIN_SECTIONS_FOR_INDEX, guideSections } from "@/lib/guide-sections";
import { messages } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n/lang";

/** Renders guide markdown with the Panini design system.
 *  Corpus quirks handled here:
 *  - URLs wrapped in backticks become tappable links.
 *  - `[?]` task state (non-GFM) renders as a "candidata" check in special. */
export function GuideMarkdown({ markdown, lang }: { markdown: string; lang: Lang }) {
  const sections = guideSections(markdown);
  const idByLine = new Map(sections.map((s) => [s.line, s.id]));
  return (
    <div className="space-y-3 text-reading text-ink break-words">
      {sections.length >= MIN_SECTIONS_FOR_INDEX && <GuideIndex sections={sections} lang={lang} />}
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          ...componentsFor(lang),
          h2: ({ children, node }) => (
            <h2
              id={idByLine.get(node?.position?.start.line ?? -1)}
              className="scroll-mt-20 font-display uppercase text-xl text-ink pt-5 border-t border-border first:pt-0 first:border-t-0 [hr+&]:pt-0 [hr+&]:border-t-0"
            >
              {children}
            </h2>
          ),
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-brick-ink font-semibold underline decoration-brick-border underline-offset-2 break-all hover:text-brick transition-colors duration-150"
    >
      {children}
    </a>
  );
}

/** Shortens a bare URL for display: strips protocol/www and truncates. */
function prettyUrl(url: string): string {
  const clean = url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  return clean.length > 40 ? `${clean.slice(0, 37)}…` : clean;
}

function TaskCheck({ state, lang }: { state: "done" | "todo" | "maybe"; lang: Lang }) {
  const t = messages(lang).guides;
  if (state === "done") {
    return (
      <span className="inline-flex items-center justify-center w-4 h-4 mr-1.5 -mt-0.5 rounded-xs bg-success align-middle shrink-0">
        <Check size={14} className="text-surface" aria-hidden="true" />
        <span className="sr-only">{t.checkDone}</span>
      </span>
    );
  }
  if (state === "maybe") {
    return (
      <span className="inline-flex items-center justify-center w-4 h-4 mr-1.5 -mt-0.5 rounded-xs bg-special align-middle shrink-0">
        <HelpCircle size={14} className="text-surface" aria-hidden="true" />
        <span className="sr-only">{t.checkMaybe}</span>
      </span>
    );
  }
  return (
    <span
      className="inline-block w-4 h-4 mr-1.5 -mt-0.5 rounded-xs border border-border-strong align-middle shrink-0"
      aria-hidden="true"
    />
  );
}

/** Detects a leading "[?]" text marker (non-GFM) in a list item's children. */
function extractMaybeMarker(children: ReactNode): { isMaybe: boolean; children: ReactNode } {
  const array = Array.isArray(children) ? children : [children];
  const first = array[0];
  if (typeof first === "string" && /^\s*\[\?\]\s*/.test(first)) {
    return {
      isMaybe: true,
      children: [first.replace(/^\s*\[\?\]\s*/, ""), ...array.slice(1)],
    };
  }
  return { isMaybe: false, children };
}

const componentsFor = (lang: Lang): Components => ({
  h1: ({ children }) => (
    <h2 className="font-display uppercase text-2xl text-ink !mt-0">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-title font-bold text-ink pt-2">
      {children}
    </h3>
  ),
  h4: ({ children }) => <h4 className="text-sm font-extrabold text-ink pt-1">{children}</h4>,
  p: ({ children }) => <p>{children}</p>,
  a: ({ href, children }) => <ExternalLink href={href ?? "#"}>{children}</ExternalLink>,
  strong: ({ children }) => <strong className="font-extrabold text-ink">{children}</strong>,
  em: ({ children }) => <em>{children}</em>,
  hr: () => <hr className="border-t border-border my-4" />,
  code: ({ children }) => {
    const text = typeof children === "string" ? children : "";
    if (/^https?:\/\/\S+$/.test(text.trim())) {
      const url = text.trim();
      return <ExternalLink href={url}>{prettyUrl(url)}</ExternalLink>;
    }
    return (
      // Relative to the surrounding prose, but never below the 12px floor:
      // inside the guide tables a bare 0.85em would land under it, and
      // those cells are exactly where the prices, platform numbers and station
      // codes live.
      <code className="bg-surface-2 rounded px-1 py-0.5 text-[max(12px,0.85em)] break-all">{children}</code>
    );
  },
  pre: ({ children }) => (
    <pre className="bg-surface-2 rounded-xl p-3 overflow-x-auto text-xs">
      {children}
    </pre>
  ),
  // The marker is set on the list and inherited: an item doesn't know whether it
  // sits in a `ul` or an `ol`, and forcing discs on it erased every number.
  ul: ({ children }) => <ul className="space-y-2 pl-1 list-disc">{children}</ul>,
  // `start`: a paragraph between two steps splits the list, and the second half
  // has to keep counting instead of going back to 1.
  ol: ({ children, start }) => (
    <ol start={start} className="space-y-2 pl-5 list-decimal">
      {children}
    </ol>
  ),
  li: ({ children, className }) => {
    // remark-gfm marks task items with this class; the checkbox itself is an
    // <input> child rendered by the `input` mapping below.
    if (className?.includes("task-list-item")) {
      return <li className="list-none">{children}</li>;
    }
    const { isMaybe, children: rest } = extractMaybeMarker(children);
    if (isMaybe) {
      return (
        <li className="list-none">
          <TaskCheck state="maybe" lang={lang} />
          {rest}
        </li>
      );
    }
    return <li className="ml-3 marker:text-ink-3">{children}</li>;
  },
  input: ({ type, checked }) =>
    type === "checkbox" ? <TaskCheck state={checked ? "done" : "todo"} lang={lang} /> : null,
  blockquote: ({ children }) => (
    <blockquote className="border-l-[3px] border-gold bg-gold-bg/40 px-3 py-2 rounded-r-sm [&>p]:m-0">
      {children}
    </blockquote>
  ),
  table: ({ children }) => (
    <div className="overflow-x-auto border border-border rounded-xl">
      <table className="w-full text-meta border-collapse">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-surface-2">{children}</thead>,
  th: ({ children }) => (
    <th className="text-left px-2.5 py-2 label-text text-ink-2 border-b border-border whitespace-nowrap">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-2.5 py-2 border-b border-border align-top">{children}</td>
  ),
});
