import { type ConnectedState } from "@tensorpass/aiconnect";
import { Logout, TickCircle } from "iconsax-reactjs";

export function ConnectedAccount({
  state,
  confirm,
  setConfirm,
  request,
  close,
}: {
  state: ConnectedState;
  confirm: boolean;
  setConfirm: (next: boolean) => void;
  request: () => void;
  close: () => void;
}) {
  return (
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
      <button className="primary" onClick={confirm ? () => request() : close}>
        {confirm ? "Disconnect" : "Back to document"}
      </button>
      <button className="secondary" onClick={() => setConfirm(!confirm)}>
        {!confirm && <Logout size={17} />}
        {confirm ? "Cancel" : "Disconnect AI"}
      </button>
    </>
  );
}
