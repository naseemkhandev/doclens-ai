"use client";
import { useTransition } from "react";
import { useDocuments } from "@/lib/documents";
import { useRouter } from "next/navigation";
import { LandingHeader, LandingFooter } from "@/components/landing/navigation";
import { UploadHero } from "@/components/landing/upload-hero";
import { HowItWorks, Features } from "@/components/landing/overview";
import { Faq } from "@/components/landing/faq";
import { usePdfPicker } from "@/hooks/use-pdf-picker";
import "./landing.css";

export default function Landing() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  function show(source: File | "sample") {
    useDocuments.getState().select(source);
    startTransition(() =>
      router.push(source === "sample" ? "/workspace" : "/workspace#upload"),
    );
  }
  const picker = usePdfPicker(show);
  const showSample = () => show("sample");
  return (
    <>
      {pending && (
        <div
          className="progress-line"
          role="status"
          aria-label="Opening document"
        />
      )}
      <LandingHeader open={picker.open} />
      <main>
        <UploadHero picker={picker} showSample={showSample} />
        <HowItWorks />
        <Features showSample={showSample} />
        <Faq />
      </main>
      <LandingFooter />
    </>
  );
}
