import { useState } from "react";
import { ArrowDown2, DocumentText, TickCircle } from "iconsax-reactjs";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverDescription,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { ChatController } from "@/hooks/use-document-chat";
import {
  defaultRange,
  rangeError,
  rangeLabel,
  searchLimit,
  type PageRange,
} from "@/lib/page-range";

export function SearchScope({
  count,
  controller,
}: {
  count: number;
  controller: ChatController;
}) {
  const [open, setOpen] = useState(false);
  const {
    range = defaultRange(count),
    currentPage,
    setRange,
    busy,
  } = controller;
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  function select(value: PageRange) {
    setStart(String(value.start));
    setEnd(String(value.end));
  }
  const draft = { start: Number(start), end: Number(end) };
  const error = rangeError(draft, count);
  const full = count <= searchLimit;
  const label =
    range.start === 1 && range.end === count ? "All pages" : rangeLabel(range);
  const presets = [
    {
      label: full ? "All pages" : `First ${searchLimit}`,
      value: defaultRange(count),
    },
    {
      label: `Current · ${currentPage}`,
      value: { start: currentPage, end: currentPage },
    },
  ];
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) select(range);
        setOpen(next);
      }}
    >
      <PopoverTrigger
        disabled={busy}
        aria-label={`Search pages: ${label}`}
        render={<Button variant="plain" size="auto" />}
      >
        <DocumentText
          size={16}
          variant="Bulk"
          className="text-primary"
          aria-hidden="true"
        />
        {label}
        <ArrowDown2 size={13} aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align="start" side="top" sideOffset={10}>
        <PopoverHeader>
          <PopoverTitle>Search pages</PopoverTitle>
          <PopoverDescription>
            Choose which pages to use for questions. Summaries still sample the
            full PDF.
          </PopoverDescription>
        </PopoverHeader>
        <form
          className="mt-1 grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (error || busy) return;
            setRange(draft);
            setOpen(false);
          }}
        >
          <div className="flex gap-2">
            {presets.map(({ label, value }) => {
              const selected =
                draft.start === value.start && draft.end === value.end;
              return (
                <Button
                  key={label}
                  type="button"
                  variant={selected ? "secondary" : "outline"}
                  size="sm"
                  aria-pressed={selected}
                  className="flex-1 px-2 text-xs"
                  onClick={() => select(value)}
                >
                  {selected && (
                    <TickCircle size={15} variant="Bold" aria-hidden="true" />
                  )}
                  {label}
                </Button>
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Label className="grid gap-2">
              From page
              <Input
                type="number"
                min={1}
                max={count}
                required
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </Label>
            <Label className="grid gap-2">
              To page
              <Input
                type="number"
                min={1}
                max={count}
                required
                value={end}
                onChange={(e) => setEnd(e.target.value)}
              />
            </Label>
          </div>
          <div
            aria-live="polite"
            className={
              error
                ? "text-xs text-destructive"
                : "text-xs text-muted-foreground"
            }
          >
            {error ??
              `${draft.end - draft.start + 1} of ${count} pages selected`}
          </div>
          <Button variant="action" type="submit" disabled={!!error || busy}>
            Apply selection
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}
