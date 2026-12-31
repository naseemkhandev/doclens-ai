import {useState} from "react";
import type {Connection} from "./use-connection";
export function useWalletFlow(connection:Connection){
  const { state,client,failure } = connection;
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
return {provider,setProvider,setup,setSetup,confirm,setConfirm,error,unavailable,choose,busy,request,stage};
}