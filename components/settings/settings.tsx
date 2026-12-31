import { useState } from "react";
import { useDocuments } from "@/lib/documents";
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
  ["Appearance", ColorSwatch],
  ["AI connection", Wallet],
  ["Data & privacy", ShieldTick],
] as const;
export default function Settings() {
  const [section, setSection] = useState(0);
  const active = useDocuments((s) => s.active);
  const Panel = [Appearance, AccountSettings, PrivacySettings][section];
  return (
    <div className="preferences">
      <title>Settings · DocLens AI</title>
      <div className="pref-head">
        <Link href="/" className="pref-brand">
          <Wordmark size={34} />
        </Link>
        <Link
          className="return"
          href={active ? "/workspace#upload" : "/workspace"}
        >
          <ArrowLeft size={18} />
          Back to workspace
        </Link>
      </div>
      <main className="pref-main">
        <div className="pref-banner">
          <h1>Settings</h1>
          <p>Make DocLens your own.</p>
        </div>
        <div className="pref-grid">
          <div
            className="pref-menu"
            role="group"
            aria-label="Settings categories"
          >
            {sections.map(([label, Icon], i) => (
              <button
                key={label}
                aria-pressed={i === section}
                onClick={() => {
                  setSection(i);
                }}
              >
                <Icon size={21} variant={i === section ? "Bulk" : "Linear"} />
                {label}
              </button>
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
            className="pref-panel"
            aria-label={sections[section][0]}
          >
            <h2>{sections[section][0]}</h2>
            <Panel />
          </section>
        </div>
      </main>
    </div>
  );
}
