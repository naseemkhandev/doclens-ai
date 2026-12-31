import { useState } from "react";
import {
  DocumentDownload,
  DocumentText,
  Code,
  TickCircle,
} from "iconsax-reactjs";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverDescription,
} from "@/components/ui/popover";
import type { Entry } from "@/lib/documents";
import { downloadChat, type ExportFormat } from "@/lib/export-chat";

export function ExportMenu({ entry, busy }: { entry: Entry; busy: boolean }) {
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState<ExportFormat>("txt");
  const [sources, setSources] = useState(false);
  const [failed, setFailed] = useState(false);
  const count = entry.history.length;
  return (
    <Popover
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        setFailed(false);
      }}
    >
      <PopoverTrigger
        disabled={busy}
        aria-label="Export conversation"
        title="Export conversation"
        render={<Button variant="ghost" size="icon-sm" />}
      >
        <DocumentDownload size={19} aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={10}>
        <PopoverHeader>
          <PopoverTitle>Export conversation</PopoverTitle>
          <PopoverDescription className="truncate">
            {entry.name}
          </PopoverDescription>
        </PopoverHeader>
        <div
          role="group"
          aria-label="File format"
          className="my-1 grid grid-cols-2 gap-2"
        >
          {(
            [
              ["txt", "Plain text", DocumentText],
              ["json", "JSON", Code],
            ] as const
          ).map(([id, label, Icon]) => (
            <Button
              variant={format === id ? "secondary" : "outline"}
              size="auto"
              aria-pressed={format === id}
              key={id}
              onClick={() => setFormat(id)}
              className="relative flex flex-col items-start gap-2 rounded-2xl p-3 font-medium aria-pressed:ring-1 aria-pressed:ring-primary"
            >
              <Icon variant="Bulk" size={24} aria-hidden="true" />
              {label}
              {format === id && (
                <TickCircle
                  className="absolute top-3 right-3"
                  variant="Bold"
                  size={16}
                  aria-hidden="true"
                />
              )}
            </Button>
          ))}
        </div>
        {entry.history.some((t) => t.provider) && (
          <div className="flex items-center justify-between gap-2">
            Include AI source excerpts
            <Switch
              aria-label="Include AI source excerpts"
              checked={sources}
              onCheckedChange={setSources}
            />
          </div>
        )}
        <p className="text-xs leading-relaxed text-muted-foreground">
          {count} {count === 1 ? "question" : "questions"} with responses and
          page references. The download may contain private document text.
        </p>
        {failed && (
          <p role="alert" className="text-destructive">
            Couldn’t create the file. Please try again.
          </p>
        )}
        <Button
          variant="action"
          disabled={busy}
          onClick={() => {
            try {
              downloadChat(entry, format, sources);
              setOpen(false);
            } catch {
              setFailed(true);
            }
          }}
        >
          <DocumentDownload size={19} aria-hidden="true" /> Download .{format}
        </Button>
      </PopoverContent>
    </Popover>
  );
}
