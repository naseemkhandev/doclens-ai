import { Button } from "@/components/ui/button";
import { motion, useReducedMotion } from "motion/react";
import { type Result } from "@/lib/documents";
import { compactPages } from "@/lib/page-range";
import { ArrowRight, Scan } from "iconsax-reactjs";
import Answer from "./answer";

export function ChatMessage({
  turn,
  pending,
  go,
}: {
  turn: Result;
  pending: boolean;
  go: (n: number, text?: string) => void;
}) {
  const { question, passages } = turn;
  const reduced = useReducedMotion();

  return (
    <div className="turn mb-5 leading-[1.65]">
      <p>{question}</p>
      {turn.coverage && (
        <div className="mb-3 flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
          <Scan size={15} aria-hidden="true" className="mt-0.5 text-primary" />
          <span>
            {turn.summary ? "Sampled" : "Searched"}{" "}
            {turn.coverage.searched.length === 1 ? "page" : "pages"}{" "}
            {compactPages(turn.coverage.searched)}
            {turn.coverage.skipped.length > 0 && (
              <span className="block">
                No selectable text on {compactPages(turn.coverage.skipped)}
              </span>
            )}
          </span>
        </div>
      )}
      {turn.provider ? (
        <Answer turn={turn} go={go} pending={pending} />
      ) : pending ? (
        <span className="searching text-[#6942c1] animate-[fade-in_0.6s_infinite_alternate]">
          Reading document…
        </span>
      ) : passages.length === 0 ? (
        "No matches found. Try another phrase."
      ) : (
        passages.map((passage, j) => (
          <motion.blockquote
            key={j}
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.23, delay: j * 0.065 }}
          >
            {passage.text}
            <Button
              variant="plain"
              size="auto"
              onClick={() => go(passage.page, passage.text)}
            >
              Page {passage.page} <ArrowRight aria-hidden="true" size={14} />
            </Button>
          </motion.blockquote>
        ))
      )}
    </div>
  );
}
