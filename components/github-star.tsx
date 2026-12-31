import { MarkGithubIcon } from "@primer/octicons-react";
import { Star1 } from "iconsax-reactjs";
import { buttonVariants } from "@/components/ui/button";

export function GitHubStar() {
  return (
    <a
      href="https://github.com/naseemkhandev/doclens-ai"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Star DocLens AI on GitHub (opens in a new tab)"
      title="Star DocLens AI on GitHub"
      className={buttonVariants({
        variant: "outline",
        className:
          "inline-flex shrink-0 items-center justify-center rounded-full font-semibold whitespace-nowrap group/star relative h-10 gap-2 px-3.5 transition-all motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-95 max-[1080px]:size-10 max-[1080px]:p-0",
      })}
    >
      <MarkGithubIcon size={20} aria-hidden />
      <span className="max-[1080px]:hidden">Star on GitHub</span>
      <span className="max-[1080px]:absolute max-[1080px]:-right-0.5 max-[1080px]:-bottom-0.5 max-[1080px]:rounded-full max-[1080px]:bg-card max-[1080px]:p-0.5">
        <Star1
          variant="Bold"
          aria-hidden
          className="size-[17px] text-action drop-shadow-[0_1px_1px_#60370038] motion-safe:animate-[bounce_0.75s_ease-in-out_0.6s_2] motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover/star:rotate-18 motion-safe:group-hover/star:scale-125 motion-safe:group-focus-visible/star:scale-125 max-[1080px]:size-3.5"
        />
      </span>
    </a>
  );
}
