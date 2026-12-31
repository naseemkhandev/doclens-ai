import { AccountButton } from "@/components/account";
import { GitHubStar } from "@/components/github-star";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Wordmark } from "@/components/wordmark";
import {
  ArrowRight,
  CloseCircle,
  ExportSquare,
  HamburgerMenu,
} from "iconsax-reactjs";

const links = [
  ["how", "How it works"],
  ["features", "Features"],
  ["faq", "FAQ"],
];
function Brand() {
  return (
    <a
      className="brand [&_img]:transition-transform hover:[&_img]:-rotate-9 max-[761px]:[&_img]:w-8 flex items-center text-[24px] gap-2 max-[761px]:text-[20px] max-[451px]:[&_strong]:hidden max-[761px]:gap-[5px]"
      href="#top"
    >
      <Wordmark size={37} />
    </a>
  );
}
export function LandingHeader({ open }: { open: () => void }) {
  const [menu, setMenu] = useState(false);

  return (
    <header
      id="top"
      className="animate-intro relative z-3 flex items-center justify-between w-[min(90%,1400px)] m-auto h-21.5 max-[761px]:h-18"
    >
      <Brand />
      <nav
        className={`max-[761px]:absolute max-[761px]:-translate-x-1/2 flex items-center gap-9.5 text-[15px] font-medium max-[921px]:gap-4.5 max-[761px]:left-1/2 ${menu ? "expanded animate-[arrive_0.22s_var(--settle)] max-[761px]:grid max-[761px]:top-[95%] max-[761px]:bg-white max-[761px]:w-full max-[761px]:p-6 max-[761px]:rounded-[16px] max-[761px]:shadow-[0_10px_30px_#38235a22] dark:max-[761px]:bg-(--surface)" : "max-[761px]:hidden"}`}
        aria-label="Main"
      >
        {links.map(([id, text]) => (
          <a
            className="relative hover:text-[#7041bf] dark:hover:text-(--lavender) after:absolute after:inset-x-0 after:-bottom-1.5 after:h-0.5 after:bg-[#805ddb] after:rounded-full after:scale-x-0 after:transition-transform hover:after:scale-x-100"
            key={id}
            href={"#" + id}
            onClick={() => setMenu(false)}
          >
            {text}
          </a>
        ))}
      </nav>
      <div className="nav-actions flex items-center gap-2 max-[381px]:gap-0">
        <GitHubStar />
        <ThemeToggle />
        <AccountButton />
        <Button
          variant="plain"
          size="auto"
          className="group flex items-center rounded-full gap-[9px] justify-center font-[550] whitespace-nowrap bg-[#19181c] text-white py-3 px-[21px] text-[14px] dark:bg-[#efeafc] dark:text-[#21172e] hover:bg-[#413548] max-[761px]:text-[13px] max-[761px]:py-2.5 max-[761px]:px-3.5 max-[421px]:px-2.5"
          onClick={open}
        >
          <span className="max-[421px]:sr-only">Get started</span>
          <ArrowRight
            className="min-[422px]:max-[491px]:hidden transition-transform group-hover:-translate-y-0.75"
            aria-hidden="true"
            size={18}
          />
        </Button>
        <Button
          variant="plain"
          size="auto"
          className="hamburger hidden max-[761px]:block max-[761px]:ml-1"
          aria-label="Toggle navigation"
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          {menu ? <CloseCircle /> : <HamburgerMenu />}
        </Button>
      </div>
    </header>
  );
}
export function LandingFooter() {
  return (
    <footer className="relative z-3 flex items-center justify-between w-[min(90%,1400px)] m-auto h-[115px] border-t border-[#eee] dark:border-(--stroke) text-[14px] max-[761px]:flex-col max-[761px]:justify-center max-[761px]:gap-2.5">
      <Brand />
      <a
        className="flex items-center gap-2.5 hover:text-[#7041bf] dark:hover:text-(--lavender)"
        href="https://github.com/tensorpass/aiconnect"
      >
        TensorPass on GitHub <ExportSquare aria-hidden="true" size={16} />
      </a>
    </footer>
  );
}
