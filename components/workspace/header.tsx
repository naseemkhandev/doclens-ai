import { ProfilePhoto } from "@/components/profile-photo";
import { useAccount } from "@/components/account";
import { GitHubStar } from "@/components/github-star";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Wordmark } from "@/components/wordmark";
import { DocumentText, SidebarLeft, TickCircle, Wallet } from "iconsax-reactjs";
import Link from "next/link";

export function WorkspaceHeader({
  side,
  toggle,
  title,
  linked,
  showWallet,
}: {
  side: boolean;
  toggle: () => void;
  title: string;
  linked: boolean;
  showWallet: () => void;
}) {
  const { profile, initial } = useAccount();
  return (
    <div className="ws-head flex items-center gap-3.5 animate-[arrive_0.32s_var(--settle)] h-18 flex-none p-[0_26px_0_18px] [border-bottom:1px_solid_var(--line)] max-[761px]:h-15.5 max-[761px]:py-0 max-[761px]:px-3 max-[761px]:gap-1.5">
      <Button
        variant="plain"
        size="auto"
        aria-label="Toggle sidebar"
        aria-expanded={side}
        onClick={toggle}
      >
        <SidebarLeft />
      </Button>
      <Link
        href="/"
        className="ws-logo flex shrink-0 items-center gap-2 text-[22px] max-[761px]:text-[0px] max-[761px]:gap-0"
        aria-label="DocLens AI home"
      >
        <Wordmark size={33} />
      </Link>
      <div className="ws-title max-[361px]:hidden flex items-center gap-2.5 [border-left:1px_solid_#dedce1] pl-[25px] ml-3.5 min-w-0 h-6.5 max-[761px]:ml-1 max-[761px]:pl-2.5 max-[761px]:text-[13px]">
        <DocumentText size={20} />
        <strong>{title}</strong>
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-2 max-[761px]:gap-1">
        <ThemeToggle />
        <GitHubStar />
        <Button
          variant="contrast"
          className="connect h-10.5 font-medium"
          onClick={showWallet}
        >
          {linked ? (
            <>
              <TickCircle variant="Bulk" size={20} color="#b7f4bd" />
              <span className="max-[451px]:sr-only">AI connected</span>
            </>
          ) : (
            <>
              <Wallet size={19} />
              <span className="max-[451px]:sr-only">Connect AI</span>
            </>
          )}
        </Button>
        {initial && !profile && (
          <span
            role="status"
            aria-label="Checking account"
            className="ml-1 grid size-9 shrink-0 place-items-center rounded-full bg-accent font-semibold text-accent-foreground motion-safe:animate-pulse sm:size-10"
          >
            {initial}
          </span>
        )}
        {profile && (
          <Link
            href="/profile"
            aria-label="Profile"
            title={profile.displayName || profile.googleName || profile.email}
            className="ml-1 shrink-0 rounded-full hover:ring-2 hover:ring-primary/50"
          >
            <ProfilePhoto key={profile.email} />
          </Link>
        )}
      </div>
    </div>
  );
}
