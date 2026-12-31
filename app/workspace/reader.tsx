import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ConnectionPanel, useConnection } from "./ai-connection";
import Link from "next/link";
import Image from "next/image";
import { Document, Page, pdfjs } from "react-pdf";
import type { PDFDocumentProxy } from "pdfjs-dist";
import "react-pdf/dist/Page/TextLayer.css";
import {
  ArrowLeft2,
  ArrowRight2,
  ArrowUp,
  ArrowRight,
  TickCircle,
  Add,
  Minus,
  DocumentText,
  SidebarLeft,
  Wallet,
  Messages2,
  MagicStar,
  SearchNormal1,
  CloseCircle,
  Setting2,
  Maximize4,
  Trash,
  Book1,
  QuoteUp,
  ShieldTick,
} from "iconsax-reactjs";
import { useDocuments, type Entry, type Result } from "@/lib/documents";
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

export default function Reader() {
  const { entries, active, select } = useDocuments();
  const [side, setSide] = useState(() => window.innerWidth > 1050);
  useEffect(() => {
    const media = window.matchMedia("(max-width:1050px)");
    const change = () => setSide(!media.matches);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  const [panel, setPanel] = useState<"settings" | "wallet">("settings");
  const [walletOpen, setWalletOpen] = useState(false);
  const connection = useConnection(walletOpen);
  const linked = connection.state.status === "connected";
  const modal = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [missing, setMissing] = useState(
    () => location.hash === "#upload" && entries.length === 1,
  );
  function choose(index: number | File) {
    select(index);
    setMissing(false);
    setError("");
    window.history.replaceState(
      null,
      "",
      index === 0 ? "/workspace" : "/workspace#upload",
    );
    if (window.innerWidth <= 1050) setSide(false);
  }
  function show(topic: "wallet" | "settings") {
    setPanel(topic);
    setWalletOpen(topic === "wallet");
    modal.current?.showModal();
  }
  const entry = entries[active];
  return (
    <div className="ws">
      <div className="ws-head">
        <button
          aria-label="Toggle sidebar"
          aria-expanded={side}
          onClick={() => setSide(!side)}
        >
          <SidebarLeft />
        </button>
        <Link href="/" className="ws-logo">
          <Image src="/icon.svg" alt="" width={35} height={35} />
          DocLens <span>AI</span>
        </Link>
        <div className="ws-title">
          <DocumentText size={20} />
          <strong>{missing ? "Open a PDF" : entry.name}</strong>
        </div>
        <button className="connect" onClick={() => show("wallet")}>
          {linked ? (
            <>
              <TickCircle variant="Bulk" size={20} color="#b7f4bd" />
              AI connected
            </>
          ) : (
            <>
              <Wallet size={19} />
              Connect AI
            </>
          )}
        </button>
      </div>
      <input
        ref={input}
        hidden
        type="file"
        accept=".pdf,application/pdf"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          try {
            if (
              file.size > 20 * 1024 * 1024 ||
              !(await file.slice(0, 1024).text()).includes("%PDF-")
            )
              return setError("Choose a valid PDF up to 20 MB.");
            choose(file);
          } catch {
            setError("Could not read this file.");
          }
        }}
      />
      <div className="ws-body" data-open={side}>
        <button
          className="shade"
          inert={!side}
          aria-label="Close sidebar"
          onClick={() => setSide(false)}
        />
        <aside className="ws-side" inert={!side}>
          <button className="new" onClick={() => input.current?.click()}>
            <Add />
            New document
          </button>
          <h2>Recent documents</h2>
          <div className="recents">
            {entries
              .map((doc, i) => (
                <button
                  key={i}
                  aria-current={!missing && active === i}
                  onClick={() => choose(i)}
                >
                  <DocumentText
                    size={20}
                    variant={i === active ? "Bulk" : "Linear"}
                  />
                  <span>{doc.name}</span>
                </button>
              ))
              .reverse()}
          </div>
          <div className="privacy">
            <ShieldTick variant="Bulk" size={23} />
            <div>
              <strong>Private session</strong>
              <p>Files stay in this tab.</p>
            </div>
          </div>
          <button onClick={() => show("settings")}>
            <Setting2 size={20} />
            Settings
          </button>
        </aside>
        {missing ? (
          <div className="missing">
            Your local file closed on reload.
            <button className="new" onClick={() => input.current?.click()}>
              Choose PDF
            </button>
            <button onClick={() => choose(0)}>Open sample</button>
          </div>
        ) : (
          <Desk
            key={active}
            entry={entry}
            open={() => input.current?.click()}
          />
        )}
      </div>
      {error && (
        <button className="notice" role="alert" onClick={() => setError("")}>
          {error}
          <CloseCircle />
        </button>
      )}
      <dialog
        ref={modal}
        className={panel === "wallet" ? "wallet-modal" : undefined}
        onClose={() => setWalletOpen(false)}
        aria-label={panel === "wallet" ? "Connect AI" : "Settings"}
      >
        <button aria-label="Close" onClick={() => modal.current?.close()}>
          <CloseCircle />
        </button>
        {panel === "wallet" ? (
          walletOpen && (
            <ConnectionPanel
              connection={connection}
              close={() => modal.current?.close()}
            />
          )
        ) : (
          <>
            <ShieldTick size={38} color="#7045c9" />
            <h2>Session settings</h2>
            <p>
              Files and messages stay in memory until you close or reload this
              tab.
            </p>
            <button
              className="new"
              onClick={() => {
                useDocuments.setState(useDocuments.getInitialState());
                choose(0);
                modal.current?.close();
              }}
            >
              Clear session and open sample
            </button>
          </>
        )}
      </dialog>
    </div>
  );
}

