"use client";

import { useEffect } from "react";
import { ProfileEditor } from "@/components/settings/profile-editor";
import { Cloud, Logout } from "iconsax-reactjs";
import { useRouter } from "next/navigation";
import { LoadingStatus, useAccount } from "@/components/account";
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
  useEffect(() => {
    if (!pending && !email) router.replace("/sign-in");
  }, [email, pending, router]);
  const card = "page-panel p-5 sm:p-7";
  return (
    <div className="preferences page-shell">
      <title>Profile · DocLens AI</title>
      <WorkspacePageHeader profile />
      <main className="page-content">
        <PageBanner title="Profile" subtitle="Your account and saved PDFs." />
        {!email ? (
          <LoadingStatus label={pending || "Opening sign-in…"} />
        ) : (
          <div className="grid items-start gap-5 min-[851px]:grid-cols-[320px_minmax(0,1fr)] min-[851px]:gap-8">
            <section aria-label="Google account" className={card}>
              <ProfileEditor key={email} />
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
