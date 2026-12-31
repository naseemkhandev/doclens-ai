import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  DocumentText,
  ExportCurve,
  MagicStar,
  Messages2,
  QuoteUp,
  Scan,
  ShieldTick,
} from "iconsax-reactjs";

const steps = [
  [
    ExportCurve,
    "Upload your PDF",
    "Choose a report, paper or book from your device, or open the sample to explore.",
  ],
  [
    Messages2,
    "Ask a question",
    "Type a question or choose a prompt to search your PDF privately in this tab.",
  ],
  [
    QuoteUp,
    "Check the source",
    "Select a page reference to read the passage in its original context.",
  ],
] as const;
function useReveal() {
  const reduce = useReducedMotion();
  const reveal = (delay = 0) => ({
    initial: false as const,
    whileInView: reduce ? undefined : { opacity: [0, 1], y: [18, 0] },
    viewport: { once: true, amount: 0.12 },
    transition: { duration: 0.48, delay, ease: "easeOut" as const },
  });
  return reveal;
}
export function HowItWorks() {
  const reveal = useReveal();
  return (
    <section className="block-section" id="how">
      <h2>How it works</h2>
      <div className="steps">
        {steps.map(([Icon, title, body], i) => (
          <motion.article key={title} {...reveal(i * 0.075)}>
            <div className="art">
              <span>0{i + 1}</span>
              <Icon size={41} variant="TwoTone" />
            </div>
            <h3>{title}</h3>
            <p>{body}</p>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
export function Features({ showSample }: { showSample: () => void }) {
  const reveal = useReveal();
  return (
    <section id="features" className="block-section">
      <div>
        <h2>
          From question
          <br />
          to source.
        </h2>
        <p>
          <Scan />
          Search across pages
        </p>
        <p>
          <QuoteUp />
          Page references you can check
        </p>
        <p>
          <ShieldTick />
          Local PDF previews
        </p>
      </div>
      <motion.div {...reveal()} className="example">
        <small>
          <DocumentText size={17} /> Alpine meadows.pdf
        </small>
        <p>Why do wildflowers bloom together?</p>
        <div>
          <MagicStar size={19} />A short growing season means many species
          flower in the same few weeks after snowmelt.
        </div>
        <button onClick={showSample}>
          View sample · Page 1 <ArrowRight aria-hidden="true" size={16} />
        </button>
      </motion.div>
    </section>
  );
}
