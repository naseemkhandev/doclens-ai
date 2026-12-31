"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import Script from "next/script";
import Link from "next/link";
import { ProfileCircle, Refresh, Google } from "iconsax-reactjs";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { authorize, libraryRequest } from "@/lib/library";

type Account = {
  email: string | null;
  pending: string;
  error: string;
  signIn: () => void;
  signOut: () => void;
  expire: () => void;
};
const AccountContext = createContext<Account | null>(null);
export function useAccount() {
  const value = useContext(AccountContext);
  if (!value) throw new Error("Missing account provider");
  return value;
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const [email, setEmail] = useState<string | null>(null);
  const [pending, setPending] = useState("Checking account…");
  const [error, setError] = useState("");
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) return;
    let active = true;
    libraryRequest({ action: "session" })
      .then((data) => {
        if (active) setEmail(data.email);
      })
      .catch(() => {
        if (active)
          setError("Couldn’t check your account. You can still work locally.");
      })
      .finally(() => {
        if (active) setPending("");
      });
    return () => {
      active = false;
    };
  }, []);
  async function change(signIn: boolean) {
    if (pending) return;
    setPending(signIn ? "Waiting for Google…" : "Signing out…");
    setError("");
    try {
      if (signIn) {
        const code = await authorize();
        setPending("Signing in…");
        const account = await libraryRequest({ action: "connect", code });
        setEmail(account.email);
      } else {
        await libraryRequest({ action: "logout" });
        setEmail(null);
      }
    } catch {
      setError(
        signIn
          ? "Sign-in didn’t finish. Allow popups and try again."
          : "Couldn’t sign out. Check your connection and try again.",
      );
    } finally {
      setPending("");
    }
  }
  return (
    <AccountContext.Provider
      value={{
        email,
        pending,
        error,
        signIn: () => change(true),
        signOut: () => change(false),
        expire: () => {
          setEmail(null);
          setError("Your session ended. Sign in again to access saved PDFs.");
        },
      }}
    >
      {children}
    </AccountContext.Provider>
  );
}

export function LoadingStatus({ label }: { label: string }) {
  return (
    <span
      role="status"
      className="flex items-center justify-center gap-2 text-sm text-muted-foreground"
    >
      <Refresh aria-hidden size={16} className="motion-safe:animate-spin" />
      {label}
    </span>
  );
}

export function AccountActions() {
  const { email, pending, error, signIn, signOut } = useAccount();
  const [script, setScript] = useState<"loading" | "ready" | "failed">(
    "loading",
  );
  return (
    <>
      {!email && (
        <Script
          src="https://accounts.google.com/gsi/client"
          onReady={() => setScript("ready")}
          onError={() => setScript("failed")}
        />
      )}
      {pending ? (
        <LoadingStatus label={pending} />
      ) : email ? (
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex-1 truncate" title={email}>
            {email}
          </span>
          <Button variant="secondary" size="sm" onClick={signOut}>
            Sign out
          </Button>
        </div>
      ) : (
        <>
          {script === "loading" ? (
            <LoadingStatus label="Loading Google sign-in…" />
          ) : script === "failed" ? (
            <p role="alert">
              Google sign-in is unavailable. Check your connection and reload.
            </p>
          ) : (
            <Button onClick={signIn}>
              <Google size={18} />
              Sign in with Google
            </Button>
          )}
          <DialogClose render={<Button variant="outline" />}>
            Continue as guest
          </DialogClose>
        </>
      )}
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </>
  );
}

export function AccountButton({ workspace = false }: { workspace?: boolean }) {
  const { email, pending } = useAccount();
  if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) return null;
  const label = email ? "Account" : "Sign in";
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            variant={email ? "secondary" : "ghost"}
            size="sm"
            className="max-[960px]:size-9 max-[960px]:p-0"
            aria-label={pending || label}
            disabled={!!pending}
          />
        }
      >
        {pending ? (
          <Refresh className="motion-safe:animate-spin" size={17} />
        ) : (
          <ProfileCircle variant={email ? "Bulk" : "Linear"} size={21} />
        )}
        <span className="max-[960px]:sr-only">{label}</span>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle className="pr-8">
          {email ? "Your account" : "Sign in to DocLens"}
        </DialogTitle>
        <DialogDescription>
          {email
            ? "Your cloud library is available on this device. Signing out leaves open PDFs and chats in this tab."
            : "Save encrypted PDF copies and reopen them on other devices. Reading and searching PDFs are available to guests."}
        </DialogDescription>
        <AccountActions />
        {email && !workspace && (
          <DialogClose
            render={
              <Link
                href="/workspace"
                className={buttonVariants({
                  variant: "action",
                  className:
                    "inline-flex items-center justify-center rounded-full font-semibold",
                })}
              />
            }
          >
            Open workspace
          </DialogClose>
        )}
      </DialogContent>
    </Dialog>
  );
}
