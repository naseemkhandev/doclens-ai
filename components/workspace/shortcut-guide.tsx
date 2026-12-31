import {
  ArrowLeft,
  ArrowRight,
  Add,
  Minus,
  Book1,
  Keyboard,
  Messages2,
  SidebarLeft,
} from "iconsax-reactjs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { usePreferences } from "@/lib/preferences";

const symbols: Record<string, typeof ArrowLeft> = {
  Left: ArrowLeft,
  Right: ArrowRight,
  "-": Minus,
  "+": Add,
};

export function ShortcutGuide({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const enter = usePreferences((s) => s.enterToSend);
  const groups = [
    {
      title: "Workspace",
      icon: SidebarLeft,
      rows: [
        ["Toggle sidebar", ["B"]],
        ["Open this guide", ["?"]],
        ["Close dialog", ["Esc"]],
      ],
    },
    {
      title: "PDF reader",
      icon: Book1,
      rows: [
        ["Previous / next page", ["Left", "Right"]],
        ["Zoom out / in", ["-", "+"]],
        ["Fit width", ["0"]],
      ],
    },
    {
      title: "Document chat",
      icon: Messages2,
      rows: [
        ["Focus question", ["/"]],
        ["Send question", enter ? ["Enter"] : ["Ctrl or ⌘", "Enter"]],
        ["New line", enter ? ["Shift", "Enter"] : ["Enter"]],
        ["Return to reader", ["Esc"]],
      ],
    },
  ] as const;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader className="flex-row items-center gap-3 pr-7">
          <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent text-primary">
            <Keyboard variant="Bulk" size={26} aria-hidden="true" />
          </div>
          <div>
            <DialogTitle>Keyboard shortcuts</DialogTitle>
            <DialogDescription className="mt-1 text-[13px]">
              Navigate your PDF and chat.
            </DialogDescription>
          </div>
        </DialogHeader>
        <div className="divide-y divide-border">
          {groups.map(({ title, icon: Icon, rows }) => (
            <section key={title} className="py-3 first:pt-0 last:pb-0">
              <h3 className="mb-1 flex items-center gap-2 text-[13px] font-semibold text-primary">
                <Icon variant="Bulk" size={17} aria-hidden="true" />
                {title}
              </h3>
              <dl>
                {rows.map(([label, keys]) => (
                  <div
                    key={label}
                    className="flex min-h-9 items-center justify-between gap-2"
                  >
                    <dt>{label}</dt>
                    <dd>
                      <KbdGroup>
                        {keys.map((key) => {
                          const SymbolIcon = symbols[key];
                          return (
                            <Kbd key={key}>
                              {SymbolIcon ? (
                                <>
                                  <SymbolIcon aria-hidden="true" size={14} />
                                  <span className="sr-only">{key}</span>
                                </>
                              ) : (
                                key
                              )}
                            </Kbd>
                          );
                        })}
                      </KbdGroup>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
