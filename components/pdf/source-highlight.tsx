import { useEffect, useState, type RefObject } from "react";
import { CloseCircle, DocumentText } from "iconsax-reactjs";
import { Button } from "@/components/ui/button";

// PDF.js can split a sentence across many text nodes. Keep UTF-16 offsets
// into the original nodes so the source stays selectable and unchanged.
function findRange(layer: Element, excerpt: string) {
  const target = excerpt.replace(/\s/g, "");
  if (!target) return;
  const walker = document.createTreeWalker(layer, NodeFilter.SHOW_TEXT);
  const nodes: { node: Node; start: number; offsets: number[] }[] = [];
  let text = "";
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const value = node.textContent ?? "";
    const offsets: number[] = [];
    const start = text.length;
    for (let i = 0; i < value.length; i++) {
      if (/\s/.test(value[i])) continue;
      offsets.push(i);
      text += value[i];
    }
    if (offsets.length) nodes.push({ node, start, offsets });
  }
  const index = text.indexOf(target);
  if (index < 0) return;
  const end = index + target.length - 1;
  const first = nodes.findLast((item) => item.start <= index)!;
  const last = nodes.findLast((item) => item.start <= end)!;
  const range = document.createRange();
  range.setStart(first.node, first.offsets[index - first.start]);
  range.setEnd(last.node, last.offsets[end - last.start] + 1);
  return range;
}

export function SourceHighlight({
  source,
  paper,
  render,
  clear,
}: {
  source: { text: string };
  paper: RefObject<HTMLDivElement | null>;
  render: number;
  clear: () => void;
}) {
  const [message, setMessage] = useState("Finding passage…");
  useEffect(() => {
    if (!render) return;
    const frame = requestAnimationFrame(() => {
      const container = paper.current;
      const layer = container?.querySelector(".react-pdf__Page__textContent");
      if (!container || !layer) return;
      const range = findRange(layer, source.text);
      if (!range) {
        setMessage("Source page opened. No exact match.");
        return;
      }
      const rect = range.getClientRects()[0];
      if (rect) {
        const bounds = container.getBoundingClientRect();
        container.scrollBy({
          top: rect.top - bounds.top - bounds.height / 3,
          left: rect.left - bounds.left - 32,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "instant"
            : "smooth",
        });
      }
      if (!CSS.highlights) {
        setMessage("Source passage located");
        return;
      }
      CSS.highlights.set("doclens-source", new Highlight(range));
      setMessage("Source highlighted");
    });
    return () => {
      cancelAnimationFrame(frame);
      CSS.highlights?.delete("doclens-source");
    };
  }, [source, paper, render]);
  return (
    <div className="flex shrink-0 items-center gap-2 bg-accent px-4 py-1 text-xs font-medium text-accent-foreground motion-safe:animate-[fade-in_0.2s]">
      <DocumentText size={17} variant="Bulk" aria-hidden />
      <span role="status">{message}</span>
      <Button
        variant="ghost"
        size="icon-sm"
        className="ml-auto"
        aria-label="Clear source highlight"
        onClick={clear}
      >
        <CloseCircle size={18} aria-hidden />
      </Button>
    </div>
  );
}
