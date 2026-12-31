import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { Wordmark } from "@/components/wordmark";

export function AccountHeader() {
  return (
    <header className="site-header">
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
