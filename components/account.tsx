"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  type ReactNode,
} from "react";

import Link from "next/link";
import { ArrowRight, Refresh, ProfileCircle } from "iconsax-reactjs";
import { buttonVariants } from "@/components/ui/button";
import { authorize, libraryRequest, SessionExpired } from "@/lib/library";

type Profile = {
  email: string;
  googleName?: string;
  picture?: string | null;
  displayName?: string;
  showPhoto?: boolean;
};

type Account = {
  profile: Profile | null;
  saveProfile: (displayName: string, showPhoto: boolean) => Promise<void>;
  email: string | null;
  pending: string;
  error: string;
  uploadAccount: () => Promise<string | null>;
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
  const initialSession = useRef<Promise<string | null>>(Promise.resolve(null));
  const [profile, setProfile] = useState<Profile | null>(null);
  const email = profile?.email ?? null;
  const [pending, setPending] = useState(
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ? "Checking account…" : "",
  );
  const [error, setError] = useState("");
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) return;
    let active = true;
    initialSession.current = libraryRequest({ action: "session" })
      .then((data) => {
        if (active) setProfile(data.email ? data : null);
        return active ? data.email : null;
      })
      .catch(() => {
        if (active)
          setError("Couldn’t check your account. You can still work locally.");
        return null;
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
        setProfile(account);
      } else {
        await libraryRequest({ action: "logout" });
        setProfile(null);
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
        profile,
        saveProfile: async (displayName, showPhoto) => {
          try {
            const result = await libraryRequest({
              action: "profile",
              email,
              displayName,
              showPhoto,
            });
            setProfile((current) =>
              current?.email === result.email ? result : current,
            );
          } catch (error) {
            if (error instanceof SessionExpired) {
              setProfile(null);
              setError(
                "Your session ended. Sign in again to edit your profile.",
              );
            }
            throw error;
          }
        },
        pending,
        error,
        uploadAccount: () =>
          pending === "Checking account…"
            ? initialSession.current
            : Promise.resolve(pending ? null : email),
        signIn: () => change(true),
        signOut: () => change(false),
        expire: () => {
          setProfile(null);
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

export function AccountButton({ compact = false }: { compact?: boolean }) {
  const { email, pending } = useAccount();
  if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) return null;
  const label = email ? (compact ? "Profile" : "Dashboard") : "Sign in";
  const className = buttonVariants({
    variant: "header",
    size: "auto",
    className:
      "group inline-flex shrink-0 items-center justify-center rounded-full gap-2 whitespace-nowrap px-[21px] py-3 text-sm font-[550] max-[761px]:px-3.5 max-[761px]:py-2.5 max-[761px]:text-[13px] " +
      (compact ? "max-[960px]:size-9 max-[960px]:p-0" : "max-[381px]:px-3"),
  });
  if (pending)
    return (
      <span role="status" className={className}>
        <Refresh aria-hidden size={18} className="motion-safe:animate-spin" />
        <span className="sr-only">{pending}</span>
      </span>
    );
  return (
    <Link
      href={email ? (compact ? "/profile" : "/dashboard") : "/sign-in"}
      className={className}
    >
      {compact && (
        <ProfileCircle size={20} className="min-[961px]:hidden" aria-hidden />
      )}
      <span className={compact ? "max-[960px]:sr-only" : undefined}>
        {label}
      </span>
      <ArrowRight
        aria-hidden
        size={18}
        className={
          "motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 " +
          (compact ? "max-[960px]:hidden" : "max-[381px]:hidden")
        }
      />
    </Link>
  );
}
