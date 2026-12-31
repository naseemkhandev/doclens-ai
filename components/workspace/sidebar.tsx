import { useDocuments } from "@/lib/documents";
import { Add, DocumentText, Setting2, ShieldTick } from "iconsax-reactjs";
import Link from "next/link";

export function Sidebar({
  side,
  close,
  open,
  choose,
  missing,
}: {
  side: boolean;
  close: () => void;
  open: () => void;
  choose: (index: number) => void;
  missing: boolean;
}) {
  const { entries, active } = useDocuments();
  return (
    <>
      
      <button
        className="shade"
        inert={!side}
        aria-label="Close sidebar"
        onClick={close}
      />
      <aside className="ws-side" inert={!side}>
        <button className="new" onClick={open}>
          <Add />
          New document
        </button>
        <h2>Recent documents</h2>
        <div className="recents">
          {entries
            .map((doc, i) => (
              <button
                key={i}
                aria-current={!missing && active === i}
                onClick={() => choose(i)}
              >
                <DocumentText
                  size={20}
                  variant={i === active ? "Bulk" : "Linear"}
                />
                <span>{doc.name}</span>
              </button>
            ))
            .reverse()}
        </div>
        <div className="privacy">
          <ShieldTick variant="Bulk" size={23} />
          <div>
            <strong>Session storage</strong>
            <p>PDFs open locally.</p>
          </div>
        </div>
        <Link className="settings-link" href="/settings">
          <Setting2 size={20} />
          Settings
        </Link>
      </aside>
    </>
  );
}
