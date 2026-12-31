"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  type ReactNode,
} from "react";

import { cacheInitial, readInitial, profileKey } from "@/lib/profile-cache";
import Link from "next/link";
import { ArrowRight, Refresh, ProfileCircle } from "iconsax-reactjs";
import { buttonVariants } from "@/components/ui/button";
import { authorize, libraryRequest, SessionExpired } from "@/lib/library";

type Profile = {
  expiresAt?: number;
  email: string;
  googleName?: string;
  picture?: string | null;
  displayName?: string;
  showPhoto?: boolean;
};

type Account = {
  initial: string;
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
  const [initial, setInitial] = useState("");
  const revision = useRef(0);
  function applyProfile(next: Profile | null) {
    setProfile(next);
    cacheInitial(
      next?.displayName || next?.googleName || next?.email || "",
      next?.expiresAt,
    );
  }
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) return;
    let active = true;
    function check() {
      const version = ++revision.current;
      setProfile(null);
      setInitial(readInitial());
      setPending("Checking account…");
      initialSession.current = libraryRequest({ action: "session" })
        .then((data) => {
          if (!active || version !== revision.current) return null;
          applyProfile(data.email ? data : null);
          setError("");
          return data.email;
        })
        .catch(() => {
          if (active && version === revision.current)
            setError(
              "Couldn’t check your account. You can still work locally.",
            );
          return null;
        })
        .finally(() => {
          if (active && version === revision.current) {
            setInitial("");
            setPending("");
          }
        });
    }
    function sync(event: StorageEvent) {
      if (event.key === profileKey || event.key === null) check();
    }
    function restore(event: PageTransitionEvent) {
      if (event.persisted) check();
    }
    check();
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", restore);
    return () => {
      active = false;
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", restore);
    };
  }, []);
  useEffect(() => {
    if (!profile?.expiresAt) return;
    const timer = window.setTimeout(
      () => {
        revision.current++;
        applyProfile(null);
        setError("Your session ended. Sign in again to access saved PDFs.");
      },
      Math.max(0, profile.expiresAt - Date.now()),
    );
    return () => window.clearTimeout(timer);
  }, [profile?.expiresAt]);
  async function change(signIn: boolean) {
    if (pending) return;
    revision.current++;
    setPending(signIn ? "Waiting for Google…" : "Signing out…");
    setError("");
    try {
      if (signIn) {
        const code = await authorize();
        setPending("Signing in…");
        const account = await libraryRequest({ action: "connect", code });
        applyProfile({ ...account, expiresAt: Date.now() + 7 * 86400000 });
      } else {
        await libraryRequest({ action: "logout" });
        applyProfile(null);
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
        initial,
        email,
        profile,
        saveProfile: async (displayName, showPhoto) => {
          const version = revision.current;
          try {
            const result = await libraryRequest({
              action: "profile",
              email,
              displayName,
              showPhoto,
            });
            if (version === revision.current && result.email === email)
              applyProfile({ ...result, expiresAt: profile?.expiresAt });
          } catch (error) {
            if (error instanceof SessionExpired) {
              applyProfile(null);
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
          applyProfile(null);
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
