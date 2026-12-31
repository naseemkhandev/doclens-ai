import { Button } from "@/components/ui/button";
import { ArrowDown2 } from "iconsax-reactjs";
import Markdown from "react-markdown";
import gfm from "remark-gfm";
import { MagicStar, ArrowRight, Copy, TickCircle } from "iconsax-reactjs";
import { useState } from "react";
import { citationMarkdown } from "@/lib/document-chat";
import type { Result } from "@/lib/documents";

export default function Answer({
  turn,
  go,
  pending,
}: {
  turn: Result;
  go: (page: number, text?: string) => void;
  pending: boolean;
}) {
  const [copy, setCopy] = useState("");
  const pages = [...new Set(turn.passages.map((p) => p.page))];
  return (
    <div className="answer min-w-0">
      <div className="answer-by flex items-center gap-[7px] text-[var(--violet)] font-semibold mb-2.5 min-h-8">
        <MagicStar variant="Bulk" size={19} />
        {turn.provider}
        {!pending && (
          <Button
            variant="plain"
            size="auto"
            aria-label="Copy answer"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(turn.answer ?? "");
                setCopy("Copied");
              } catch {
                setCopy("Copy failed");
              }
              setTimeout(() => setCopy(""), 2200);
            }}
          >
            {copy === "Copied" ? <TickCircle size={16} /> : <Copy size={16} />}{" "}
            {copy}
          </Button>
        )}
      </div>
      {turn.summary && turn.partial && (
        <div className="coverage text-[13px] text-[#744312] py-2.5 px-[13px] bg-[#fff6e2] rounded-[14px] mb-3">
          Partial summary · Excerpts from {pages.length}{" "}
          {pages.length === 1 ? "page" : "pages"}
        </div>
      )}
      <div className="prose-answer min-w-0 leading-[1.7] text-[15px]">
        <Markdown
          remarkPlugins={[gfm]}
          skipHtml
          disallowedElements={["img", "input"]}
          components={{
            a: ({ href, children }) => {
              const n = Number(href?.match(/^#page-(\d+)$/)?.[1]);
              return pages.includes(n) ? (
                <Button
                  variant="plain"
                  size="auto"
                  className="citation"
                  onClick={() =>
                    go(n, turn.passages.find((p) => p.page === n)?.text)
                  }
                >
                  Page {n}
                  <ArrowRight size={12} />
                </Button>
              ) : (
                <>{children}</>
              );
            },
          }}
        >
          {citationMarkdown(turn.answer ?? "", turn.passages)}
        </Markdown>
      </div>
      {pending ? (
        <span className="searching text-[#6942c1] animate-[fade-in_0.6s_infinite_alternate]">
          {turn.answer ? "Writing…" : "Waiting for response…"}
        </span>
      ) : (
        <>
          {turn.truncated && (
            <div className="coverage text-[13px] text-[#744312] py-2.5 px-[13px] bg-[#fff6e2] rounded-[14px] mb-3">
              Response ended early.
            </div>
          )}
          <details className="evidence">
            <summary>
              <ArrowDown2 size={15} />
              Source excerpts ({pages.length}{" "}
              {pages.length === 1 ? "page" : "pages"})
            </summary>
            {turn.passages.map(({ page, text }, i) => (
              <blockquote key={i}>
                {text}
                <Button
                  variant="plain"
                  size="auto"
                  onClick={() => go(page, text)}
                >
                  Page {page}
                  <ArrowRight size={14} />
                </Button>
              </blockquote>
            ))}
          </details>
        </>
      )}
    </div>
  );
}
