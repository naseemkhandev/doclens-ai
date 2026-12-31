import { PDF_LIMIT_LABEL } from "@/lib/pdf-limit";
import { Add } from "iconsax-reactjs";

const faqs = [
  [
    "What kinds of files can I use?",
    `Choose one PDF up to ${PDF_LIMIT_LABEL}. For best results, use a document with selectable text. Image-only scans need text recognition first.`,
  ],
  [
    "Where does my document go?",
    "The preview runs in your browser. Chats and open files stay in this tab. Guest files stay local. When signed in, new PDFs are encrypted and saved automatically to your cloud library. When storage fills up, all cloud copies are permanently deleted. Keep your originals. AI chat shares your question, selected excerpts and recent AI turns with your connected provider.",
  ],
  [
    "Do I need an AI account?",
    "Guests can open and search PDFs. Google sign-in is required for saving cloud copies. Connect through TensorPass AI Wallet for AI answers and summaries.",
  ],
  [
    "Can I check an answer against the PDF?",
    "Select the page number below any excerpt to open its source in the reader.",
  ],
];

export function Faq() {
  return (
    <section
      id="faq"
      className="block-section w-[min(92%,800px)] m-auto py-23.5 px-0 scroll-mt-2.5 max-[761px]:py-15 max-[761px]:px-0"
    >
      <h2 className="section-title mb-10.5 text-center">
        Frequently asked questions
      </h2>
      {faqs.map(([q, a]) => (
        <details
          className="group border-b border-[#dfdfe2] dark:border-(--stroke) [interpolate-size:allow-keywords] [&::details-content]:h-0 [&::details-content]:opacity-0 [&::details-content]:overflow-clip [&::details-content]:[transition:height_0.28s_var(--settle),opacity_0.24s,content-visibility_0.28s_allow-discrete] open:[&::details-content]:h-auto open:[&::details-content]:opacity-100 motion-reduce:[&::details-content]:transition-none"
          key={q}
        >
          <summary className="flex items-center justify-between gap-4 py-[23px] text-[19px] max-[761px]:text-[17px] font-medium tracking-[-0.02em] [&::-webkit-details-marker]:hidden group-open:text-[#6442bf] dark:group-open:text-(--lavender)">
            {q}
            <Add className="flex-none transition-transform group-open:rotate-45" />
          </summary>
          <p className="leading-[1.65] text-[#55515c] dark:text-(--subtle) pb-6">
            {a}
          </p>
        </details>
      ))}
    </section>
  );
}
