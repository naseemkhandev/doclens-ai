import { Button } from "@/components/ui/button";
import { Wallet } from "iconsax-reactjs";
import { useWalletDialog } from "@/hooks/use-connection";
import { WalletDialog } from "@/components/wallet/wallet-dialog";

export function AccountSettings() {
  const wallet = useWalletDialog();
  const { connection } = wallet;
  const account =
    connection.state.status === "connected" ? connection.state : null;

  return (
    <>
      <p>Manage the AI account you use for answers and summaries.</p>
      <div className="wallet-box flex items-center gap-4 bg-[var(--tint)] p-5.5 rounded-[19px] mb-7 wrap-anywhere max-[581px]:flex-wrap max-[581px]:p-4">
        <Wallet size={34} variant="Bulk" />
        <div>
          <h3>{account?.providerName || "TensorPass AI Wallet"}</h3>
          <p>
            {account
              ? account.model || "Connected"
              : "Connect to use AI features"}
          </p>
        </div>
        <Button
          variant="plain"
          size="auto"
          className="action"
          onClick={wallet.show}
        >
          {account ? "Manage" : "Connect AI"}
        </Button>
      </div>
      <h3>What gets shared?</h3>
      <p>
        AI requests include your question, selected PDF text and up to two
        recent AI turns from this document and wallet session. A short PDF may
        fit in full.
      </p>
      <p>Choose Local search in the workspace to keep searches in this tab.</p>
      <div className="ws pref-dialog [--line:#e9e7ea] [--violet:#6743bd] h-dvh flex flex-col text-[#1a1820] [font:14px/1.5_var(--font-geist-sans),sans-serif] tracking-[-0.015em] overflow-hidden">
        <WalletDialog wallet={wallet} />
      </div>
    </>
  );
}
