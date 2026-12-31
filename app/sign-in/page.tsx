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

  const googleButton =
    "inline-flex items-center justify-center h-14 w-full rounded-2xl gap-3 border border-input bg-white text-[15px] font-medium text-[#151831] shadow-sm hover:bg-white hover:border-primary hover:shadow-md disabled:opacity-60 dark:bg-card dark:text-foreground dark:hover:bg-accent";
  return (
    <div className="relative isolate flex min-h-dvh flex-1 flex-col overflow-hidden bg-[#f4f6ff] text-[#101638] dark:bg-background dark:text-foreground">
      <title>Sign in · DocLens AI</title>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,white_23%,transparent_71%),radial-gradient(ellipse_at_100%_0%,#bbf5ff,transparent_41%),radial-gradient(ellipse_at_0%_100%,#d4d8fa,transparent_45%)] dark:bg-[radial-gradient(ellipse_at_center,#201e30_22%,transparent_72%),radial-gradient(ellipse_at_100%_0%,#153744,transparent_47%),radial-gradient(ellipse_at_0%_100%,#302351,transparent_48%)]"
      />
      <AccountHeader />
      <main className="relative grid flex-1 place-items-center px-5 pt-8 pb-18 sm:pb-24">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 grid place-items-center"
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="absolute aspect-square rounded-full border border-[#7381ae]/15 dark:border-white/[0.065]"
              style={{ width: `calc(min(142vw, 660px) + ${i * 168}px)` }}
            />
          ))}
        </div>
        <section
          aria-labelledby="sign-in-title"
          className="grid w-full max-w-[400px] justify-items-center text-center motion-safe:animate-[arrive_0.35s_var(--settle)]"
        >
          <Image
            src="/icon.svg"
            width={64}
            height={64}
            alt=""
            className="mb-6 drop-shadow-[0_12px_15px_#52329038]"
          />
          <h1
            id="sign-in-title"
            className="text-[clamp(36px,5vw,46px)] leading-tight font-semibold tracking-[-0.055em]"
          >
            Welcome back
          </h1>
          <p className="mt-2 mb-8 text-base text-muted-foreground sm:text-lg">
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
              className={googleButton}
              size="auto"
              variant="plain"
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
              <div className="my-6 flex w-full items-center gap-4 text-sm text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
                or
              </div>
              <Link
                href={active ? "/dashboard#upload" : "/dashboard"}
                className={buttonVariants({
                  variant: "plain",
                  size: "auto",
                  className:
                    "inline-flex h-13 w-full gap-2 items-center justify-center rounded-2xl bg-[#27e2ef] text-[15px] font-semibold text-[#071d33] shadow-[0_10px_24px_-10px_#08baca99] hover:bg-[#5beaf3] dark:bg-[#61e5ee] dark:hover:bg-[#94f2f6]",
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
