"use client";

import { useEffect, useState } from "react";
import { MarkGithubIcon } from "@primer/octicons-react";
import { Star1 } from "iconsax-reactjs";
import { buttonVariants } from "@/components/ui/button";

export function GitHubStar() {
  const [stars, setStars] = useState<number | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/github/stars", { signal: controller.signal })
      .then((response) => response.json())
      .then(({ stars }) => {
        if (Number.isSafeInteger(stars) && stars > 10) setStars(stars);
      })
      .catch(() => {
        /* Keep the direct link without a count. */
      });
    return () => controller.abort();
  }, []);
  const label = stars
    ? `Star DocLens AI on GitHub, ${stars.toLocaleString()} stars`
    : "Star DocLens AI on GitHub";
  return (
    <a
      href="https://github.com/naseemkhandev/doclens-ai"
      data-compact={stars ? undefined : ""}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label + " (opens in a new tab)"}
      title={label}
      className={buttonVariants({
        variant: "outline",
        className:
          "inline-flex shrink-0 items-center justify-center rounded-full font-semibold whitespace-nowrap group/star relative h-10 gap-2 px-3.5 transition-all motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-95 max-[1080px]:gap-1 max-[1080px]:px-2 max-[1080px]:data-[compact]:size-10 max-[1080px]:data-[compact]:p-0",
      })}
    >
      <MarkGithubIcon size={20} aria-hidden />
      <span className="max-[1080px]:hidden">Star on GitHub</span>
      <span
        className={
          stars
            ? "inline-flex items-center gap-1"
            : "max-[1080px]:absolute max-[1080px]:-right-0.5 max-[1080px]:-bottom-0.5 max-[1080px]:rounded-full max-[1080px]:bg-card max-[1080px]:p-0.5"
        }
      >
        <Star1
          variant="Bold"
          aria-hidden
          className="size-[17px] text-action drop-shadow-[0_1px_1px_#60370038] motion-safe:animate-[bounce_0.75s_ease-in-out_0.6s_2] motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover/star:rotate-18 motion-safe:group-hover/star:scale-125 motion-safe:group-focus-visible/star:scale-125 max-[1080px]:size-3.5"
        />
        {stars && (
          <span className="tabular-nums text-xs sm:text-sm motion-safe:animate-in motion-safe:fade-in">
            {new Intl.NumberFormat("en", {
              notation: stars >= 10000 ? "compact" : "standard",
            }).format(stars)}
          </span>
        )}
      </span>
    </a>
  );
}
