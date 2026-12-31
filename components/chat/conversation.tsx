import { Button } from "@/components/ui/button";
import { useEffect, useRef } from "react";
import { type Entry } from "@/lib/documents";
import { type ConnectedState } from "@tensorpass/aiconnect";
import { type PDFDocumentProxy } from "pdfjs-dist";
import { ExportMenu } from "./export-menu";
import { Messages2, Refresh, Trash } from "iconsax-reactjs";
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
  go: (n: number, text?: string) => void;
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
    <section
      className="conversation h-full overflow-hidden min-h-0 flex flex-col min-w-0 w-[clamp(355px,31vw,540px)] [border-left:1px_solid_var(--line)] [background:linear-gradient(#fff_12%,#fbf9ff_46%,white_84%)] max-[761px]:w-full max-[761px]:flex-1 max-[761px]:[border:none] max-[761px]:animate-[fade-in_0.22s]"
      aria-label="Document chat"
    >
      <div className="chat-top flex items-center gap-2.5 py-0 px-[25px] h-16 text-[16px] font-semibold tracking-[-0.035em] [border-bottom:1px_solid_var(--line)] flex-none max-[761px]:hidden">
        <Messages2 size={22} color="var(--violet)" variant="Bulk" />
        Document chat
        {history.length > 0 && (
          <div className="ml-auto flex items-center gap-1">
            <ExportMenu entry={entry} busy={busy} />
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Clear conversation"
              disabled={busy}
              onClick={controller.clear}
            >
              <Trash size={19} />
            </Button>
          </div>
        )}
      </div>
      <div
        className="chat-log min-h-0 flex-1 overflow-auto p-6.5 flex flex-col wrap-anywhere max-[761px]:py-3.5 max-[761px]:px-5"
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
        {!busy && controller.regenerate && (
          <Button
            variant="ghost"
            size="sm"
            className="self-start gap-1.5 text-xs text-primary -mt-3"
            onClick={controller.regenerate}
            title="Replace the last response using the same sources"
          >
            <Refresh size={15} aria-hidden="true" />
            Regenerate response
          </Button>
        )}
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
