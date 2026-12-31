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
  page,
  pdf,
  setPdf,
  go,
  open,
  paper,
}: {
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
    <section className="viewer" aria-label="PDF reader">
      <PdfToolbar
        page={page}
        count={pdf?.numPages}
        zoom={zoom}
        go={go}
        setZoom={(value) => setZoom({ base: defaultZoom, value })}
      />
      <div className="read-progress" aria-hidden="true">
        <div
          style={{ scale: pdf ? String(page / pdf.numPages) + " 1" : "0 1" }}
        />
      </div>
      <div className="sheet" ref={paper}>
        <Document
          file={file}
          loading={
            <div className="loading-page" role="status">
              Opening PDF…
            </div>
          }
          onLoadSuccess={setPdf}
          error={
            <div className="missing">
              Unable to open this PDF.
              <button onClick={open}>Choose another file</button>
            </div>
          }
        >
          {width > 0 && (
            <Page
              key={page}
              loading={
                <div className="loading-page" role="status">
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
