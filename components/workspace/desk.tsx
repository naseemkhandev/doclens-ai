import { Button } from "@/components/ui/button";
import { useState, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useDocuments, type Entry } from "@/lib/documents";
import { type ConnectedState } from "@tensorpass/aiconnect";
import { type PDFDocumentProxy } from "pdfjs-dist";
import { Add } from "iconsax-reactjs";
import { PdfViewer } from "@/components/pdf/viewer";
import { Conversation } from "@/components/chat/conversation";

export function Desk({
  entry,
  open,
  account,
  local,
  setLocal,
  connect,
}: {
  entry: Entry;
  open: () => void;
  account?: ConnectedState;
  local: boolean;
  setLocal: (next: boolean) => void;
  connect: () => void;
}) {
  const { page, file } = entry;
  const update = useDocuments((s) => s.update);
  const [pdf, setPdf] = useState<PDFDocumentProxy>();
  const reduced = useReducedMotion();
  const [chat, setChat] = useState(false);
  const paper = useRef<HTMLDivElement>(null);
  function go(n: number) {
    update(entry, { page: n });
    setChat(false);
    paper.current?.scrollTo(0, 0);
  }
  return (
    <div
      className="desk flex items-stretch h-full overflow-hidden gap-0 animate-[arrive_0.32s_var(--settle)] flex-1 min-h-0 min-w-0 max-[761px]:flex-col"
      data-chat={chat}
    >
      <div className="switch">
        <Button
          variant="plain"
          size="auto"
          aria-pressed={!chat}
          onClick={() => setChat(false)}
        >
          {!chat && (
            <motion.span
              className="tab-fill"
              layoutId="active-tab"
              transition={{ duration: reduced ? 0 : 0.22 }}
            />
          )}
          Document
        </Button>
        <Button
          variant="plain"
          size="auto"
          aria-pressed={chat}
          onClick={() => setChat(true)}
        >
          {chat && (
            <motion.span
              className="tab-fill"
              layoutId="active-tab"
              transition={{ duration: reduced ? 0 : 0.22 }}
            />
          )}
          Chat
        </Button>
        <Button variant="plain" size="auto" onClick={open} aria-label="New PDF">
          <Add />
        </Button>
      </div>
      <PdfViewer
        file={file}
        page={page}
        pdf={pdf}
        setPdf={setPdf}
        go={go}
        open={open}
        paper={paper}
      />
      <Conversation
        entry={entry}
        pdf={pdf}
        account={account}
        local={local}
        setLocal={setLocal}
        connect={connect}
        go={go}
        chat={chat}
      />
    </div>
  );
}
