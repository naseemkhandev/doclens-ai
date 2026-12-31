import Image from "next/image";

export function Wordmark({ size }: { size: number }) {
  return (
    <>
      <Image src="/icon.svg" alt="" width={size} height={size} />
      <strong className="wordmark text-[#1b1629] font-[720] tracking-[-0.06em] leading-none whitespace-nowrap dark:text-(--ink)">
        DocLens{" "}
        <span className="font-semibold tracking-[-0.055em] bg-linear-135 from-[#805ddb] to-[#5428a9] dark:from-[#e1d4ff] dark:to-(--lavender) bg-clip-text text-transparent forced-colors:text-[CanvasText]">
          AI
        </span>
      </strong>
    </>
  );
}
