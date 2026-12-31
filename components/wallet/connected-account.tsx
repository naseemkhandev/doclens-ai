import { Button } from "@/components/ui/button";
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
      <div className="linked-account flex gap-3 items-center bg-[#f5f3fc] rounded-[18px] m-[0_0_20px] text-left p-4 wrap-anywhere">
        <TickCircle size={24} variant="Bulk" />
        <div>
          <strong>{state.providerName}</strong>
          <small>{state.model || "TensorPass AI Wallet"}</small>
        </div>
      </div>
      <Button
        variant="plain"
        size="auto"
        className="primary"
        onClick={confirm ? () => request() : close}
      >
        {confirm ? "Disconnect" : "Back to document"}
      </Button>
      <Button
        variant="plain"
        size="auto"
        className="secondary"
        onClick={() => setConfirm(!confirm)}
      >
        {!confirm && <Logout size={17} />}
        {confirm ? "Cancel" : "Disconnect AI"}
      </Button>
    </>
  );
}
