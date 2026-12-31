import { Add } from "iconsax-reactjs";

const faqs = [
  [
    "What kinds of files can I use?",
    "Choose one PDF up to 20 MB. For best results, use a document with selectable text. Image-only scans need text recognition first.",
  ],
  [
    "Where does my document go?",
    "The preview runs in your browser. Files and conversations stay in this tab until you reload or close it. AI chat shares your question, selected excerpts and recent AI turns with your connected provider.",
  ],
  [
    "Do I need an AI account?",
    "You can preview a PDF and try the sample without signing in. Connect through TensorPass AI Wallet for AI answers and summaries.",
  ],
  [
    "Can I check an answer against the PDF?",
    "Select the page number below any excerpt to open its source in the reader.",
  ],
];

export function Faq() {
  return (
    <section id="faq" className="block-section">
      <h2>Frequently asked questions</h2>
      {faqs.map(([q, a]) => (
        <details key={q}>
          <summary>
            {q}
            <Add />
          </summary>
          <p>{a}</p>
        </details>
      ))}
    </section>
  );
}
