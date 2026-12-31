import { Button, buttonVariants } from "@/components/ui/button";
import { useWalletFlow } from "@/hooks/use-wallet-flow";
import {
  ArrowLeft,
  ArrowRight,
  ExportSquare,
  InfoCircle,
  Refresh,
  ShieldTick,
  TickCircle,
  Wallet,
} from "iconsax-reactjs";
import type { Connection } from "@/hooks/use-connection";
import { providers, ProviderOptions } from "./provider-options";
import { ConnectedAccount } from "./connected-account";
import "./ai-connection.css";
export function ConnectionPanel({
  connection,
  close,
}: {
  connection: Connection;
  close: () => void;
}) {
  const { state, client, failure, retry } = connection;
  const {
    provider,
    setProvider,
    setup,
    setSetup,
    confirm,
    setConfirm,
    error,
    unavailable,
    choose,
    busy,
    request,
    stage,
  } = useWalletFlow(connection);
  const connected = state.status === "connected";
  const name = providers.find(([id]) => id === provider)?.[1];
  return (
    <div className="ai-flow text-center p-[8px_8px_22px]">
      <div className="ai-scene h-[113px] rounded-[23px] [background:#ede6fc_url(/meadow.webp)_center_84%_/_cover] grid justify-items-center items-end max-[481px]:h-23.5">
        <div>
          {connected ? (
            <TickCircle variant="Bulk" size={36} />
          ) : (
            <Wallet variant="Bulk" size={36} />
          )}
        </div>
      </div>
      <div
        key={stage}
        className="ai-content p-[42px_23px_0] animate-[arrive_0.26s_var(--settle)] max-[481px]:px-2.5"
      >
        {failure ? (
          <>
            <h2>Connection unavailable</h2>
            <p role="alert">{failure}</p>
            <Button
              variant="action"
              size="lg"
              className="w-full"
              onClick={retry}
            >
              <Refresh size={18} />
              Try again
            </Button>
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
            <div className="wallet-meter h-1 rounded-[8px] bg-[#efeafa] overflow-hidden" />
            <Button
              variant="plain"
              size="auto"
              className="secondary"
              onClick={close}
            >
              Back to document
            </Button>
          </div>
        ) : connected ? (
          <ConnectedAccount
            state={state}
            confirm={confirm}
            setConfirm={setConfirm}
            request={request}
            close={close}
          />
        ) : unavailable && setup ? (
          <>
            <h2>Set up AI Wallet</h2>
            <p>
              We couldn’t find TensorPass AI Wallet in this browser. Add it and
              sign in{name ? " to " + name : ""}, then return here.
            </p>
            <a
              className={buttonVariants({
                variant: "action",
                size: "lg",
                className: "w-full",
              })}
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
            <Button
              variant="plain"
              size="auto"
              className="secondary"
              onClick={() => setSetup(false)}
            >
              <ArrowLeft size={17} />
              Back to providers
            </Button>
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
              <ProviderOptions provider={provider} setProvider={setProvider} />
            )}
            {state.status === "error" && (
              <div
                className="ai-error flex gap-3 items-center bg-[#fff1e8] rounded-[18px] m-[0_0_20px] text-left p-4 wrap-anywhere text-[#903709]"
                role="alert"
              >
                <InfoCircle size={19} />
                {state.message ||
                  "Connection declined. Try again when you’re ready."}
              </div>
            )}
            <Button
              variant="action"
              size="lg"
              className="w-full"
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
            </Button>
            {choose && provider && !unavailable && (
              <Button
                variant="plain"
                size="auto"
                className="secondary"
                onClick={() => {
                  setProvider("");
                  void request(true);
                }}
              >
                Choose another provider in wallet
              </Button>
            )}
          </>
        )}
        {error && (
          <div
            className="ai-error flex gap-3 items-center bg-[#fff1e8] rounded-[18px] m-[0_0_20px] text-left p-4 wrap-anywhere text-[#903709]"
            role="alert"
          >
            {error}
          </div>
        )}
        <div className="ai-note flex gap-[7px] items-center text-[12px] justify-center text-[#655e70] m-[18px_0_0] max-[481px]:text-[11px]">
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
