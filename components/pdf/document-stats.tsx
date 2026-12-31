import { useEffect, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { Clock, DocumentText, Scan, ArrowRight2 } from "iconsax-reactjs";
import { Button } from "@/components/ui/button";

type Stats = {
  checked: number;
  words: number;
  searchable: number;
  failed: number;
  firstEmpty?: number;
};
const initial: Stats = { checked: 0, words: 0, searchable: 0, failed: 0 };
const completed = new WeakMap<PDFDocumentProxy, Stats>();

function useDocumentStats(pdf: PDFDocumentProxy) {
  const [stats, setStats] = useState(() => completed.get(pdf) ?? initial);
  useEffect(() => {
    if (completed.has(pdf)) return;
    let cancelled = false;
    async function analyze() {
      const totals = { ...initial };
      const segmenter = new Intl.Segmenter(undefined, { granularity: "word" });
      for (let page = 1; page <= pdf.numPages; page++) {
        if (cancelled) return;
        try {
          const source = await pdf.getPage(page);
          if (cancelled) return;
          const { items } = await source.getTextContent();
          if (cancelled) return;
          const text = items
            .map((item) => ("str" in item ? item.str : ""))
            .join(" ")
            .trim();
          if (text) {
            totals.searchable++;
            for (const part of segmenter.segment(text))
              if (part.isWordLike) totals.words++;
          } else totals.firstEmpty ??= page;
        } catch {
          if (cancelled) return;
          totals.failed++;
        }
        totals.checked = page;
        if (page === pdf.numPages || page % 5 === 0) setStats({ ...totals });
      }
      completed.set(pdf, totals);
    }
    void analyze();
    return () => {
      cancelled = true;
    };
  }, [pdf]);
  return stats;
}

export function DocumentStats({
  pdf,
  select,
}: {
  pdf: PDFDocumentProxy;
  select: (n: number) => void;
}) {
  const { checked, searchable, words, failed, firstEmpty } =
    useDocumentStats(pdf);
  const done = checked === pdf.numPages;
  const empty = checked - searchable - failed;
  return (
    <div className="min-h-0 overflow-y-auto space-y-5 p-1 motion-safe:animate-[arrive_0.22s_var(--settle)]">
      <div className="rounded-2xl bg-accent p-5 text-accent-foreground">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Scan size={19} aria-hidden />
          Searchable pages
        </div>
        <div className="my-3 flex items-baseline gap-2 tabular-nums">
          <strong className="text-4xl tracking-tight">{searchable}</strong> of{" "}
          {pdf.numPages}
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-primary/15">
          <div
            className="h-full rounded-full bg-primary motion-safe:transition-[width]"
            style={{ width: (searchable / pdf.numPages) * 100 + "%" }}
          />
        </div>
        <p role="status" className="mt-3 text-sm">
          {done
            ? empty
              ? `${empty} ${empty === 1 ? "page has" : "pages have"} no selectable text.`
              : failed
                ? "Some pages could not be read."
                : "Every page has selectable text."
            : `Checking page ${checked + 1} of ${pdf.numPages}…`}
        </p>
      </div>
      <dl className="grid grid-cols-2 gap-3">
        {(
          [
            [DocumentText, "Words", words.toLocaleString()],
            [
              Clock,
              "Reading time",
              words ? `${Math.ceil(words / 200)} min` : "—",
            ],
          ] as const
        ).map(([Icon, label, value]) => (
          <div
            key={label}
            className="rounded-2xl border border-border p-3 sm:p-5"
          >
            <dt className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">
              <Icon
                size={18}
                className="shrink-0 text-primary"
                variant="Bulk"
                aria-hidden
              />
              {label}
            </dt>
            <dd className="mt-2 text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="text-sm leading-relaxed text-muted-foreground">
        Estimates use selectable text at 200 words per minute.{" "}
        {failed > 0 && `Unreadable pages excluded: ${failed}. `}All analysis
        runs on this device.
      </p>
      {firstEmpty && (
        <Button
          variant="outline"
          className="w-full"
          onClick={() => select(firstEmpty)}
        >
          View page {firstEmpty} without text{" "}
          <ArrowRight2 size={17} aria-hidden />
        </Button>
      )}
    </div>
  );
}
