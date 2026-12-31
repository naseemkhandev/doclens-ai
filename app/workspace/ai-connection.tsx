import { useEffect, useState } from "react";
import type { AiConnect, ConnectionState } from "@tensorpass/aiconnect";
import {
  ArrowRight,
  ExportSquare,
  Wallet,
  TickCircle,
  ShieldTick,
  Refresh,
  Logout,
  ArrowLeft,
  InfoCircle,
} from "iconsax-reactjs";
import "./ai-connection.css";

// One client per tab. The SDK watches wallet announcements for its lifetime.
let client: AiConnect | undefined;
let loading: Promise<AiConnect> | undefined;
function loadWallet() {
  return (loading ??= import("@tensorpass/aiconnect")
    .then(({ AiConnect }) => {
      client = new AiConnect({
        siteKey: process.env.NEXT_PUBLIC_TENSORPASS_SITE_KEY,
        freeAnswers: false,
      });
      return client;
    })
    .catch((error) => {
      loading = undefined;
      throw error;
    }));
}
export function useConnection(open: boolean) {
  const [state, setState] = useState<ConnectionState>(
    () => client?.state ?? { status: "checking" },
  );
  const [failure, setFailure] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!open && !loading) return;
    let active = true;
    let unsubscribe: (() => void) | undefined;
    loadWallet()
      .then((wallet) => {
        if (!active) return;
        setState(wallet.state);
        unsubscribe = wallet.subscribe(setState);
      })
      .catch(() => {
        if (active)
          setFailure(
            "Couldn’t load TensorPass. Check your connection and try again.",
          );
      });
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [open, attempt]);
  return {
    state,
    failure,
    retry: () => {
      setFailure("");
      setAttempt((n) => n + 1);
    },
  };
}
const providers = [
  ["chatgpt", "ChatGPT"],
  ["claude", "Claude"],
  ["gemini", "Gemini"],
  ["openrouter", "OpenRouter"],
];
export function ConnectionPanel({
  connection,
  close,
}: {
  connection: ReturnType<typeof useConnection>;
  close: () => void;
}) {
  const { state, failure, retry } = connection;
  const [provider, setProvider] = useState("");
  const [setup, setSetup] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const connected = state.status === "connected";
  const unavailable = state.status === "noWallet";
  const choose = unavailable || client?.walletOpensOnAccount;
  const busy =
    pending || state.status === "connecting" || state.status === "signingIn";
  const name = providers.find(([id]) => id === provider)?.[1];
  async function request(useDefault = false) {
    if (!client || busy) return;
    setError("");
    setPending(true);
    try {
      if (connected) {
        await client.disconnect();
        setConfirm(false);
        setProvider("");
      } else {
        await client.connect(
          !useDefault && provider && client.walletOpensOnAccount
            ? { provider }
            : undefined,
        );
        setSetup(client.state.status === "noWallet");
      }
    } catch {
      setError(
        connected
          ? "Couldn’t disconnect. Please try again."
          : "Unable to reach your wallet. Try again.",
      );
    } finally {
      setPending(false);
    }
  }
  const stage = failure
    ? "failed"
    : busy
      ? "waiting"
      : state.status === "checking"
        ? "checking"
        : connected
          ? confirm
            ? "confirm"
            : "connected"
          : unavailable && setup
            ? "install"
            : "select";
  return (
    <div className="ai-flow">
      <div className="ai-scene">
        <div>
          {connected ? (
            <TickCircle variant="Bulk" size={36} />
          ) : (
            <Wallet variant="Bulk" size={36} />
          )}
        </div>
      </div>
      <div key={stage} className="ai-content">
        {failure ? (
          <>
            <h2>Connection unavailable</h2>
            <p role="alert">{failure}</p>
            <button className="primary" onClick={retry}>
              <Refresh size={18} />
              Try again
            </button>
          </>
        ) : busy || state.status === "checking" ? (
          <div role="status">
            <h2>
              {busy
                ? connected
                  ? "Disconnecting…"
                  : "Approve in AI Wallet"
                : "Looking for AI Wallet…"}
            </h2>
            <p>
              {busy && !connected
                ? "Confirm your account in the wallet window. You can return to your document while you wait."
                : "Checking your TensorPass connection."}
            </p>
            <div className="wallet-meter" />
            <button className="secondary" onClick={close}>
              Back to document
            </button>
          </div>
        ) : connected ? (
          <>
            <h2>{confirm ? "Disconnect your AI?" : "AI connected"}</h2>
            <p>
              {confirm
                ? "You can reconnect later. Your open PDFs and local search history will stay in this tab."
                : "AI questions and summaries share selected PDF text and recent AI turns with your provider. Switch to local search anytime."}
            </p>
            <div className="linked-account">
              <TickCircle size={24} variant="Bulk" />
              <div>
                <strong>{state.providerName}</strong>
                <small>{state.model || "TensorPass AI Wallet"}</small>
              </div>
            </div>
            <button
              className="primary"
              onClick={confirm ? () => request() : close}
            >
              {confirm ? "Disconnect" : "Back to document"}
            </button>
            <button className="secondary" onClick={() => setConfirm(!confirm)}>
              {!confirm && <Logout size={17} />}
              {confirm ? "Cancel" : "Disconnect AI"}
            </button>
          </>
        ) : unavailable && setup ? (
          <>
            <h2>Set up AI Wallet</h2>
            <p>
              We couldn’t find TensorPass AI Wallet in this browser. Add it and
              sign in{name ? " to " + name : ""}, then return here.
            </p>
            <a
              className="primary"
              href={client?.installUrl || "https://tensorpass.app/"}
              target="_blank"
              rel="noreferrer"
            >
              Get AI Wallet <ExportSquare size={18} />
            </a>
            <p className="hint">
              If the extension needs a refresh, save your work first. Reloading
              clears the PDFs in this tab.
            </p>
            <button className="secondary" onClick={() => setSetup(false)}>
              <ArrowLeft size={17} />
              Back to providers
            </button>
          </>
        ) : (
          <>
            <h2>Connect your AI</h2>
            <p>
              {choose
                ? "Choose an account to connect through TensorPass AI Wallet."
                : "Choose your account in TensorPass AI Wallet and approve the connection."}
            </p>
            {choose && (
              <fieldset>
                <legend className="sr-only">Preferred provider</legend>
                {providers.map(([id, label]) => (
                  <label key={id}>
                    <input
                      type="radio"
                      name="provider"
                      value={id}
                      checked={provider === id}
                      onChange={() => setProvider(id)}
                    />
                    {label}
                    {provider === id ? (
                      <TickCircle size={20} variant="Bold" />
                    ) : (
                      <span />
                    )}
                  </label>
                ))}
              </fieldset>
            )}
            {state.status === "error" && (
              <div className="ai-error" role="alert">
                <InfoCircle size={19} />
                {state.message ||
                  "Connection declined. Try again when you’re ready."}
              </div>
            )}
            <button
              className="primary"
              onClick={() => (unavailable ? setSetup(true) : request())}
            >
              {unavailable
                ? "Set up AI Wallet"
                : state.status === "error"
                  ? "Try again"
                  : provider && choose
                    ? "Continue with " + name
                    : "Open AI Wallet"}
              <ArrowRight size={20} />
            </button>
            {choose && provider && !unavailable && (
              <button
                className="secondary"
                onClick={() => {
                  setProvider("");
                  void request(true);
                }}
              >
                Choose another provider in wallet
              </button>
            )}
          </>
        )}
        {error && (
          <div className="ai-error" role="alert">
            {error}
          </div>
        )}
        <div className="ai-note">
          <ShieldTick size={17} />
          Connecting doesn’t share your PDF.
        </div>
      </div>
      <a
        className="ai-credit"
        href="https://tensorpass.app/"
        target="_blank"
        rel="noreferrer"
      >
        Explore TensorPass <ExportSquare size={15} aria-hidden="true" />
      </a>
    </div>
  );
}
