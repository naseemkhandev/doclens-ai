import type { PageRange } from "@/lib/page-range";
import { useState, useEffect, useRef } from "react";
import { useDocuments, type Entry, type Result } from "@/lib/documents";
import { canRegenerate, generate, retrieve } from "@/lib/document-chat";
import { type ConnectedState } from "@tensorpass/aiconnect";
import { type PDFDocumentProxy } from "pdfjs-dist";

export function useDocumentChat({
  entry,
  pdf,
  account,
  local,
  connect,
}: {
  entry: Entry;
  pdf?: PDFDocumentProxy;
  account?: ConnectedState;
  local: boolean;
  connect: () => void;
}) {
  const { history } = entry;
  const update = useDocuments((s) => s.update);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [draft, setDraft] = useState<Result>();

  const ai = account && !local ? account : undefined;
  const busy = !!draft;
  const request = useRef<AbortController | null>(null);
  const followRef = useRef(true);
  function stop() {
    request.current?.abort();
    request.current = null;
    setDraft(undefined);
  }
  useEffect(() => {
    const session = account?.session;
    return () => {
      if (session && request.current) {
        stop();
        setStatus("Account changed. Request stopped.");
      }
    };
  }, [account?.session]);
  useEffect(
    () => () => {
      request.current?.abort();
      request.current = null;
    },
    [],
  );
  const cache = useRef(new Map<number, string>());
  const last = history.at(-1);
  async function ask(raw: string, summary = false, retry?: Result) {
    if (retry && (!ai || retry !== last || !canRegenerate(ai, retry))) return;
    const prior = retry ? history.slice(0, -1) : history;
    const question = raw.trim();
    if (!question || request.current || !pdf) return;
    if (summary && !ai) {
      connect();
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    request.current = controller;
    followRef.current = true;
    if (!retry && !summary) setQuery("");
    setStatus("");
    setDraft({ question, passages: [] });
    try {
      const context = retry
        ? {
            passages: retry.passages,
            partial: retry.partial,
            coverage: retry.coverage,
          }
        : await retrieve(
            pdf,
            cache.current,
            question,
            summary,
            !!ai,
            signal,
            entry.range,
          );
      signal.throwIfAborted();
      const turn: Result = { question, ...context, summary };
      if (ai) {
        turn.provider = ai.providerName;
        turn.model = ai.model;
        setDraft({ ...turn });
        let buffer = "";
        const response = await generate(ai, turn, prior, signal, (delta) => {
          if (signal.aborted) return;
          buffer += delta;
          setDraft({ ...turn, answer: buffer });
        });
        signal.throwIfAborted();
        turn.answer = (response.message.content || buffer).trim();
        if (!turn.answer || response.finishReason === "contentFilter")
          throw new Error("no-answer");
        turn.truncated = response.finishReason === "length";
      }
      update(entry, { history: [...prior, turn] });
    } catch (err) {
      if (signal.aborted) return;
      if (!retry && !summary) setQuery(question);
      setStatus(
        err instanceof Error && err.message === "empty-pdf"
          ? "No selectable text on the pages checked. Try another range or a PDF with selectable text."
          : ai
            ? "No answer received. Check your wallet or switch to local search."
            : "Unable to search this PDF. Try another document.",
      );
    } finally {
      if (request.current === controller) {
        request.current = null;
        setDraft(undefined);
      }
    }
  }
  return {
    ask,
    regenerate:
      ai && last && canRegenerate(ai, last)
        ? () => ask(last.question, last.summary, last)
        : undefined,
    range: entry.range,
    currentPage: entry.page,
    setRange: (range: PageRange) => update(entry, { range }),
    query,
    setQuery,
    busy,
    ai,
    draft,
    followRef,
    status,
    clear: () => {
      setStatus("");
      update(entry, { history: [] });
    },
    cancel: () => {
      stop();
      setStatus("Request stopped.");
    },
  };
}
export type ChatController = ReturnType<typeof useDocumentChat>;