function Desk({ entry, open }: { entry: Entry; open: () => void }) {
  const { page, history, file } = entry;
  const update = useDocuments((s) => s.update);
  const [pdf, setPdf] = useState<PDFDocumentProxy>();
  const reduced = useReducedMotion();
  const [zoom, setZoom] = useState(100);
  const [width, setWidth] = useState(0);
  const [chat, setChat] = useState(false);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const paper = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const cache = useRef(new Map<number, string>());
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
  }, []);
  useEffect(() => {
    paper.current?.scrollTo(0, 0);
  }, [page]);
  useEffect(() => {
    if (history.length)
      log.current?.scrollTo({
        top: log.current.scrollHeight,
        behavior: reduced ? "instant" : "smooth",
      });
  }, [history, chat, status, reduced]);
  function go(n: number) {
    update(entry, { page: n });
    setChat(false);
  }
  async function ask(raw: string) {
    const question = raw.trim();
    if (!question || busy || !pdf) return;
    setQuery("");
    setBusy(true);
    setStatus("");
    try {
      const words =
        question
          .toLowerCase()
          .match(/[\p{L}\p{N}]+/gu)
          ?.filter(
            (w) =>
              ![
                "the",
                "do",
                "why",
                "how",
                "a",
                "what",
                "is",
                "and",
                "are",
                "can",
                "this",
                "in",
                "to",
                "of",
                "does",
              ].includes(w),
          ) || [];
      const matches: (Result["passages"][number] & { score: number })[] = [];
      let readable = false;
      for (let n = 1; n <= Math.min(pdf.numPages, 100); n++) {
        let text = cache.current.get(n);
        if (text === undefined) {
          const content = await (await pdf.getPage(n)).getTextContent();
          text = content.items
            .map((item) => ("str" in item ? item.str : ""))
            .join(" ")
            .replace(/\s+/g, " ")
            .trim();
          cache.current.set(n, text);
        }
        if (text) readable = true;
        for (const sentence of text.split(/(?<=[.!?])\s+/)) {
          const score = words.filter((w) =>
            sentence.toLowerCase().includes(w),
          ).length;
          if (score)
            matches.push({ text: sentence.slice(0, 550), score, page: n });
        }
      }
      if (!readable) {
        setStatus(
          "No selectable text found. Scanned pages need text recognition first.",
        );
        return;
      }
      const passages = matches.sort((a, b) => b.score - a.score).slice(0, 3);
      update(entry, { history: [...history, { question, passages }] });
    } catch {
      setStatus("Unable to search this PDF. Try another document.");
    } finally {
      setBusy(false);
    }
  }
  const sample = typeof file === "string";
  const prompts = sample
    ? [
        "Why do wildflowers bloom together?",
        "How can I protect fragile roots?",
        "What do bumblebees collect?",
      ]
    : ["Introduction", "Key findings", "Conclusion"];
  return (
    <div className="desk" data-chat={chat}>
      <div className="switch">
        <button aria-pressed={!chat} onClick={() => setChat(false)}>
          {!chat && (
            <motion.span
              className="tab-fill"
              layoutId="active-tab"
              transition={{ duration: reduced ? 0 : 0.22 }}
            />
          )}
          Document
        </button>
        <button aria-pressed={chat} onClick={() => setChat(true)}>
          {chat && (
            <motion.span
              className="tab-fill"
              layoutId="active-tab"
              transition={{ duration: reduced ? 0 : 0.22 }}
            />
          )}
          Chat
        </button>
        <button onClick={open} aria-label="New PDF">
          <Add />
        </button>
      </div>
      <section className="viewer" aria-label="PDF reader">
        <div className="tools">
          <button
            aria-label="Previous page"
            disabled={page <= 1}
            onClick={() => go(page - 1)}
          >
            <ArrowLeft2 />
          </button>
          <span>
            Page {page} of {pdf?.numPages ?? "…"}
          </span>
          <button
            aria-label="Next page"
            disabled={!pdf || page >= pdf.numPages}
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
          <span key={zoom} className="zoom-value">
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
      <section className="conversation" aria-label="Document chat">
        <div className="chat-top">
          <Messages2 size={22} color="#7050c8" variant="Bulk" />
          Document chat
          {history.length > 0 && (
            <button
              aria-label="Clear conversation"
              disabled={busy}
              onClick={() => update(entry, { history: [] })}
            >
              <Trash size={19} />
            </button>
          )}
        </div>
        <div className="chat-log" ref={log} aria-live="polite">
          {!history.length && (
            <div className="welcome">
              <div className="magic">
                <MagicStar variant="Bulk" size={43} />
              </div>
              <h1>Ask your document</h1>
              <p>Find passages in your PDF and jump straight to the source.</p>
              <div className="prompts">
                {prompts.map((q, i) => {
                  const Icon = [Book1, QuoteUp, SearchNormal1][i];
                  return (
                    <button
                      disabled={!pdf || busy}
                      key={q}
                      onClick={() => ask(q)}
                    >
                      <Icon size={19} />
                      {q}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          {history.map(({ question, passages }, i) => (
            <div className="turn" key={i}>
              <p>{question}</p>
              {passages.length === 0
                ? "No matches found. Try another phrase."
                : passages.map((passage, j) => (
                    <motion.blockquote
                      key={j}
                      initial={reduced ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.23, delay: j * 0.065 }}
                    >
                      {passage.text}
                      <button onClick={() => go(passage.page)}>
                        Page {passage.page}{" "}
                        <ArrowRight aria-hidden="true" size={14} />
                      </button>
                    </motion.blockquote>
                  ))}
            </div>
          ))}
          {busy ? (
            <span className="searching">Searching document…</span>
          ) : (
            status
          )}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(query);
          }}
        >
          <textarea
            placeholder="Ask about this PDF…"
            aria-label="Ask about this PDF"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                ask(query);
              }
            }}
          />
          <div>
            <SearchNormal1 size={16} />
            Local search {pdf && pdf.numPages > 100 ? "· First 100 pages" : ""}
            <button
              aria-label="Send question"
              disabled={busy || !pdf || !query.trim()}
            >
              <ArrowUp size={21} />
            </button>
          </div>
        </form>
        <small>
          <ShieldTick size={15} /> Private search · Runs in this tab
        </small>
      </section>
    </div>
  );
}
