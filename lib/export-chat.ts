import type { Entry } from "./documents";
import { compactPages } from "./page-range";

export type ExportFormat = "txt" | "json";

export function exportChat(
  { name, history }: Pick<Entry, "name" | "history">,
  format: ExportFormat,
  includeSources: boolean,
) {
  const turns = history.map((turn) => ({
    question: turn.question,
    provider: turn.provider ?? "Local search",
    model: turn.model,
    summary: !!turn.summary,
    answer: turn.answer,
    truncated: !!turn.truncated,
    partial: !!turn.partial,
    coverage: turn.coverage,
    pages: [...new Set(turn.passages.map((p) => p.page))],
    // Local matches are the response itself. Additional AI source text is opt-in.
    passages: !turn.provider || includeSources ? turn.passages : undefined,
  }));
  if (format === "json")
    return JSON.stringify({ document: name, turns }, null, 2);
  return (
    [
      name,
      ...turns.map((t, index) =>
        [
          `${index + 1}. ${t.question}`,
          [t.provider, t.model].filter(Boolean).join(" · "),
          t.coverage &&
            `${t.summary ? "Sampled" : "Searched"} pages: ${compactPages(t.coverage.searched)}`,
          t.coverage?.skipped.length
            ? "No selectable text: " + compactPages(t.coverage.skipped)
            : "",
          t.summary && t.partial && "Partial summary",
          t.answer,
          t.truncated && "Response ended early.",
          t.provider && t.pages.length && "Source pages: " + t.pages.join(", "),
          ...(t.passages?.map((p) => `[Page ${p.page}] ${p.text}`) ?? []),
          !t.provider && !t.pages.length && "No matches found.",
        ]
          .filter(Boolean)
          .join("\n\n"),
      ),
    ].join("\n\n────────────────────\n\n") + "\n"
  );
}

export function downloadChat(
  entry: Entry,
  format: ExportFormat,
  includeSources: boolean,
) {
  const type = format === "json" ? "application/json" : "text/plain";
  const blob = new Blob([exportChat(entry, format, includeSources)], {
    type: type + ";charset=utf-8",
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download =
    entry.name
      .replace(/\.pdf$/i, "")
      .replace(/[^\p{L}\p{N} ._-]/gu, "_")
      .slice(0, 100) +
    "-chat." +
    format;
  try {
    link.click();
  } finally {
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }
}
