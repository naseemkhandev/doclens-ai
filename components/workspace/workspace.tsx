import { useState, useEffect } from "react";
import { useDocuments } from "@/lib/documents";
import { CloseCircle } from "iconsax-reactjs";
import { useWalletDialog } from "@/hooks/use-connection";
import { WalletDialog } from "@/components/wallet/wallet-dialog";
import { usePdfPicker } from "@/hooks/use-pdf-picker";
import { WorkspaceHeader } from "@/components/workspace/header";
import { Sidebar } from "@/components/workspace/sidebar";
import { Desk } from "@/components/workspace/desk";

export default function Workspace() {
  const [local, setLocal] = useState(false);
  const { entries, active, select, revision } = useDocuments();

  const [side, setSide] = useState(() => window.innerWidth > 1050);
  useEffect(() => {
    const media = window.matchMedia("(max-width:1050px)");
    const change = () => setSide(!media.matches);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);

  const wallet = useWalletDialog();
  const { connection, show: showWallet } = wallet;
  const { open, error, clearError, getInputProps } = usePdfPicker(choose);
  const linked = connection.state.status === "connected";
  const [missing, setMissing] = useState(
    () => location.hash === "#upload" && entries.length === 1,
  );
  function choose(index: number | File) {
    select(index);
    setMissing(false);
    clearError();
    window.history.replaceState(
      null,
      "",
      index === 0 ? "/workspace" : "/workspace#upload",
    );
    if (window.innerWidth <= 1050) setSide(false);
  }
  const entry = entries[active];
  return (
    <div className="ws">
      <WorkspaceHeader
        title={missing ? "Open a PDF" : entry.name}
        side={side}
        toggle={() => setSide(!side)}
        linked={linked}
        showWallet={showWallet}
      />
      <input {...getInputProps()} />
      <div className="ws-body" data-open={side}>
        <Sidebar
          side={side}
          close={() => setSide(false)}
          open={open}
          choose={choose}
          missing={missing}
        />
        {missing ? (
          <div className="missing">
            Your local file closed on reload.
            <button className="new" onClick={open}>
              Choose PDF
            </button>
            <button onClick={() => choose(0)}>Open sample</button>
          </div>
        ) : (
          <Desk
            key={active + "-" + revision}
            local={local}
            setLocal={setLocal}
            account={
              connection.state.status === "connected"
                ? connection.state
                : undefined
            }
            connect={showWallet}
            entry={entry}
            open={open}
          />
        )}
      </div>
      {error && (
        <button className="notice" role="alert" onClick={clearError}>
          {error}
          <CloseCircle />
        </button>
      )}
      <WalletDialog wallet={wallet} />
    </div>
  );
}
