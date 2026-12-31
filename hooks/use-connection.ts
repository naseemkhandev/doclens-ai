import { useState, useEffect, useRef } from "react";
import { type AiConnect, type ConnectionState } from "@tensorpass/aiconnect";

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
    client,
    failure,
    retry: () => {
      setFailure("");
      setAttempt((n) => n + 1);
    },
  };
}
export type Connection = ReturnType<typeof useConnection>;
export function useWalletDialog() {
  const modal = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const connection = useConnection(open);
  function show() {
    setOpen(true);
    modal.current?.showModal();
  }
  return { modal, connection, show, open, onClose: () => setOpen(false) };
}
