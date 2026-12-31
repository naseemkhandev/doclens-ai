import { Button } from "@/components/ui/button";
import { Book1, MagicStar, QuoteUp, SearchNormal1 } from "iconsax-reactjs";

export function ChatWelcome({
  sample,
  ai,
  disabled,
  ask,
}: {
  sample: boolean;
  ai: boolean;
  disabled: boolean;
  ask: (q: string) => void;
}) {
  const prompts = sample
    ? [
        "Why do wildflowers bloom together?",
        "How can I protect fragile roots?",
        "What do bumblebees collect?",
      ]
    : ["Introduction", "Key findings", "Conclusion"];

  return (
    <div className="welcome animate-[arrive_0.32s_var(--settle)] my-auto mx-0 text-center p-[8px_0_24px]">
      <div className="magic m-auto w-19 h-19 grid place-items-center [background:linear-gradient(140deg,#f5f0ff,#e3d6ff)] rounded-[26px] text-[#7446de] [transform:rotate(-7deg)] shadow-[0_0_0_8px_#f5f0ff,0_14px_30px_#6442bf12] animate-[unfold_0.54s_var(--settle)] max-[761px]:h-[55px] max-[761px]:w-[55px] max-[761px]:rounded-[19px]">
        <MagicStar variant="Bulk" size={43} />
      </div>
      <h1>Ask your document</h1>
      <p>
        {ai
          ? "Ask for an explanation or a summary with page references."
          : "Find passages in your PDF and jump straight to the source."}
      </p>
      <div className="prompts grid gap-2.5 m-[32px_auto_0] max-w-95 max-[761px]:mt-4.5">
        {prompts.map((q, i) => {
          const Icon = [Book1, QuoteUp, SearchNormal1][i];
          return (
            <Button
              variant="plain"
              size="auto"
              disabled={disabled}
              key={q}
              onClick={() => ask(q)}
            >
              <Icon size={19} />
              {q}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
