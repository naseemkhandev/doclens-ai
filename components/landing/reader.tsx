import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUp,
  Book1,
  DocumentText,
  Keyboard,
  SearchZoomIn,
  TickCircle,
} from "iconsax-reactjs";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  ZoomPreference,
  SendPreference,
} from "@/components/settings/reading-controls";
import { useDocuments } from "@/lib/documents";
import { usePreferences } from "@/lib/preferences";

const chapters = [
  {
    title: "Alpine meadows",
    heading: "A short season",
    passage:
      "Snow can linger into June, leaving only a few warm weeks for plants to grow and set seed.",
  },
  {
    title: "Walking gently",
    heading: "Keep to the path",
    passage:
      "Even a narrow shortcut can damage fragile roots and leave soil exposed to erosion. Staying on marked trails helps protect the meadow.",
  },
  {
    title: "Life among flowers",
    heading: "A race for nectar",
    passage:
      "Bumblebees visit flowers for nectar and pollen. As they move between plants, grains of pollen travel with them and help the flowers produce seeds.",
  },
];

export function SampleExplorer({
  openPage,
}: {
  openPage: (page: number) => void;
}) {
  const [selected, setSelected] = useState(0);
  const chapter = chapters[selected];
  return (
    <section
      id="reader"
      aria-labelledby="sample-title"
      className="grid scroll-mt-8 items-center gap-7 md:grid-cols-[2fr_3fr] md:gap-12 lg:gap-20"
    >
      <div>
        <h2 id="sample-title" className="section-title">
          Explore the field guide
        </h2>
        <p className="mt-4 mb-6 leading-relaxed text-muted-foreground">
          Preview a passage from Alpine meadows, then open its page in the
          reader.
        </p>
        <div className="grid gap-2" role="group" aria-label="Sample chapters">
          {chapters.map(({ title }, index) => (
            <Button
              key={title}
              variant={selected === index ? "secondary" : "ghost"}
              className="h-14 justify-start gap-3 rounded-2xl px-4 text-base"
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
            >
              <span className="text-sm font-medium tabular-nums">
                0{index + 1}
              </span>
              {title}
              {selected === index && (
                <TickCircle
                  className="ml-auto"
                  variant="Bold"
                  size={20}
                  aria-hidden
                />
              )}
            </Button>
          ))}
        </div>
      </div>
      <article className="page-panel overflow-hidden">
        <div className="flex h-40 items-end bg-[url(/meadow.webp)] bg-cover bg-[center_80%] p-5 sm:h-52">
          <span className="flex items-center gap-2 rounded-full bg-card px-4 py-2 text-sm font-medium">
            <Book1 size={17} aria-hidden /> Chapter {selected + 1} of{" "}
            {chapters.length}
          </span>
        </div>
        <div className="p-6 sm:p-8">
          <div aria-live="polite" aria-atomic="true">
            <h3 className="font-serif text-3xl font-semibold tracking-tight">
              {chapter.heading}
            </h3>
            <blockquote className="mt-3 min-h-24 leading-relaxed text-muted-foreground">
              {chapter.passage}
            </blockquote>
          </div>
          <Button
            variant="action"
            className="mt-4"
            onClick={() => openPage(selected + 1)}
          >
            Open page {selected + 1}
            <ArrowRight size={18} aria-hidden />
          </Button>
        </div>
      </article>
    </section>
  );
}

export function ReadingPreferences() {
  const enter = usePreferences((state) => state.enterToSend);
  return (
    <section
      aria-labelledby="preferences-title"
      className="grid items-center gap-7 rounded-panel bg-accent p-5 sm:p-9 lg:grid-cols-2 lg:gap-12 lg:p-14"
    >
      <div>
        <h2 id="preferences-title" className="section-title">
          Set up your reader
        </h2>
        <p className="my-5 max-w-sm leading-relaxed text-accent-foreground">
          Choose how PDFs open and how you send questions. This browser
          remembers both settings.
        </p>
        <Link
          href="/settings"
          className={buttonVariants({ variant: "outline" })}
        >
          All settings <ArrowRight size={18} aria-hidden />
        </Link>
      </div>
      <div className="page-panel divide-y divide-border px-4 sm:px-6">
        <div className="flex items-center justify-between gap-2 py-6">
          <h3 className="flex items-center gap-3 font-semibold">
            <SearchZoomIn
              className="hidden text-primary sm:block"
              aria-hidden
            />
            Default zoom
          </h3>
          <ZoomPreference />
        </div>
        <div className="flex items-center justify-between gap-3 py-6">
          <div>
            <h3 className="flex items-center gap-3 font-semibold">
              <Keyboard className="hidden text-primary sm:block" aria-hidden />
              Enter to send
            </h3>
            <p className="mt-1 text-sm text-muted-foreground sm:ml-9">
              {enter
                ? "Shift + Enter adds a new line."
                : "Ctrl or Command + Enter sends."}
            </p>
          </div>
          <SendPreference />
        </div>
      </div>
    </section>
  );
}

export function SessionDocuments({
  resume,
}: {
  resume: (index: number) => void;
}) {
  const entries = useDocuments((state) => state.entries);
  return (
    <section
      aria-labelledby="session-title"
      className="grid items-start gap-7 md:grid-cols-[2fr_3fr] md:gap-12 lg:gap-20"
    >
      <div>
        <h2 id="session-title" className="section-title">
          Open in this tab
        </h2>
        <p className="my-5 leading-relaxed text-muted-foreground">
          Return to your page and chat. Reloading the tab clears this list and
          your conversations.
        </p>
        <a href="#top" className={buttonVariants({ variant: "outline" })}>
          Back to upload <ArrowUp size={18} aria-hidden />
        </a>
      </div>
      <div className="grid max-h-80 gap-3 overflow-y-auto p-1.5">
        {entries.map(({ name, page, history }, index) => (
          <Button
            key={index}
            variant="outline"
            className="h-auto min-w-0 justify-start gap-4 rounded-2xl p-4 text-left"
            onClick={() => resume(index)}
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
              <DocumentText variant="Bulk" aria-hidden />
            </span>
            <span className="grid min-w-0 gap-1">
              <span className="truncate text-base" title={name}>
                {name}
              </span>
              <span className="text-sm font-normal text-muted-foreground">
                Page {page}
                {history.length > 0 &&
                  " · " +
                    history.length +
                    (history.length === 1 ? " question" : " questions")}
              </span>
            </span>
            <ArrowRight
              className="ml-auto text-primary"
              size={20}
              aria-hidden
            />
          </Button>
        ))}
      </div>
    </section>
  );
}
