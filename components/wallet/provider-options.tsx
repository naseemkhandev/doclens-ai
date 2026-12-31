import { Label } from "@/components/ui/label";
import { TickCircle } from "iconsax-reactjs";

export const providers = [
  ["chatgpt", "ChatGPT"],
  ["claude", "Claude"],
  ["gemini", "Gemini"],
  ["openrouter", "OpenRouter"],
];
export function ProviderOptions({
  provider,
  setProvider,
}: {
  provider: string;
  setProvider: (id: string) => void;
}) {
  return (
    <fieldset>
      <legend className="sr-only">Preferred provider</legend>
      {providers.map(([id, label]) => (
        <Label className="block leading-normal" key={id}>
          <input
            type="radio"
            name="provider"
            value={id}
            checked={provider === id}
            onChange={() => setProvider(id)}
          />
          {label}
          {provider === id ? <TickCircle size={20} variant="Bold" /> : <span />}
        </Label>
      ))}
    </fieldset>
  );
}
