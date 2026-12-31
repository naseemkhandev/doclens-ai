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
  go: (page: number) => void;
  pending: boolean;
}) {
  const [copy, setCopy] = useState("");
  const pages = [...new Set(turn.passages.map((p) => p.page))];
  return (
    <div className="answer">
      <div className="answer-by">
        <MagicStar variant="Bulk" size={19} />
        {turn.provider}
        {!pending && (
          <button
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
          </button>
        )}
      </div>
      {turn.summary && turn.partial && (
        <div className="coverage">
          Partial summary · Excerpts from {pages.length}{" "}
          {pages.length === 1 ? "page" : "pages"}
        </div>
      )}
      <div className="prose-answer">
        <Markdown
          remarkPlugins={[gfm]}
          skipHtml
          disallowedElements={["img", "input"]}
          components={{
            a: ({ href, children }) => {
              const n = Number(href?.match(/^#page-(\d+)$/)?.[1]);
              return pages.includes(n) ? (
                <button className="citation" onClick={() => go(n)}>
                  Page {n}
                  <ArrowRight size={12} />
                </button>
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
        <span className="searching">
          {turn.answer ? "Writing…" : "Waiting for response…"}
        </span>
      ) : (
        <>
          {turn.truncated && (
            <div className="coverage">Response ended early.</div>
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
                <button onClick={() => go(page)}>
                  Page {page}
                  <ArrowRight size={14} />
                </button>
              </blockquote>
            ))}
          </details>
        </>
      )}
    </div>
  );
}
