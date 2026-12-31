import Image from "next/image";

export function Wordmark({ size }: { size: number }) {
  return (
    <>
      <Image src="/icon.svg" alt="" width={size} height={size} />
      <strong className="wordmark">DocLens <span>AI</span></strong>
    </>
  );
}
