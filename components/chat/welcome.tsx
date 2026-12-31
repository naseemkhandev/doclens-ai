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
    <div className="welcome">
      <div className="magic">
        <MagicStar variant="Bulk" size={43} />
      </div>
      <h1>Ask your document</h1>
      <p>
        {ai
          ? "Ask for an explanation or a summary with page references."
          : "Find passages in your PDF and jump straight to the source."}
      </p>
      <div className="prompts">
        {prompts.map((q, i) => {
          const Icon = [Book1, QuoteUp, SearchNormal1][i];
          return (
            <button disabled={disabled} key={q} onClick={() => ask(q)}>
              <Icon size={19} />
              {q}
            </button>
          );
        })}
      </div>
    </div>
  );
}
