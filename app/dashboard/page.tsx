"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Add, ArrowRight } from "iconsax-reactjs";
import { AccountHeader } from "@/components/account-header";
import { LoadingStatus, useAccount } from "@/components/account";
import { Button, buttonVariants } from "@/components/ui/button";
import { SavedFiles } from "@/components/workspace/library";
import { useDocuments } from "@/lib/documents";
import { usePdfPicker } from "@/hooks/use-pdf-picker";

export default function Dashboard() {
  const router = useRouter();
  const { email, pending } = useAccount();
  const { active, entries, select } = useDocuments();
  const file = entries[active].file;
  function choose(pdf: File) {
    select(pdf);
    router.push("/workspace#upload");
  }
  const picker = usePdfPicker(choose);
  useEffect(() => {
    if (!email && !pending) router.replace("/sign-in");
  }, [email, pending, router]);
  if (!email)
    return (
      <main className="grid flex-1 place-items-center">
        <LoadingStatus label={pending || "Opening sign-in…"} />
      </main>
    );
  return (
    <>
      <title>Dashboard · DocLens AI</title>
      <AccountHeader />
      <main className="mx-auto grid w-[92%] max-w-3xl gap-6 pb-14 sm:pt-6">
        <section className="relative isolate grid gap-6 overflow-hidden rounded-[26px] bg-[#e7efff] p-6 before:absolute before:inset-0 before:-z-1 before:bg-[url(/meadow.webp)] before:bg-cover before:bg-center dark:before:brightness-30 sm:p-9">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Dashboard
          </h1>
          <input {...picker.getInputProps()} aria-label="Select PDF" />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button variant="action" onClick={picker.open}>
              <Add size={20} />
              Open a PDF
            </Button>
            <Link
              href={active ? "/workspace#upload" : "/workspace"}
              className={buttonVariants({
                variant: "outline",
                className:
                  "inline-flex items-center justify-center rounded-full font-semibold",
              })}
            >
              {active ? "Resume reading" : "Open workspace"}
              <ArrowRight aria-hidden size={17} />
            </Link>
          </div>
        </section>
        {picker.error && (
          <p role="alert" className="text-destructive">
            {picker.error}
          </p>
        )}
        <section className="grid min-w-0 gap-5 rounded-[26px] border border-border bg-card p-5 text-card-foreground sm:p-8">
          <SavedFiles
            key={email}
            file={typeof file === "string" ? undefined : file}
            choose={choose}
          />
          <p className="text-xs leading-relaxed text-muted-foreground">
            Only PDFs you choose to save are uploaded. Your browser encrypts
            each copy before upload. Neon stores the key and file details.
            Signing out leaves open PDFs and chats in this tab.
          </p>
        </section>
      </main>
    </>
  );
}
