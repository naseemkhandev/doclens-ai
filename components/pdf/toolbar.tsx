import {
  Add,
  ArrowLeft2,
  ArrowRight2,
  Maximize4,
  Minus,
} from "iconsax-reactjs";

export function PdfToolbar({
  page,
  count,
  zoom,
  go,
  setZoom,
}: {
  page: number;
  count?: number;
  zoom: number;
  go: (n: number) => void;
  setZoom: (n: number) => void;
}) {
  return (
    <div className="tools flex items-center gap-1.5 justify-center h-15.5 flex-none text-[13px] font-medium bg-[#fcfbfa] tabular-nums max-[761px]:gap-0.5 max-[761px]:h-13">
      <button
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => go(page - 1)}
      >
        <ArrowLeft2 />
      </button>
      <span>
        Page {page} of {count ?? "…"}
      </span>
      <button
        aria-label="Next page"
        disabled={!count || page >= count}
        onClick={() => go(page + 1)}
      >
        <ArrowRight2 />
      </button>
      <i />
      <button
        aria-label="Zoom out"
        disabled={zoom <= 50}
        onClick={() => setZoom(zoom - 25)}
      >
        <Minus />
      </button>
      <span
        key={zoom}
        className="zoom-value animate-[arrive_0.2s_var(--settle)]"
      >
        {zoom}%
      </span>
      <button
        aria-label="Zoom in"
        disabled={zoom >= 225}
        onClick={() => setZoom(zoom + 25)}
      >
        <Add />
      </button>
      <button aria-label="Fit width" onClick={() => setZoom(100)}>
        <Maximize4 />
      </button>
    </div>
  );
}
