import { useAccount } from "@/components/account";
import { PDF_LIMIT_LABEL } from "@/lib/pdf-limit";
import { Button } from "@/components/ui/button";
import {
  ArrowRight2,
  ArrowUp,
  Book1,
  ExportCurve,
  MagicStar,
} from "iconsax-reactjs";
import type { usePdfPicker } from "@/hooks/use-pdf-picker";
export function UploadHero({
  picker,
  showSample,
}: {
  picker: ReturnType<typeof usePdfPicker>;
  showSample: () => void;
}) {
  const { email, pending } = useAccount();
  const { open, getRootProps, getInputProps, error, isDragActive } = picker;
  return (
    <section
      className="hero before:absolute before:inset-0 before:-z-1 before:[background:inherit] before:rounded-[inherit] before:animate-[landscape_1.2s_var(--settle)_both] flex items-center relative flex-col text-center my-0 mx-5.5 rounded-[34px] [background:#e7efff_url(/meadow.webp)_center_bottom/100%_100%_no-repeat] min-h-[clamp(650px,77svh,900px)] p-[clamp(65px,9svh,124px)_20px_110px] isolate overflow-hidden dark:before:brightness-30 dark:text-(--ink) max-[921px]:[background-size:auto_100%] max-[761px]:my-0 max-[761px]:mx-[9px] max-[761px]:rounded-[24px] max-[761px]:p-[54px_15px_120px] max-[761px]:min-h-170 max-[761px]:[background-size:auto_100%] max-[761px]:[background-position:47%_bottom] max-[381px]:px-2.5"
      {...getRootProps()}
    >
      <input {...getInputProps()} aria-label="Select PDF" />
      <a
        className="powered animate-intro flex items-center rounded-full gap-[7px] justify-center bg-[#ffffffc9] dark:bg-(--surface) dark:hover:bg-(--raised) dark:border-(--stroke) text-[13px] font-medium py-[7px] px-3.5 backdrop-blur-[12px] [border:1px_solid_#fff9] hover:bg-white hover:[transform:translateY(-2px)]"
        href="https://github.com/tensorpass/aiconnect"
        target="_blank"
        rel="noreferrer"
      >
        <MagicStar
          size={17}
          variant="Bold"
          className="text-[#7556c9] dark:text-(--lavender)"
        />
        TensorPass AI Connect
      </a>
      <h1 className="animate-intro [animation-delay:50ms] text-[clamp(45px,5.25vw,91px)] tracking-[-0.064em] leading-[1.04] font-medium mt-6 mb-5 text-[#14131a] dark:text-(--ink) max-[761px]:text-[clamp(35px,9.5vw,58px)] max-[761px]:text-balance max-[761px]:mt-[25px] max-[761px]:mb-4.5 max-[761px]:leading-[1.08]">
        Your documents have answers.
        <br />
        <em className="font-[Georgia,'Times_New_Roman',serif] text-[1.16em] tracking-[-0.065em] text-[#7045c9] dark:text-(--lavender) font-normal">
          Just ask.
        </em>
      </h1>
      <p className="animate-intro [animation-delay:110ms] text-[clamp(17px,1.35vw,22px)] leading-normal tracking-[-0.018em] text-[#35343c] dark:text-[#f0ebff] max-[761px]:text-[16px] max-[761px]:max-w-97.5 max-[761px]:text-balance">
        Ask a question, find relevant passages, and jump
        <br className="wide max-[761px]:hidden" /> straight to the source in
        your PDF.
      </p>
      <div className="drop group animate-intro [animation-delay:160ms] transition-shadow duration-250 focus-within:shadow-[0_12px_36px_#38206729,0_0_0_7px_#ffffff99] flex items-center gap-[15px] w-[min(574px,100%)] text-left bg-white dark:bg-(--surface) dark:shadow-[0_0_0_5px_#ffffff26] rounded-[60px] m-[35px_0_19px] p-[14px_15px_14px_21px] shadow-[0_9px_32px_#3020511a,0_0_0_6px_#ffffff63] hover:shadow-[0_12px_36px_#38206729,0_0_0_7px_#ffffff99] max-[761px]:p-[11px] max-[761px]:gap-[9px] max-[761px]:max-w-102.5">
        <div className="upload-icon transition-transform duration-300 group-hover:-rotate-9 grid place-items-center text-[#7149c5] bg-[#f0eafe] rounded-[100%] w-13.5 h-13.5 max-[761px]:hidden">
          <ExportCurve size={29} variant="Bulk" />
        </div>
        <div className="max-[761px]:pl-[7px] max-[381px]:hidden">
          <strong className="block font-[550] text-[17px] tracking-[-0.03em] max-[761px]:text-[14px]">
            Drop your PDF here
          </strong>
          <small className="block text-[#686570] dark:text-(--subtle) text-[13px] mt-0.5 max-[761px]:text-[12px]">
            PDF up to {PDF_LIMIT_LABEL}
          </small>
        </div>
        <Button
          variant="plain"
          size="auto"
          className="group flex items-center rounded-full gap-[9px] justify-center font-[550] whitespace-nowrap bg-[#ffcf49] text-[#211e2b] py-[17px] px-6.5 ml-auto tracking-[-0.02em] max-[761px]:text-[14px] max-[761px]:gap-[5px] max-[761px]:p-3.5 max-[381px]:w-full hover:bg-[#ffc227]"
          onClick={open}
        >
          Upload PDF{" "}
          <ArrowUp
            className="transition-transform group-hover:-translate-y-0.75"
            size={19}
          />
        </Button>
      </div>
      <p className="mb-3 hidden text-sm max-[381px]:block">
        PDF up to {PDF_LIMIT_LABEL}
      </p>
      {(email || pending) && (
        <p className="mb-3 text-sm">
          Signed-in PDFs autosave. Keep your originals. All cloud copies are
          deleted when storage fills up.
        </p>
      )}
      {error && (
        <p
          className="bg-white text-[#972631] py-1.5 px-3.5 rounded-[20px] text-[15px] mb-3"
          role="alert"
        >
          {error}
        </p>
      )}
      <Button
        variant="plain"
        size="auto"
        className="sample group animate-intro [animation-delay:210ms] flex items-center rounded-full gap-[9px] justify-center bg-[#ffffffc9] dark:bg-(--surface) dark:hover:bg-(--raised) dark:border-(--stroke) text-[14px] font-medium py-[11px] px-[19px] backdrop-blur-[12px] [border:1px_solid_#fff9] max-[761px]:text-[13px] hover:bg-white hover:[transform:translateY(-2px)]"
        onClick={showSample}
      >
        <Book1 size={18} />
        Try a sample document
        <ArrowRight2
          className="transition-transform group-hover:translate-x-0.75"
          size={16}
        />
      </Button>
      {isDragActive && (
        <div className="drag text-[#211e2b] absolute inset-0 grid place-items-center bg-[#fcfaffef] [border:3px_dashed_#8361ba] rounded-[inherit] text-[30px] pointer-events-none animate-[arrive_0.55s_var(--settle)_backwards]">
          Release to open your PDF
        </div>
      )}
    </section>
  );
}
