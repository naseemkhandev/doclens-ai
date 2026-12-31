import { useEffect, useRef } from "react";
import { type Entry } from "@/lib/documents";
import { type ConnectedState } from "@tensorpass/aiconnect";
import { type PDFDocumentProxy } from "pdfjs-dist";
import { Messages2, Trash } from "iconsax-reactjs";
import { useDocumentChat } from "@/hooks/use-document-chat";
import { ChatWelcome } from "@/components/chat/welcome";
import { ChatMessage } from "@/components/chat/message";
import { ChatComposer } from "@/components/chat/composer";

export function Conversation({
  entry,
  pdf,
  account,
  local,
  setLocal,
  connect,
  go,
  chat,
}: {
  entry: Entry;
  pdf?: PDFDocumentProxy;
  account?: ConnectedState;
  local: boolean;
  setLocal: (local: boolean) => void;
  connect: () => void;
  go: (n: number) => void;
  chat: boolean;
}) {
  const controller = useDocumentChat({ entry, pdf, account, local, connect });
  const { draft, busy, ask, ai, followRef, status } = controller;
  const { history } = entry;
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = log.current;
    if (node && followRef.current && (history.length || draft || status))
      node.scrollTop = node.scrollHeight;
  }, [history, chat, status, draft, followRef]);

  return (
    <section className="conversation" aria-label="Document chat">
      <div className="chat-top">
        <Messages2 size={22} color="#7050c8" variant="Bulk" />
        Document chat
        {history.length > 0 && (
          <button
            aria-label="Clear conversation"
            disabled={busy}
            onClick={controller.clear}
          >
            <Trash size={19} />
          </button>
        )}
      </div>
      <div
        className="chat-log"
        ref={log}
        onScroll={(e) => {
          const node = e.currentTarget;
          followRef.current =
            node.scrollHeight - node.scrollTop - node.clientHeight < 80;
        }}
        aria-live="polite"
        aria-busy={busy}
      >
        {!history.length && !busy && (
          <ChatWelcome
            sample={typeof entry.file === "string"}
            ai={!!ai}
            disabled={!pdf || busy}
            ask={ask}
          />
        )}
        {[...history, ...(draft ? [draft] : [])].map((turn, i) => (
          <ChatMessage key={i} turn={turn} pending={turn === draft} go={go} />
        ))}
      </div>
      <ChatComposer
        controller={controller}
        count={pdf?.numPages}
        linked={!!account}
        local={local}
        setLocal={setLocal}
      />
    </section>
  );
}
