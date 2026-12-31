import type { PDFDocumentProxy } from "pdfjs-dist";
import { PageBrowser } from "./page-browser";
import { Button } from "@/components/ui/button";
import {
  Add,
  ArrowLeft2,
  ArrowRight2,
  Maximize4,
  Minus,
} from "iconsax-reactjs";

export function PdfToolbar({
  page,
  pdf,
  zoom,
  go,
  setZoom,
}: {
  page: number;
  pdf: PDFDocumentProxy;
  zoom: number;
  go: (n: number) => void;
  setZoom: (n: number) => void;
}) {
  return (
    <div className="tools flex items-center gap-1.5 justify-center h-15.5 flex-none text-[13px] font-medium bg-[#fcfbfa] tabular-nums max-[761px]:gap-0.5 max-[761px]:h-13">
      <Button
        variant="plain"
        size="auto"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => go(page - 1)}
      >
        <ArrowLeft2 />
      </Button>
      <PageBrowser pdf={pdf} page={page} go={go} />
      <Button
        variant="plain"
        size="auto"
        aria-label="Next page"
        disabled={page >= pdf.numPages}
        onClick={() => go(page + 1)}
      >
        <ArrowRight2 />
      </Button>
      <i />
      <Button
        variant="plain"
        size="auto"
        aria-label="Zoom out"
        disabled={zoom <= 50}
        onClick={() => setZoom(zoom - 25)}
      >
        <Minus />
      </Button>
      <span
        key={zoom}
        className="zoom-value animate-[arrive_0.2s_var(--settle)]"
      >
        {zoom}%
      </span>
      <Button
        variant="plain"
        size="auto"
        aria-label="Zoom in"
        disabled={zoom >= 225}
        onClick={() => setZoom(zoom + 25)}
      >
        <Add />
      </Button>
      <Button
        variant="plain"
        size="auto"
        aria-label="Fit width"
        onClick={() => setZoom(100)}
      >
        <Maximize4 />
      </Button>
    </div>
  );
}
