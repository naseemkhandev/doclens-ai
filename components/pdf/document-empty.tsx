import { Book1, DocumentText, ExportCurve } from "iconsax-reactjs";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export function DocumentEmpty({
  open,
  openSample,
}: {
  open: () => void;
  openSample?: () => void;
}) {
  return (
    <div
      className={
        openSample
          ? "flex min-w-0 flex-1 overflow-auto bg-muted/50 p-4 sm:p-8"
          : "absolute inset-0 flex flex-col overflow-auto bg-card"
      }
    >
      <Empty
        className={
          openSample
            ? "m-auto max-w-[480px] animate-[arrive_0.3s_var(--settle)]"
            : "rounded-none border-0 shadow-none motion-safe:animate-[fade-in_0.2s]"
        }
      >
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <DocumentText
              className="size-9"
              variant="Bulk"
              aria-hidden="true"
            />
          </EmptyMedia>
          <EmptyTitle role="heading" aria-level={1}>
            {openSample ? "Reopen your PDF" : "Unable to open this PDF"}
          </EmptyTitle>
          <EmptyDescription>
            {openSample
              ? "Reloading the page closed your local file. Choose it again to continue, or explore the sample document."
              : "Check that the file is a valid PDF and try again."}
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent className="mt-1 justify-center sm:flex-row">
          <Button variant="action" className="max-sm:w-full" onClick={open}>
            <ExportCurve size={19} aria-hidden="true" />
            {openSample ? "Choose PDF" : "Choose another file"}
          </Button>
          {openSample && (
            <Button
              variant="outline"
              className="max-sm:w-full"
              onClick={openSample}
            >
              <Book1 size={19} variant="Bulk" aria-hidden="true" />
              Open sample
            </Button>
          )}
        </EmptyContent>
      </Empty>
    </div>
  );
}
