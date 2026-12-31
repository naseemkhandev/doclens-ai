"use client";

import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight } from "iconsax-reactjs";
import { AccountHeader } from "@/components/account-header";
import { LoadingStatus, useAccount } from "@/components/account";
import { Button, buttonVariants } from "@/components/ui/button";
import { useDocuments } from "@/lib/documents";

export default function SignIn() {
  const googleEnabled = !!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const router = useRouter();
  const { email, pending, error, signIn } = useAccount();
  const active = useDocuments((s) => s.active);
  const [script, setScript] = useState<"loading" | "ready" | "failed">(
    "loading",
  );
  useEffect(() => {
    if (email && !pending) router.replace("/dashboard");
  }, [email, pending, router]);

  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-background text-foreground">
      <title>Sign in · DocLens AI</title>
      <AccountHeader />
      <main className="relative isolate mx-3 mb-3 grid flex-1 place-items-center overflow-hidden rounded-[28px] bg-accent px-3 py-8 before:absolute before:inset-0 before:-z-10 before:bg-[url(/meadow.webp)] before:bg-cover before:bg-bottom dark:before:brightness-45 sm:mx-6 sm:mb-6 sm:rounded-[34px] sm:px-6 sm:py-12">
        <section
          aria-labelledby="sign-in-title"
          className="grid w-full max-w-[448px] justify-items-center rounded-[28px] border border-white/60 bg-card/95 px-5 py-8 text-center text-card-foreground shadow-[0_18px_60px_#23153926] backdrop-blur-xl sm:p-10 dark:border-border motion-safe:animate-[arrive_0.35s_var(--settle)]"
        >
          <Image
            src="/icon.svg"
            width={56}
            height={56}
            alt=""
            className="mb-5 drop-shadow-[0_12px_15px_#52329038]"
          />
          <h1
            id="sign-in-title"
            className="text-[clamp(30px,5vw,38px)] leading-tight font-semibold tracking-[-0.055em]"
          >
            Welcome back
          </h1>
          <p className="mt-2 mb-7 text-base text-muted-foreground">
            Sign in to your DocLens library.
          </p>
          {googleEnabled && !email && (
            <Script
              src="https://accounts.google.com/gsi/client"
              onReady={() => setScript("ready")}
              onError={() => setScript("failed")}
            />
          )}
          {pending || email ? (
            <div className="grid min-h-14 place-items-center">
              <LoadingStatus label={pending || "Opening dashboard…"} />
            </div>
          ) : !googleEnabled ? (
            <p role="status">Google sign-in is unavailable on this site.</p>
          ) : script === "failed" ? (
            <p role="alert" className="text-sm text-destructive">
              Google sign-in couldn’t load. Try reloading the page.
            </p>
          ) : (
            <Button
              className="h-12 w-full"
              size="lg"
              variant="outline"
              disabled={script !== "ready"}
              onClick={signIn}
            >
              {script === "loading" ? (
                <LoadingStatus label="Loading Google sign-in…" />
              ) : (
                <>
                  <Image
                    src="/google-g.png"
                    width={20}
                    height={20}
                    alt=""
                    unoptimized
                  />
                  Sign in with Google
                </>
              )}
            </Button>
          )}
          {error && (
            <p role="alert" className="mt-4 text-sm text-destructive">
              {error}
            </p>
          )}
          {!email && (
            <>
              <div className="my-4 flex w-full items-center gap-4 text-sm text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
                or
              </div>
              <Link
                href={active ? "/dashboard#upload" : "/dashboard"}
                className={buttonVariants({
                  variant: "action",
                  size: "lg",
                  className:
                    "inline-flex h-12 w-full items-center justify-center rounded-full font-semibold",
                })}
              >
                Continue as guest <ArrowRight size={18} aria-hidden />
              </Link>
              <p className="mt-6 max-w-[365px] text-[13px] leading-relaxed text-muted-foreground">
                Guest PDFs stay local. After sign-in, new PDFs are encrypted and
                saved automatically. Keep your originals. All cloud copies are
                deleted when storage fills up.
              </p>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
