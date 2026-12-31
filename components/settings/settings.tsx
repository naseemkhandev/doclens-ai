import { PageBanner, WorkspacePageHeader } from "./page-header";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { ColorSwatch, ExportSquare, ShieldTick, Wallet } from "iconsax-reactjs";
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
  const [title, , Panel] = sections[section];
  return (
    <div className="preferences [--edge:var(--border)] [--purple:var(--primary)] [--tint:var(--accent)] bg-[#fafaf8] min-h-dvh text-foreground text-[15px] tracking-[-0.015em] dark:bg-background">
      <title>Settings · DocLens AI</title>
      <WorkspacePageHeader />
      <main className="pref-main w-[min(1080px,91%)] m-[38px_auto_72px] max-[851px]:mt-5">
        <PageBanner title="Settings" subtitle="Make DocLens your own." />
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
