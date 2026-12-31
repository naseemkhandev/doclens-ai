import { usePreferences } from "@/lib/preferences";
import { summaryPrompt } from "@/lib/document-chat";
import {
  ArrowUp,
  MagicStar,
  SearchNormal1,
  ShieldTick,
  StopCircle,
} from "iconsax-reactjs";
import type { ChatController } from "@/hooks/use-document-chat";
export function ChatComposer({
  controller,
  count,
  linked,
  local,
  setLocal,
}: {
  controller: ChatController;
  count?: number;
  linked: boolean;
  local: boolean;
  setLocal: (local: boolean) => void;
}) {
  const { enterToSend } = usePreferences();
  const { ask, query, setQuery, busy, ai, status, cancel } = controller;
  return (
    <>
      {status && (
        <div
          role="alert"
          className="chat-error text-[13px] text-[#744312] py-2.5 px-[13px] bg-[#fff6e2] rounded-[14px] mb-3 my-1.5 mx-5"
        >
          {status}
        </div>
      )}
      <div className="chat-actions flex items-center gap-[7px] m-[6px_20px_10px] flex-wrap">
        {linked && (
          <button
            disabled={busy}
            title={
              ai ? "Switch to private local search" : "Switch to connected AI"
            }
            onClick={() => setLocal(!local)}
          >
            {ai ? <SearchNormal1 size={16} /> : <MagicStar size={16} />}
            {ai ? "Local search" : "Use AI"}
          </button>
        )}
        {(!local || !linked) && (
          <button
            className="summarize"
            disabled={!count || busy}
            onClick={() => ask(summaryPrompt, true)}
          >
            <MagicStar variant="Bulk" size={18} />
            {ai ? "Summarize PDF" : "Connect AI to summarize"}
          </button>
        )}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(query);
        }}
      >
        <textarea
          readOnly={busy}
          maxLength={3000}
          placeholder={
            ai
              ? "Ask " + ai.providerName + " about this PDF…"
              : "Ask about this PDF…"
          }
          aria-label="Ask about this PDF"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              (enterToSend || e.metaKey || e.ctrlKey) &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              ask(query);
            }
          }}
        />
        <div>
          {ai ? (
            <>
              <MagicStar size={17} variant="Bulk" />
              <span className="provider-name whitespace-nowrap text-ellipsis overflow-hidden max-w-[45%]">
                {ai.providerName}
              </span>
            </>
          ) : (
            <>
              <SearchNormal1 size={16} />
              Local search
            </>
          )}
          {count && count > 100 ? " · First 100 pages" : ""}
          {busy ? (
            <button type="button" aria-label="Stop response" onClick={cancel}>
              <StopCircle size={23} />
            </button>
          ) : (
            <button
              aria-label="Send question"
              disabled={busy || !count || !query.trim()}
            >
              <ArrowUp size={21} />
            </button>
          )}
        </div>
      </form>
      <small>
        {ai ? (
          "Sends your question, excerpts and recent AI turns to " +
          ai.providerName +
          "."
        ) : (
          <>
            <ShieldTick size={15} />
            Private search · Runs in this tab
          </>
        )}
      </small>
    </>
  );
}
