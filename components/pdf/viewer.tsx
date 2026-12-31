import { SourceHighlight } from "./source-highlight";
import { useShortcuts } from "@/hooks/use-shortcuts";
import { DocumentEmpty } from "@/components/pdf/document-empty";

import { useState, useEffect, useCallback } from "react";
import { type Entry } from "@/lib/documents";
import { usePreferences } from "@/lib/preferences";
import { type PDFDocumentProxy } from "pdfjs-dist";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/TextLayer.css";
import type { RefObject } from "react";
import { UnlockPdf } from "./unlock-pdf";
import { Scan } from "iconsax-reactjs";
import { PdfToolbar } from "./toolbar";
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

export function PdfViewer({
  source,
  clearSource,
  file,
  sidebarOpen,
  page,
  pdf,
  setPdf,
  go,
  open,
  paper,
}: {
  sidebarOpen: boolean;
  source?: { text: string };
  clearSource: () => void;
  file: Entry["file"];
  page: number;
  pdf?: PDFDocumentProxy;
  setPdf: (pdf: PDFDocumentProxy) => void;
  go: (page: number) => void;
  open: () => void;
  paper: RefObject<HTMLDivElement | null>;
}) {
  const [challenge, setChallenge] = useState<{
    respond: (password: string) => void;
    incorrect: boolean;
  }>();
  const { zoom: defaultZoom } = usePreferences();
  const [customZoom, setZoom] = useState<{ base: number; value: number }>();
  const zoom =
    customZoom?.base === defaultZoom ? customZoom.value : defaultZoom;
  function changeZoom(value: number) {
    setZoom({ base: defaultZoom, value: Math.max(50, Math.min(225, value)) });
  }
  function readerAction(action: () => void) {
    return () => {
      if (
        pdf &&
        paper.current?.clientWidth &&
        !(sidebarOpen && window.innerWidth <= 1050)
      )
        action();
    };
  }
  useShortcuts({
    ArrowLeft: readerAction(() => {
      if (page > 1) go(page - 1);
    }),
    ArrowRight: readerAction(() => {
      if (pdf && page < pdf.numPages) go(page + 1);
    }),
    "-": readerAction(() => changeZoom(zoom - 25)),
    "+": readerAction(() => changeZoom(zoom + 25)),
    "=": readerAction(() => changeZoom(zoom + 25)),
    "0": readerAction(() => changeZoom(100)),
  });
  const [render, setRender] = useState(0);
  const textReady = useCallback(() => setRender((v) => v + 1), []);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const observer = new ResizeObserver(([item]) => {
      const nextWidth = item.contentRect.width;
      clearTimeout(timer);
      if (nextWidth <= 0) return;
      setWidth((current) => current || nextWidth);
      timer = setTimeout(() => setWidth(nextWidth), 90);
    });
    observer.observe(paper.current!);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [paper]);
  useEffect(() => {
    paper.current?.scrollTo(0, 0);
  }, [page, paper]);

  return (
    <section
      className="viewer h-full overflow-hidden min-h-0 flex flex-col min-w-0 flex-1 bg-[#f4f3f0]"
      aria-label="PDF reader"
    >
      {pdf && (
        <>
          {" "}
          <PdfToolbar
            page={page}
            pdf={pdf}
            zoom={zoom}
            go={go}
            setZoom={changeZoom}
          />
          <div
            className="read-progress flex-none h-0.5 bg-[#ebe9e5]"
            aria-hidden="true"
          >
            <div style={{ scale: String(page / pdf.numPages) + " 1" }} />
          </div>
        </>
      )}
      {source && (
        <SourceHighlight
          source={source}
          clear={clearSource}
          paper={paper}
          render={render}
        />
      )}
      <div
        className="sheet relative min-h-0 overflow-auto flex-1 p-[0_clamp(20px,3vw,64px)_36px] overscroll-contain pt-5.5 max-[1051px]:px-3.5 max-[761px]:pt-3.5"
        ref={paper}
        tabIndex={0}
        aria-label="Document pages"
        role="region"
      >
        <Document
          className={pdf ? undefined : "grid min-h-full content-center"}
          file={file}
          suspense={false}
          onPassword={(respond, reason) =>
            setChallenge({
              respond,
              incorrect: reason === pdfjs.PasswordResponses.INCORRECT_PASSWORD,
            })
          }
          loading={
            challenge ? (
              <UnlockPdf
                incorrect={challenge.incorrect}
                open={open}
                submit={(password) => {
                  setChallenge(undefined);
                  challenge.respond(password);
                }}
              />
            ) : (
              <ReaderLoading label="Opening PDF…" />
            )
          }
          onLoadSuccess={setPdf}
          error={<DocumentEmpty open={open} />}
        >
          {width > 0 && (
            <ReaderPage
              key={page}
              onTextReady={textReady}
              page={page}
              width={(Math.min(width, 850) * zoom) / 100}
            />
          )}
        </Document>
      </div>
    </section>
  );
}

function ReaderLoading({ label }: { label: string }) {
  return (
    <div
      className="loading-page grid place-items-center min-h-[48vh] rounded-lg bg-card text-muted-foreground motion-safe:animate-[fade-in_0.24s_0.15s_backwards]"
      role="status"
    >
      {label}
    </div>
  );
}

function ReaderPage({
  page,
  width,
  onTextReady,
}: {
  page: number;
  width: number;
  onTextReady: () => void;
}) {
  const [noText, setNoText] = useState(false);
  return (
    <>
      {noText && (
        <div
          role="status"
          className="mx-auto mb-3 flex max-w-[850px] items-center gap-3 rounded-xl bg-accent px-4 py-3 text-sm text-accent-foreground motion-safe:animate-[fade-in_0.2s]"
        >
          <Scan size={21} className="shrink-0" aria-hidden />
          <p>
            No selectable text on this page. Run OCR on the PDF and reopen it to
            search this page.
          </p>
        </div>
      )}
      <Page
        suspense={false}
        loading={<ReaderLoading label="Loading page…" />}
        pageNumber={page}
        width={width}
        renderAnnotationLayer={false}
        onRenderTextLayerSuccess={onTextReady}
        onGetTextSuccess={({ items }) =>
          setNoText(!items.some((item) => "str" in item && item.str.trim()))
        }
      />
    </>
  );
}
