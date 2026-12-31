import Link from "next/link";
import { ArrowLeft, Setting2 } from "iconsax-reactjs";
import { AccountButton } from "@/components/account";
import { ThemeToggle } from "@/components/theme-toggle";
import { Wordmark } from "@/components/wordmark";
import { buttonVariants } from "@/components/ui/button";
import { useDocuments } from "@/lib/documents";

export function WorkspacePageHeader({
  profile = false,
}: {
  profile?: boolean;
}) {
  const active = useDocuments((state) => state.active);
  return (
    <header className="pref-head flex h-19 items-center gap-4 border-b border-border bg-card px-[5%] max-sm:h-16 max-sm:gap-2 max-sm:px-3">
      <Link
        href="/"
        aria-label="DocLens AI home"
        className="pref-brand flex items-center gap-[7px] text-[23px] max-sm:gap-1 max-sm:text-[18px] max-[350px]:[&_strong]:hidden"
      >
        <Wordmark size={34} />
      </Link>
      <Link
        className={buttonVariants({
          variant: "outline",
          className:
            "return inline-flex shrink-0 items-center justify-center rounded-full font-medium max-md:size-10 max-md:p-0",
        })}
        href={active ? "/dashboard#upload" : "/dashboard"}
      >
        <ArrowLeft size={18} aria-hidden />
        <span className="max-md:sr-only">Back to workspace</span>
      </Link>
      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />
        {profile ? (
          <Link
            href="/settings"
            className={buttonVariants({
              variant: "header",
              className:
                "inline-flex items-center justify-center rounded-full font-medium max-sm:size-9 max-sm:p-0",
            })}
          >
            <Setting2 size={18} aria-hidden />
            <span className="max-sm:sr-only">Settings</span>
          </Link>
        ) : (
          <AccountButton compact />
        )}
      </div>
    </header>
  );
}

export function PageBanner({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="pref-banner dark:text-(--ink) dark:[background:linear-gradient(95deg,#272038_10%,#272038e6_48%,#211b3233),url(/meadow.webp)_center_71%_/_cover] [background:linear-gradient(95deg,#e8e2fc_1%,#eeeaffed_23%,transparent_70%),url(/meadow.webp)_center_71%_/_cover] text-[#251e38] rounded-[28px] py-9 px-11 mb-8 motion-safe:animate-[arrive_0.35s_var(--settle)] max-[851px]:p-[25px] max-[851px]:mb-4.5 max-[581px]:[background-position:0,60%_73%] max-[581px]:[background-image:linear-gradient(90deg,#ece6ff_0%,#ece6ffda_37%,transparent),url(/meadow.webp)]">
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </div>
  );
}
