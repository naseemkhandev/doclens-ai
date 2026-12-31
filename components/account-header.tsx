import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { Wordmark } from "@/components/wordmark";

export function AccountHeader() {
  return (
    <header className="mx-auto flex h-18 w-[90%] max-w-7xl items-center justify-between sm:h-21">
      <Link
        href="/"
        className="flex items-center gap-2 text-[22px]"
        aria-label="DocLens AI home"
      >
        <Wordmark size={35} />
      </Link>
      <ThemeToggle />
    </header>
  );
}
