import { Button } from "@/components/ui/button";
import { useState, useRef } from "react";
import { useDocuments } from "@/lib/documents";
import { CloseCircle, DocumentText, Messages2, Trash } from "iconsax-reactjs";

export function PrivacySettings() {
  const [action, setAction] = useState<"history" | "session" | null>(null);
  const [notice, setNotice] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const { entries, clear } = useDocuments();
  const count = entries.reduce((sum, item) => sum + item.history.length, 0);
  function show(next: NonNullable<typeof action>) {
    setAction(next);
    setNotice("");
    dialog.current?.showModal();
  }
  const reset = action === "session";
  return (
    <>
      <p>
        Resetting this tab clears open files and chats. Cloud copies survive a tab reset. When shared storage fills up, all cloud copies are permanently deleted.
        Preferences are saved separately on this device.
      </p>
      <div className="pref-row flex items-center gap-4 [border-top:1px_solid_var(--edge)] py-6 px-0 max-[581px]:gap-2 max-[581px]:py-[19px] max-[581px]:px-0">
        <Messages2 />
        <div>
          <h3>Chat history</h3>
          <p>
            {count} {count === 1 ? "question" : "questions"} across all
            documents
          </p>
        </div>
        <Button
          variant="destructive"
          className="max-[581px]:text-xs max-[581px]:px-3"
          disabled={!count}
          onClick={() => show("history")}
        >
          Clear chats
        </Button>
      </div>
      <div className="pref-row flex items-center gap-4 [border-top:1px_solid_var(--edge)] py-6 px-0 max-[581px]:gap-2 max-[581px]:py-[19px] max-[581px]:px-0">
        <DocumentText />
        <div>
          <h3>Current session</h3>
          <p>
            {entries.length - 1} uploaded{" "}
            {entries.length === 2 ? "PDF" : "PDFs"} and the sample
          </p>
        </div>
        <Button
          variant="destructive"
          className="max-[581px]:text-xs max-[581px]:px-3"
          onClick={() => show("session")}
        >
          Reset session
        </Button>
      </div>
      <p>
        Clearing local data doesn’t disconnect your wallet or delete records
        held by your provider.
      </p>
      <div role="status">{notice}</div>
      <div className="ws pref-dialog [--line:var(--border)] [--violet:var(--primary)] h-dvh flex flex-col text-foreground [font:14px/1.5_var(--font-geist-sans),sans-serif] tracking-[-0.015em] overflow-hidden">
        <dialog
          ref={dialog}
          onClose={() => setAction(null)}
          aria-label={reset ? "Reset session" : "Clear chats"}
        >
          <Button
            variant="plain"
            size="auto"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            <CloseCircle />
          </Button>
          {action && (
            <>
              <Trash className="text-destructive" size={30} />
              <h2>{reset ? "Reset this session?" : "Clear all chats?"}</h2>
              <p>
                {reset
                  ? "All uploaded PDFs and conversations will close. Only the sample will remain."
                  : "All questions and answers will be removed. Your PDFs will stay open."}{" "}
                This can’t be undone.
              </p>
              <div className="flex flex-wrap items-center gap-2.5 justify-end">
                <Button
                  variant="outline"
                  onClick={() => dialog.current?.close()}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    clear(reset);
                    dialog.current?.close();
                    setNotice(
                      reset
                        ? "Session reset. Only the sample remains."
                        : "Chat history cleared.",
                    );
                  }}
                >
                  {reset ? "Reset session" : "Clear chats"}
                </Button>
              </div>
            </>
          )}
        </dialog>
      </div>
    </>
  );
}
