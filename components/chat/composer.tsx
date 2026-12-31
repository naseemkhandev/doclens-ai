import { SearchScope } from "./search-scope";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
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
        {count && count > 1 ? (
          <SearchScope count={count} controller={controller} />
        ) : null}
        {linked && (
          <Button
            variant="plain"
            size="auto"
            disabled={busy}
            title={
              ai ? "Switch to private local search" : "Switch to connected AI"
            }
            onClick={() => setLocal(!local)}
          >
            {ai ? <SearchNormal1 size={16} /> : <MagicStar size={16} />}
            {ai ? "Local search" : "Use AI"}
          </Button>
        )}
        {(!local || !linked) && (
          <Button
            variant="plain"
            size="auto"
            className="summarize"
            disabled={!count || busy}
            onClick={() => ask(summaryPrompt, true)}
          >
            <MagicStar variant="Bulk" size={18} />
            {ai ? "Summarize PDF" : "Connect AI to summarize"}
          </Button>
        )}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(query);
        }}
      >
        <Textarea
          className="min-h-0 field-sizing-fixed rounded-none border-0 p-0 focus-visible:ring-0 dark:bg-transparent"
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

          {busy ? (
            <Button
              variant="action"
              size="icon"
              className="ml-auto"
              key="stop"
              type="button"
              aria-label="Stop response"
              onClick={(event) => {
                event.preventDefault();
                cancel();
              }}
            >
              <StopCircle size={23} />
            </Button>
          ) : (
            <Button
              variant="action"
              size="icon"
              className="ml-auto"
              key="send"
              type="submit"
              aria-label="Send question"
              disabled={busy || !count || !query.trim()}
            >
              <ArrowUp size={21} />
            </Button>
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
