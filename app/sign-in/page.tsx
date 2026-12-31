"use client";

import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Google, ProfileCircle } from "iconsax-reactjs";
import { AccountHeader } from "@/components/account-header";
import { LoadingStatus, useAccount } from "@/components/account";
import { Button, buttonVariants } from "@/components/ui/button";
import { useDocuments } from "@/lib/documents";

export default function SignIn() {
  const router = useRouter();
  const { email, pending, error, signIn } = useAccount();
  const active = useDocuments((s) => s.active);
  const [script, setScript] = useState<"loading" | "ready" | "failed">(
    "loading",
  );
  const configured = !!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  useEffect(() => {
    if (email && !pending) router.replace("/dashboard");
  }, [email, pending, router]);

  return (
    <>
      <title>Sign in · DocLens AI</title>
      <AccountHeader />
      <main className="relative isolate mx-3 mb-3 grid flex-1 place-items-center overflow-hidden rounded-[30px] bg-[#e7efff] px-4 py-12 before:absolute before:inset-0 before:-z-1 before:bg-[url(/meadow.webp)] before:bg-cover before:bg-bottom dark:before:brightness-30 sm:mx-6 sm:mb-6">
        <section className="grid w-full max-w-[430px] gap-6 rounded-[28px] border border-border bg-card p-6 text-center text-card-foreground shadow-xl shadow-black/10 sm:p-10">
          <ProfileCircle
            size={48}
            variant="Bulk"
            className="mx-auto text-primary"
            aria-hidden
          />
          <div className="space-y-3">
            <h1 className="text-3xl font-semibold tracking-tight">
              Sign in to DocLens
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              After sign-in, new PDFs are encrypted and saved automatically to
              your cloud library. Files already open stay local. Keep your
              originals because all cloud copies are deleted when storage fills
              up.
            </p>
          </div>
          {configured && !email && (
            <Script
              src="https://accounts.google.com/gsi/client"
              onReady={() => setScript("ready")}
              onError={() => setScript("failed")}
            />
          )}
          {pending || email ? (
            <LoadingStatus label={pending || "Opening dashboard…"} />
          ) : !configured ? (
            <p role="status">Google sign-in is unavailable on this site.</p>
          ) : script === "loading" ? (
            <LoadingStatus label="Loading Google sign-in…" />
          ) : script === "failed" ? (
            <p role="alert">
              Google sign-in couldn’t load. Check your connection and reload the
              page.
            </p>
          ) : (
            <Button variant="header" size="lg" onClick={signIn}>
              <Google size={19} aria-hidden />
              Sign in with Google
            </Button>
          )}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          {!email && (
            <div className="grid gap-2 border-t border-border pt-5">
              <Link
                href={active ? "/dashboard#upload" : "/dashboard"}
                className={buttonVariants({
                  variant: "secondary",
                  className:
                    "inline-flex items-center justify-center rounded-full font-semibold",
                })}
              >
                Continue as guest <ArrowRight size={17} aria-hidden />
              </Link>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Read and search locally without an account.
              </p>
            </div>
          )}
        </section>
      </main>
    </>
  );
}
