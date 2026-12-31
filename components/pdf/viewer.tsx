import { useShortcuts } from "@/hooks/use-shortcuts";
import { DocumentEmpty } from "@/components/pdf/document-empty";

import { useState, useEffect } from "react";
import { type Entry } from "@/lib/documents";
import { usePreferences } from "@/lib/preferences";
import { type PDFDocumentProxy } from "pdfjs-dist";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/TextLayer.css";
import type { RefObject } from "react";
import { PdfToolbar } from "./toolbar";
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

export function PdfViewer({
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
  file: Entry["file"];
  page: number;
  pdf?: PDFDocumentProxy;
  setPdf: (pdf: PDFDocumentProxy) => void;
  go: (page: number) => void;
  open: () => void;
  paper: RefObject<HTMLDivElement | null>;
}) {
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
      <PdfToolbar
        page={page}
        count={pdf?.numPages}
        zoom={zoom}
        go={go}
        setZoom={changeZoom}
      />
      <div
        className="read-progress flex-none h-0.5 bg-[#ebe9e5]"
        aria-hidden="true"
      >
        <div
          style={{ scale: pdf ? String(page / pdf.numPages) + " 1" : "0 1" }}
        />
      </div>
      <div
        className="sheet min-h-0 overflow-auto flex-1 p-[0_clamp(20px,3vw,64px)_36px] overscroll-contain pt-5.5 max-[1051px]:px-3.5 max-[761px]:pt-3.5"
        ref={paper}
        tabIndex={0}
        aria-label="Document pages"
        role="region"
      >
        <Document
          file={file}
          loading={
            <div
              className="loading-page bg-white grid place-items-center min-h-[48vh] text-[#756e7e] rounded-[8px] animate-[fade-in_0.24s_0.15s_backwards]"
              role="status"
            >
              Opening PDF…
            </div>
          }
          onLoadSuccess={setPdf}
          error={<DocumentEmpty open={open} />}
        >
          {width > 0 && (
            <Page
              key={page}
              loading={
                <div
                  className="loading-page bg-white grid place-items-center min-h-[48vh] text-[#756e7e] rounded-[8px] animate-[fade-in_0.24s_0.15s_backwards]"
                  role="status"
                >
                  Loading page…
                </div>
              }
              pageNumber={page}
              width={(Math.min(width, 850) * zoom) / 100}
              renderAnnotationLayer={false}
            />
          )}
        </Document>
      </div>
    </section>
  );
}
