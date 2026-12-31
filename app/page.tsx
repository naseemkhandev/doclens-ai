"use client";
import { useTransition } from "react";
import { useDocuments } from "@/lib/documents";
import { useRouter } from "next/navigation";
import { LandingHeader, LandingFooter } from "@/components/landing/navigation";
import { UploadHero } from "@/components/landing/upload-hero";
import { HowItWorks, Features } from "@/components/landing/overview";
import {
  SampleExplorer,
  ReadingPreferences,
  SessionDocuments,
} from "@/components/landing/reader";
import { Faq } from "@/components/landing/faq";
import { usePdfPicker } from "@/hooks/use-pdf-picker";

export default function Landing() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  function show(source: File | "sample" | number) {
    useDocuments.getState().select(source);
    startTransition(() =>
      router.push(
        source === "sample" || source === 0
          ? "/dashboard"
          : "/dashboard#upload",
      ),
    );
  }
  const picker = usePdfPicker(show);
  function openPage(page: number) {
    const { entries, update } = useDocuments.getState();
    update(entries[0], { page });
    show("sample");
  }
  const showSample = () => openPage(1);
  return (
    <>
      {pending && (
        <div
          className="progress-line"
          role="status"
          aria-label="Opening document"
        />
      )}
      <LandingHeader />
      <main>
        <UploadHero picker={picker} showSample={showSample} />
        <HowItWorks />
        <Features showSample={showSample} />
        <div className="mx-auto grid w-[min(92%,1140px)] gap-14 pt-15 md:gap-22 md:pt-24">
          <SampleExplorer openPage={openPage} />
          <ReadingPreferences />
          <SessionDocuments resume={show} />
        </div>
        <Faq />
      </main>
      <LandingFooter />
    </>
  );
}
