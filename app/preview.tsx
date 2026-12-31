import { useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { ArrowLeft2, ArrowRight2 } from "iconsax-reactjs";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

export default function Preview({ file }: { file: File | "sample" }) {
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const sample = file === "sample";
  return (
    <>
      {sample && (
        <div className="answers">
          <strong>Sample answers · Select a source</strong>
          <button aria-pressed={page === 1} onClick={() => setPage(1)}>
            Many species bloom together because summers are short. <b>Page 1</b>
          </button>
          <button aria-pressed={page === 2} onClick={() => setPage(2)}>
            Staying on trails protects fragile roots. <b>Page 2</b>
          </button>
        </div>
      )}
      <div className="paper">
        <Document
          file={sample ? "/alpine-meadows.pdf" : file}
          onLoadSuccess={({ numPages }) => setCount(numPages)}
          error="Unable to open this PDF. Try another file."
        >
          <Page
            pageNumber={page}
            width={Math.min(window.innerWidth * 0.91 - 32, 610)}
            renderAnnotationLayer={false}
          />
        </Document>
      </div>
      {count > 0 && (
        <div className="pager">
          <button
            disabled={page === 1}
            aria-label="Previous page"
            onClick={() => setPage(page - 1)}
          >
            <ArrowLeft2 />
          </button>
          Page {page} of {count}
          <button
            disabled={page === count}
            aria-label="Next page"
            onClick={() => setPage(page + 1)}
          >
            <ArrowRight2 />
          </button>
        </div>
      )}
    </>
  );
}
