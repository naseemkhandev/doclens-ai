"use client";
import { Button } from "@/components/ui/button";

import { Moon, Sun1 } from "iconsax-reactjs";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon"
      type="button"
      className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-[#584b72] transition-colors hover:bg-[#f0ebfe] dark:text-(--lavender) dark:hover:bg-(--shade)"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <span className="dark:hidden">
        <Moon
          className="size-[21px]"
          size={21}
          variant="Bulk"
          aria-hidden="true"
        />
        <span className="sr-only">Switch to dark mode</span>
      </span>
      <span className="hidden dark:block">
        <Sun1
          className="size-[22px]"
          size={22}
          variant="Bulk"
          aria-hidden="true"
        />
        <span className="sr-only">Switch to light mode</span>
      </span>
    </Button>
  );
}
