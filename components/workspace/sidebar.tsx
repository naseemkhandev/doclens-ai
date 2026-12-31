import { useState } from "react";
import { PDF_LIMIT_LABEL } from "@/lib/pdf-limit";
import { SavedFiles } from "./library";
import { useAccount } from "@/components/account";
import { Button } from "@/components/ui/button";
import { useDocuments } from "@/lib/documents";
import { Kbd } from "@/components/ui/kbd";
import {
  Cloud,
  Keyboard,
  Login,
  Logout,
  Add,
  DocumentText,
  Setting2,
  ShieldTick,
} from "iconsax-reactjs";
import Link from "next/link";

export function Sidebar({
  side,
  close,
  open,
  choose,
  missing,
  showGuide,
}: {
  side: boolean;
  close: () => void;
  open: () => void;
  choose: (index: number | File) => void;
  missing: boolean;
  showGuide: () => void;
}) {
  const { entries, active } = useDocuments();
  const { email, pending, error, signOut } = useAccount();
  const file = entries[active].file;
  const [listed, setListed] = useState(new Set<string>());
  return (
    <>
      <Button
        variant="plain"
        size="auto"
        className="shade"
        inert={!side}
        aria-label="Close sidebar"
        onClick={close}
      />
      <aside
        className="ws-side h-full min-h-0 overflow-y-auto w-[var(--rail)] [border-right:1px_solid_var(--line)] py-5.5 px-[15px] flex flex-col flex-none [transition:margin-left_0.29s_var(--settle),opacity_0.22s,translate_0.29s_var(--settle),visibility_0.29s] max-[1051px]:absolute max-[1051px]:inset-[0_auto_0_0] max-[1051px]:bg-white max-[1051px]:w-[265px] max-[1051px]:z-6"
        inert={!side}
      >
        <Button variant="action" size="lg" className="new" onClick={open}>
          <Add />
          New document
        </Button>
        <div className="recents min-h-36 flex-1 overflow-y-auto overflow-x-hidden">
          {email && (
            <section aria-label="Saved PDFs" className="grid min-w-0 gap-1">
              <h2 className="flex items-center gap-2">
                <Cloud size={17} aria-hidden /> Saved PDFs
              </h2>
              <SavedFiles
                key={email}
                file={!missing && typeof file !== "string" ? file : undefined}
                choose={choose}
                onListed={setListed}
              />
            </section>
          )}
          <h2>Recent documents</h2>

          {entries
            .map((doc, i) =>
              doc.cloud?.state === "saved" &&
              doc.cloud.email === email &&
              listed.has(doc.cloud.id) ? null : (
                <Button
                  variant="plain"
                  size="auto"
                  key={i}
                  aria-current={!missing && active === i}
                  onClick={() => choose(i)}
                >
                  <DocumentText
                    size={20}
                    variant={i === active ? "Bulk" : "Linear"}
                  />
                  <span>{doc.name}</span>
                </Button>
              ),
            )
            .reverse()}
        </div>
        <div className="privacy rounded-[18px] flex items-center py-4 px-3 gap-2.5 my-3 mx-0 bg-[#f6f5f1] text-[13px]">
          <ShieldTick variant="Bulk" size={23} />
          <div>
            <strong>{email ? "Cloud autosave" : "Session storage"}</strong>
            <p>
              {email || pending
                ? "New PDFs autosave when signed in. All cloud copies expire when storage fills up."
                : "PDFs open locally."}{" "}
              Up to {PDF_LIMIT_LABEL}.
            </p>
          </div>
        </div>
        <Button
          variant="plain"
          size="auto"
          aria-keyshortcuts="?"
          aria-haspopup="dialog"
          onClick={showGuide}
        >
          <Keyboard size={20} /> Shortcuts <Kbd className="ml-auto">?</Kbd>
        </Button>
        <Link className="settings-link" href="/settings">
          <Setting2 size={20} />
          Settings
        </Link>
        {!email && process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && !pending && (
          <Link href="/sign-in" className="settings-link text-primary">
            <Login size={20} aria-hidden />
            Sign in
          </Link>
        )}
        {email && (
          <>
            <Button
              variant="plain"
              size="auto"
              className="shrink-0 text-destructive hover:bg-destructive/10 disabled:opacity-60"
              disabled={!!pending}
              onClick={signOut}
            >
              <Logout size={20} aria-hidden />
              {pending || "Log out"}
            </Button>
            {error && (
              <p role="alert" className="p-2 text-sm text-destructive">
                {error}
              </p>
            )}
          </>
        )}
      </aside>
    </>
  );
}
