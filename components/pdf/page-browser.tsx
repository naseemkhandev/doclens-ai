import { DocumentStats } from "./document-stats";
import { useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { Page } from "react-pdf";
import {
  ArrowLeft2,
  ArrowRight2,
  Element3,
  TickCircle,
  ChartSquare,
} from "iconsax-reactjs";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const batchSize = 6;

export function PageBrowser({
  pdf,
  page,
  go,
}: {
  pdf: PDFDocumentProxy;
  page: number;
  go: (page: number) => void;
}) {
  const current = useRef<HTMLButtonElement>(null);
  const [statistics, setStatistics] = useState(false);
  const [open, setOpen] = useState(false);
  const [batch, setBatch] = useState(0);
  const first = batch * batchSize + 1;
  const last = Math.min(first + batchSize - 1, pdf.numPages);
  function select(number: number) {
    go(number);
    setOpen(false);
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) setStatistics(false);
        if (next) setBatch(Math.floor((page - 1) / batchSize));
        setOpen(next);
      }}
    >
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            size="auto"
            className="inline-flex h-9 min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2 font-medium hover:text-accent-foreground max-[460px]:px-1"
          />
        }
        title="Browse pages"
        aria-label={`Browse pages, page ${page} of ${pdf.numPages}`}
      >
        <Element3
          variant="Bulk"
          className="text-primary max-[420px]:hidden"
          size={18}
          aria-hidden
        />
        Page {page} of {pdf.numPages}
      </DialogTrigger>
      <DialogContent
        initialFocus={current}
        className="flex flex-col gap-4 overflow-hidden p-5 sm:max-w-[606px] sm:p-6"
      >
        <DialogHeader className="shrink-0 flex-row items-center gap-3 pr-9">
          <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent text-accent-foreground">
            <Element3 variant="Bulk" size={24} aria-hidden />
          </div>
          <div>
            <DialogTitle>
              {statistics ? "Document statistics" : "Browse pages"}
            </DialogTitle>
            <DialogDescription className="mt-1">
              Page {page} of {pdf.numPages}
            </DialogDescription>
          </div>
          <Button
            size="icon-sm"
            className="ml-auto shrink-0"
            variant="secondary"
            title={statistics ? "Back to thumbnails" : "Document statistics"}
            aria-label={
              statistics ? "Back to thumbnails" : "Document statistics"
            }
            onClick={() => setStatistics(!statistics)}
          >
            {statistics ? (
              <ArrowLeft2 size={19} />
            ) : (
              <ChartSquare variant="Bulk" size={21} />
            )}
          </Button>
        </DialogHeader>
        {statistics ? (
          <DocumentStats pdf={pdf} select={select} />
        ) : (
          <>
            {pdf.numPages > batchSize && (
              <div className="flex items-center justify-between">
                <span
                  aria-live="polite"
                  className="text-sm font-medium tabular-nums"
                >
                  {first === last ? `Page ${first}` : `Pages ${first}–${last}`}
                </span>
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-label="Previous thumbnails"
                    disabled={!batch}
                    onClick={() => setBatch(batch - 1)}
                  >
                    <ArrowLeft2 size={18} />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-label="Next thumbnails"
                    disabled={last === pdf.numPages}
                    onClick={() => setBatch(batch + 1)}
                  >
                    <ArrowRight2 size={18} />
                  </Button>
                </div>
              </div>
            )}
            <div
              key={batch}
              className="grid min-h-0 grid-cols-2 gap-3 overflow-y-auto overscroll-contain p-1 sm:grid-cols-3 motion-safe:animate-[arrive_0.2s_var(--settle)]"
            >
              {Array.from(
                { length: last - first + 1 },
                (_, i) => first + i,
              ).map((n) => (
                <Button
                  key={n}
                  ref={page === n ? current : undefined}
                  variant="ghost"
                  size="auto"
                  aria-label={`Open page ${n}`}
                  aria-current={page === n ? "page" : undefined}
                  onClick={() => select(n)}
                  className="group relative flex min-w-0 flex-col gap-2 rounded-2xl border border-border bg-muted/50 p-2 text-xs font-medium hover:border-primary/40 aria-[current=page]:border-primary aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground"
                >
                  <div
                    aria-hidden
                    className="grid h-32 w-full place-items-center overflow-hidden sm:h-40"
                  >
                    <Page
                      pdf={pdf}
                      pageNumber={n}
                      width={150}
                      devicePixelRatio={1.5}
                      suspense={false}
                      renderTextLayer={false}
                      renderAnnotationLayer={false}
                      loading={
                        <div className="h-28 w-20 rounded bg-border motion-safe:animate-pulse" />
                      }
                      error="Preview unavailable"
                      className="overflow-hidden rounded shadow-sm motion-safe:transition-transform motion-safe:group-hover:scale-[1.03] [&_canvas]:h-auto! [&_canvas]:max-h-30 [&_canvas]:w-auto! [&_canvas]:max-w-full sm:[&_canvas]:max-h-38"
                    />
                  </div>
                  <span>Page {n}</span>
                  {page === n && (
                    <TickCircle
                      size={22}
                      variant="Bold"
                      className="absolute top-2 right-2 rounded-full bg-card text-primary"
                      aria-hidden
                    />
                  )}
                </Button>
              ))}
            </div>
            <form
              className="flex shrink-0 items-center justify-between gap-2 border-t border-border pt-4"
              onSubmit={(event) => {
                event.preventDefault();
                select(
                  Number(new FormData(event.currentTarget).get("destination")),
                );
              }}
            >
              <Label htmlFor="destination">Go to page</Label>
              <Input
                id="destination"
                name="destination"
                type="number"
                inputMode="numeric"
                required
                min={1}
                max={pdf.numPages}
                placeholder={String(page)}
                className="h-10 w-20 text-center sm:mr-auto"
              />
              <Button variant="action" type="submit" className="h-10 px-4">
                Go <ArrowRight2 size={17} aria-hidden />
              </Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
