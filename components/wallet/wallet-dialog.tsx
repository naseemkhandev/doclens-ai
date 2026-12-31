import { Button } from "@/components/ui/button";
import { CloseCircle } from "iconsax-reactjs";
import type { useWalletDialog } from "@/hooks/use-connection";
import { ConnectionPanel } from "./connection-panel";

export function WalletDialog({
  wallet,
}: {
  wallet: ReturnType<typeof useWalletDialog>;
}) {
  const { modal, open, connection } = wallet;
  return (
    <dialog
      ref={modal}
      className="wallet-modal"
      onClose={() => wallet.onClose()}
      aria-label="Connect AI"
    >
      <Button
        variant="plain"
        size="auto"
        aria-label="Close"
        onClick={() => modal.current?.close()}
      >
        <CloseCircle />
      </Button>
      {open && (
        <ConnectionPanel
          connection={connection}
          close={() => modal.current?.close()}
        />
      )}
    </dialog>
  );
}
