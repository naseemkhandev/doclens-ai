import { Wordmark } from "@/components/wordmark";
import { DocumentText, SidebarLeft, TickCircle, Wallet } from "iconsax-reactjs";
import Link from "next/link";

export function WorkspaceHeader({
  side,
  toggle,
  title,
  linked,
  showWallet,
}: {
  side: boolean;
  toggle: () => void;
  title: string;
  linked: boolean;
  showWallet: () => void;
}) {
  return (
    <div className="ws-head">
      <button aria-label="Toggle sidebar" aria-expanded={side} onClick={toggle}>
        <SidebarLeft />
      </button>
      <Link href="/" className="ws-logo" aria-label="DocLens AI home">
        <Wordmark size={33} />
      </Link>
      <div className="ws-title">
        <DocumentText size={20} />
        <strong>{title}</strong>
      </div>
      <button className="connect" onClick={showWallet}>
        {linked ? (
          <>
            <TickCircle variant="Bulk" size={20} color="#b7f4bd" />
            AI connected
          </>
        ) : (
          <>
            <Wallet size={19} />
            Connect AI
          </>
        )}
      </button>
    </div>
  );
}
