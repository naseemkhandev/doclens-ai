import { useRef, useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  ArrowLeft,
  ArrowDown2,
  ExportSquare,
  Wallet,
  ColorSwatch,
  ShieldTick,
  Sun1,
  Moon,
  Monitor,
  TickCircle,
  Keyboard,
  SearchZoomIn,
  CloseCircle,
  Trash,
  DocumentText,
  Messages2,
} from "iconsax-reactjs";
import { Wordmark } from "@/components/wordmark";
import { usePreferences } from "@/lib/preferences";
import { useDocuments } from "@/lib/documents";
import { ConnectionPanel, useConnection } from "../workspace/ai-connection";

const sections = [
  ["Appearance", ColorSwatch],
  ["AI connection", Wallet],
  ["Data & privacy", ShieldTick],
] as const;
const themes = [
  ["light", "Light", Sun1],
  ["dark", "Dark", Moon],
  ["system", "System", Monitor],
] as const;
export default function Settings() {
  const [section, setSection] = useState(0);
  const [action, setAction] = useState<"wallet" | "history" | "session" | null>(
    null,
  );
  const [notice, setNotice] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const { theme, setTheme } = useTheme();
  const { zoom, enterToSend } = usePreferences();
  const { entries, active, clear } = useDocuments();
  const count = entries.reduce((sum, item) => sum + item.history.length, 0);
  const connection = useConnection(action === "wallet");
  const account =
    connection.state.status === "connected" ? connection.state : null;
  function show(next: NonNullable<typeof action>) {
    setAction(next);
    setNotice("");
    dialog.current?.showModal();
  }
  const reset = action === "session";
  return (
    <div className="preferences">
      <title>Settings · DocLens AI</title>
      <div className="pref-head">
        <Link href="/" className="pref-brand">
          <Wordmark size={34} />
        </Link>
        <Link
          className="return"
          href={active ? "/workspace#upload" : "/workspace"}
        >
          <ArrowLeft size={18} />
          Back to workspace
        </Link>
      </div>
      <main className="pref-main">
        <div className="pref-banner">
          <h1>Settings</h1>
          <p>Make DocLens your own.</p>
        </div>
        <div className="pref-grid">
          <div
            className="pref-menu"
            role="group"
            aria-label="Settings categories"
          >
            {sections.map(([label, Icon], i) => (
              <button
                key={label}
                aria-pressed={i === section}
                onClick={() => {
                  setSection(i);
                  setNotice("");
                }}
              >
                <Icon size={21} variant={i === section ? "Bulk" : "Linear"} />
                {label}
              </button>
            ))}
            <a
              href="https://github.com/naseemkhandev/doclens-ai"
              target="_blank"
              rel="noreferrer"
            >
              View on GitHub <ExportSquare size={16} />
            </a>
          </div>
          <section
            key={section}
            className="pref-panel"
            aria-label={sections[section][0]}
          >
            <h2>{sections[section][0]}</h2>
            {section === 0 ? (
              <>
                <p>Choose how DocLens looks on this device.</p>
                <fieldset className="theme-options">
                  <legend className="sr-only">Theme</legend>
                  {themes.map(([id, label, Icon]) => (
                    <label key={id}>
                      <input
                        type="radio"
                        name="theme"
                        value={id}
                        checked={theme === id}
                        onChange={() => setTheme(id)}
                      />
                      <span className={"mini " + id + "-mini"}>
                        <span>
                          <i />
                          <i />
                          <i />
                        </span>
                        <span>
                          <i />
                          <i />
                          <i />
                        </span>
                      </span>
                      <span className="theme-name">
                        <Icon size={18} />
                        {label}
                        {theme === id && (
                          <TickCircle size={19} variant="Bold" />
                        )}
                      </span>
                    </label>
                  ))}
                </fieldset>
                <div className="pref-row">
                  <SearchZoomIn />
                  <div>
                    <h3>Default zoom</h3>
                    <p>Starting size for the PDF reader.</p>
                  </div>
                  <label className="zoom-select">
                    <select
                      aria-label="Default zoom"
                      value={zoom}
                      onChange={(e) =>
                        usePreferences.setState({
                          zoom: Number(e.target.value),
                        })
                      }
                    >
                      {[75, 100, 125, 150, 175, 200].map((n) => (
                        <option value={n} key={n}>
                          {n === 100 ? "Fit width" : n + "%"}
                        </option>
                      ))}
                    </select>
                    <ArrowDown2 size={15} />
                  </label>
                </div>
                <div className="pref-row">
                  <Keyboard />
                  <div>
                    <h3>Enter to send</h3>
                    <p>
                      {enterToSend
                        ? "Use Shift + Enter for a new line."
                        : "Use Ctrl or ⌘ + Enter to send."}
                    </p>
                  </div>
                  <button
                    className="toggle"
                    role="switch"
                    aria-label="Enter to send"
                    aria-checked={enterToSend}
                    onClick={() =>
                      usePreferences.setState({ enterToSend: !enterToSend })
                    }
                  >
                    <span />
                  </button>
                </div>
              </>
            ) : section === 1 ? (
              <>
                <p>Manage the AI account you use for answers and summaries.</p>
                <div className="wallet-box">
                  <Wallet size={34} variant="Bulk" />
                  <div>
                    <h3>{account?.providerName || "TensorPass AI Wallet"}</h3>
                    <p>
                      {account
                        ? account.model || "Connected"
                        : "Connect to use AI features"}
                    </p>
                  </div>
                  <button className="action" onClick={() => show("wallet")}>
                    {account ? "Manage" : "Connect AI"}
                  </button>
                </div>
                <h3>What gets shared?</h3>
                <p>
                  AI requests include your question, selected PDF text and up to
                  two recent AI turns from this document and wallet session. A
                  short PDF may fit in full.
                </p>
                <p>
                  Choose Local search in the workspace to keep searches in this
                  tab.
                </p>
              </>
            ) : (
              <>
                <p>
                  Files and chats stay in memory until you reload or close this
                  tab. Preferences are saved separately on this device.
                </p>
                <div className="pref-row">
                  <Messages2 />
                  <div>
                    <h3>Chat history</h3>
                    <p>
                      {count} {count === 1 ? "question" : "questions"} across
                      all documents
                    </p>
                  </div>
                  <button
                    className="danger"
                    disabled={!count}
                    onClick={() => show("history")}
                  >
                    Clear chats
                  </button>
                </div>
                <div className="pref-row">
                  <DocumentText />
                  <div>
                    <h3>Current session</h3>
                    <p>
                      {entries.length - 1} uploaded{" "}
                      {entries.length === 2 ? "PDF" : "PDFs"} and the sample
                    </p>
                  </div>
                  <button className="danger" onClick={() => show("session")}>
                    Reset session
                  </button>
                </div>
                <p>
                  Clearing local data doesn’t disconnect your wallet or delete
                  records held by your provider.
                </p>
                <div role="status">{notice}</div>
              </>
            )}
          </section>
        </div>
      </main>
      <div className="ws pref-dialog">
        <dialog
          ref={dialog}
          className={action === "wallet" ? "wallet-modal" : ""}
          onClose={() => setAction(null)}
          aria-label={
            action === "wallet"
              ? "Connect AI"
              : reset
                ? "Reset session"
                : "Clear chats"
          }
        >
          <button aria-label="Close" onClick={() => dialog.current?.close()}>
            <CloseCircle />
          </button>
          {action === "wallet" ? (
            <ConnectionPanel
              connection={connection}
              close={() => dialog.current?.close()}
            />
          ) : (
            action && (
              <>
                <Trash color="#b93948" size={30} />
                <h2>{reset ? "Reset this session?" : "Clear all chats?"}</h2>
                <p>
                  {reset
                    ? "All uploaded PDFs and conversations will close. Only the sample will remain."
                    : "All questions and answers will be removed. Your PDFs will stay open."}{" "}
                  This can’t be undone.
                </p>
                <div className="confirm-row">
                  <button onClick={() => dialog.current?.close()}>
                    Cancel
                  </button>
                  <button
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
                  </button>
                </div>
              </>
            )
          )}
        </dialog>
      </div>
    </div>
  );
}
