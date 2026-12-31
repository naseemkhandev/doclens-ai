"use client";

import { Cloud, Logout, ShieldTick } from "iconsax-reactjs";
import { useRouter } from "next/navigation";
import { AccountButton, LoadingStatus, useAccount } from "@/components/account";
import {
  PageBanner,
  WorkspacePageHeader,
} from "@/components/settings/page-header";
import { Button } from "@/components/ui/button";
import { SavedFiles } from "@/components/workspace/library";
import { useDocuments } from "@/lib/documents";
import { PDF_LIMIT_LABEL } from "@/lib/pdf-limit";
import "@/components/settings/layout.css";
import "@/components/settings/responsive.css";

export default function Profile() {
  const { email, pending, error, signOut } = useAccount();
  const router = useRouter();
  const card =
    "min-w-0 rounded-[28px] border border-border bg-card p-5 text-card-foreground sm:p-7";
  return (
    <div className="preferences min-h-dvh bg-[#fafaf8] text-[15px] tracking-[-0.015em] text-foreground dark:bg-background">
      <title>Profile · DocLens AI</title>
      <WorkspacePageHeader profile />
      <main className="mx-auto mt-5 mb-16 w-[min(1080px,91%)] min-[851px]:mt-[38px]">
        <PageBanner title="Profile" subtitle="Your account and saved PDFs." />
        {pending && !email ? (
          <LoadingStatus label={pending} />
        ) : !email ? (
          <section
            className={card + " grid justify-items-center gap-4 text-center"}
          >
            <Cloud
              variant="Bulk"
              size={36}
              className="text-primary"
              aria-hidden
            />
            <h2 className="text-xl font-semibold">You’re signed out</h2>
            {error && <p role="alert">{error}</p>}
            <p className="text-muted-foreground">
              {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
                ? "Sign in to see your saved PDFs, or return to the workspace as a guest."
                : "Sign-in is unavailable. You can still read and search PDFs in the workspace."}
            </p>
            <AccountButton />
          </section>
        ) : (
          <div className="grid items-start gap-5 min-[851px]:grid-cols-[320px_minmax(0,1fr)] min-[851px]:gap-8">
            <section aria-label="Google account" className={card}>
              <div className="flex items-center gap-4 min-[851px]:flex-col min-[851px]:text-center">
                <span
                  aria-hidden
                  className="grid size-14 shrink-0 place-items-center rounded-full bg-accent text-2xl font-semibold text-accent-foreground min-[851px]:size-20 min-[851px]:text-3xl"
                >
                  {email.slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold tracking-tight [overflow-wrap:anywhere]">
                    {email}
                  </h2>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground min-[851px]:justify-center">
                    <ShieldTick
                      size={18}
                      variant="Bulk"
                      className="text-primary"
                      aria-hidden
                    />{" "}
                    Signed in with Google
                  </p>
                </div>
              </div>
              <div className="mt-6 grid gap-3 border-t border-border pt-5">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Logging out keeps your open PDFs and chats in this tab.
                </p>
                <Button
                  variant="outline"
                  disabled={!!pending}
                  onClick={signOut}
                >
                  <Logout size={19} aria-hidden /> {pending || "Log out"}
                </Button>
                {error && (
                  <p role="alert" className="text-sm text-destructive">
                    {error}
                  </p>
                )}
              </div>
            </section>
            <section
              className={card + " grid gap-4"}
              aria-label="Cloud library"
            >
              <h2 className="flex items-center gap-3 text-2xl font-semibold tracking-tight">
                <Cloud
                  size={26}
                  variant="Bulk"
                  className="text-primary"
                  aria-hidden
                />{" "}
                Cloud library
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                New PDFs up to {PDF_LIMIT_LABEL} save automatically. Keep your
                originals. When storage fills up, all cloud copies are
                permanently deleted.
              </p>
              <SavedFiles
                key={email}
                profile
                choose={(pdf) => {
                  useDocuments.getState().select(pdf);
                  router.push("/dashboard#upload");
                }}
              />
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
