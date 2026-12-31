import { AccountButton } from "@/components/account";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useDocuments } from "@/lib/documents";
import { ThemeToggle } from "@/components/theme-toggle";
import { Wordmark } from "@/components/wordmark";
import {
  ArrowLeft,
  ColorSwatch,
  ExportSquare,
  ShieldTick,
  Wallet,
} from "iconsax-reactjs";
import Link from "next/link";
import { Appearance } from "@/components/settings/appearance";
import { AccountSettings } from "@/components/settings/account";
import { PrivacySettings } from "@/components/settings/privacy";

const sections = [
  ["Appearance", ColorSwatch, Appearance],
  ["AI connection", Wallet, AccountSettings],
  ["Data & privacy", ShieldTick, PrivacySettings],
] as const;
export default function Settings() {
  const [section, setSection] = useState(0);
  const active = useDocuments((s) => s.active);
  const [title, , Panel] = sections[section];
  return (
    <div className="preferences [--edge:var(--border)] [--purple:var(--primary)] [--tint:var(--accent)] bg-[#fafaf8] min-h-dvh text-foreground text-[15px] tracking-[-0.015em] dark:bg-background">
      <title>Settings · DocLens AI</title>
      <div className="pref-head flex items-center gap-2.5 h-19 bg-[var(--card)] [border-bottom:1px_solid_var(--edge)] justify-between p-[0_5%] max-[581px]:h-[65px]">
        <Link
          href="/"
          className="pref-brand flex items-center gap-[7px] text-[23px] max-[581px]:text-[18px] max-[581px]:gap-1"
        >
          <Wordmark size={34} />
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <AccountButton compact />
          <Link
            className="return flex items-center gap-2.5 font-[550] text-[14px] py-[11px] px-4.5 [border:1px_solid_var(--edge)] rounded-[40px] hover:bg-[var(--tint)] max-[581px]:text-[12px] max-[581px]:p-2.5 max-[581px]:gap-[5px]"
            href={active ? "/workspace#upload" : "/workspace"}
          >
            <ArrowLeft size={18} />
            <span className="max-[421px]:sr-only">Back to workspace</span>
          </Link>
        </div>
      </div>
      <main className="pref-main w-[min(1080px,91%)] m-[38px_auto_72px] max-[851px]:mt-5">
        <div className="pref-banner dark:text-(--ink) dark:[background:linear-gradient(95deg,#272038_10%,#272038e6_48%,#211b3233),url(/meadow.webp)_center_71%_/_cover] [background:linear-gradient(95deg,#e8e2fc_1%,#eeeaffed_23%,transparent_70%),url(/meadow.webp)_center_71%_/_cover] text-[#251e38] rounded-[28px] py-9 px-11 mb-8 animate-[arrive_0.35s_var(--settle)] max-[851px]:p-[25px] max-[851px]:mb-4.5 max-[581px]:[background-position:0,60%_73%] max-[581px]:[background-image:linear-gradient(90deg,#ece6ff_0%,#ece6ffda_37%,transparent),url(/meadow.webp)]">
          <h1>Settings</h1>
          <p>Make DocLens your own.</p>
        </div>
        <div className="pref-grid grid grid-cols-[232px_1fr] items-start gap-9 max-[851px]:grid-cols-1 max-[851px]:gap-4.5">
          <div
            className="pref-menu grid gap-1.5 max-[851px]:flex max-[851px]:justify-center"
            role="group"
            aria-label="Settings categories"
          >
            {sections.map(([label, Icon], i) => (
              <Button
                variant="plain"
                size="auto"
                key={label}
                aria-pressed={i === section}
                onClick={() => {
                  setSection(i);
                }}
              >
                <Icon size={21} variant={i === section ? "Bulk" : "Linear"} />
                {label}
              </Button>
            ))}
            <a
              href="https://github.com/naseemkhandev/doclens-ai"
              target="_blank"
              rel="noreferrer"
            >
              View on GitHub <ExportSquare size={16} />
            </a>
          </div>
          <section
            key={section}
            className="pref-panel animate-[arrive_0.25s_var(--settle)] p-[34px_38px_12px] bg-[var(--card)] [border:1px_solid_var(--edge)] rounded-[28px] shadow-[0_6px_26px_#39254f04] min-w-0 max-[851px]:p-[24px_20px_8px] max-[581px]:p-[22px_14px_5px] max-[581px]:rounded-[20px]"
            aria-label={title}
          >
            <h2>{title}</h2>
            <Panel />
          </section>
        </div>
      </main>
    </div>
  );
}
