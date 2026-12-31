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
          <button className="action" onClick={wallet.show}>
            {account ? "Manage" : "Connect AI"}
          </button>
        </div>
        <h3>What gets shared?</h3>
        <p>
          AI requests include your question, selected PDF text and up to two
          recent AI turns from this document and wallet session. A short PDF may
          fit in full.
        </p>
        <p>
          Choose Local search in the workspace to keep searches in this tab.
        </p>
      <div className="ws pref-dialog">
        <WalletDialog wallet={wallet} />
      </div>
    </>
  );
}
