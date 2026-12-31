import { Button } from "@/components/ui/button";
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
    <section
      className="block-section w-[min(92%,1140px)] m-auto py-23.5 px-0 scroll-mt-2.5 max-[761px]:py-15 max-[761px]:px-0"
      id="how"
    >
      <h2 className="section-title text-center">How it works</h2>
      <div className="steps grid grid-cols-3 gap-6 mt-12 max-[921px]:gap-3 max-[761px]:grid-cols-1 max-[761px]:mt-7">
        {steps.map(([Icon, title, body], i) => (
          <motion.article
            className="group rounded-[28px] p-8 max-[921px]:p-5.5 bg-[#f5f5f0] dark:bg-(--surface) nth-2:bg-[#f0eafb] dark:nth-2:bg-[#302641] last:bg-[#fff3d2] dark:last:bg-[#382d20] nth-2:[&_svg]:text-[#6739c0] last:[&_svg]:text-[#965209]"
            key={title}
            {...reveal(i * 0.075)}
          >
            <div className="art flex justify-between items-center mb-13.5 dark:text-[#302642] max-[761px]:mb-5.5">
              <span className="bg-white rounded-full py-2 px-[15px] text-[14px]">
                0{i + 1}
              </span>
              <Icon
                className="bg-white/65 rounded-[19px] p-3 size-16 transition-transform group-hover:-translate-y-1 group-hover:-rotate-6"
                size={41}
                variant="TwoTone"
              />
            </div>
            <h3 className="text-[25px] tracking-[-0.04em] font-[550] mb-2.5">
              {title}
            </h3>
            <p className="leading-[1.65] text-[#55515c] dark:text-(--subtle)">
              {body}
            </p>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
export function Features({ showSample }: { showSample: () => void }) {
  const reveal = useReveal();
  return (
    <section
      id="features"
      className="w-[min(92%,1140px)] m-auto scroll-mt-2.5 flex gap-10 items-center justify-around py-17.5 px-[5%] rounded-[32px] max-[921px]:flex-col max-[761px]:py-10 max-[761px]:px-5 [background:radial-gradient(ellipse_at_85%_15%,#fff5dc,transparent_50%),#ebe3fa] dark:[background:radial-gradient(ellipse_at_85%_15%,#433345,transparent_50%),#282036] [&_svg]:shrink-0 [&_svg]:text-[#7343bf] dark:[&_svg]:text-(--lavender)"
    >
      <div className="[&_p]:flex [&_p]:items-center [&_p]:gap-2.5 [&_p]:my-4">
        <h2 className="section-title mb-8.5">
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
      <motion.div
        {...reveal()}
        className="example rounded-[26px] bg-white max-w-105 p-7.5 shadow-[0_12px_42px_#38205d0c] dark:[background:var(--surface)] max-[921px]:max-w-full max-[761px]:p-4.5"
      >
        <small className="flex items-center gap-2.5">
          <DocumentText size={17} /> Alpine meadows.pdf
        </small>
        <p className="bg-[#f5f5f0] dark:bg-(--raised) py-3.5 px-4.5 rounded-[23px] w-fit my-4 ml-auto">
          Why do wildflowers bloom together?
        </p>
        <div className="flex items-start gap-2.5">
          <MagicStar size={19} />A short growing season means many species
          flower in the same few weeks after snowmelt.
        </div>
        <Button
          variant="plain"
          size="auto"
          className="flex items-center gap-2.5 text-[#6436b4] dark:text-(--lavender) mt-4.5 ml-7 text-[14px] font-[550] [&_svg]:transition-transform hover:[&_svg]:-translate-y-0.75"
          onClick={showSample}
        >
          View sample · Page 1 <ArrowRight aria-hidden="true" size={16} />
        </Button>
      </motion.div>
    </section>
  );
}
