import { clearPdfCache } from "@/lib/pdf-cache";
import { useState, useEffect, useRef } from "react";
import { Cloud, DocumentText, Trash } from "iconsax-reactjs";
import { Button } from "@/components/ui/button";
import { LoadingStatus, useAccount } from "@/components/account";
import {
  openSavedPdf,
  libraryRequest,
  SessionExpired,
  type SavedFile,
} from "@/lib/library";
import { useDocuments } from "@/lib/documents";
import { forgetSaved, markSaved, savePdf } from "@/lib/cloud-save";
import { PDF_LIMIT_BYTES, PDF_LIMIT_LABEL } from "@/lib/pdf-limit";

type Props = { file?: File; choose: (source: File | number) => void };

function fileSize(bytes: number) {
  return bytes < 1048576
    ? Math.ceil(bytes / 1024) + " KiB"
    : (bytes / 1048576).toFixed(2) + " MiB";
}

export function SavedFiles({
  file,
  choose,
  onListed,
  profile = false,
}: Props & { profile?: boolean; onListed?: (ids: Set<string>) => void }) {
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const account = useAccount();
  const entries = useDocuments((state) => state.entries);
  const current = entries.find((entry) => entry.file === file)?.cloud;
  const cloud = current?.email === account.email ? current : undefined;
  const savedIds = entries
    .map(({ cloud }) =>
      cloud?.state === "saved" && cloud.email === account.email ? cloud.id : "",
    )
    .filter(Boolean)
    .join(",");
  const [files, setFiles] = useState<SavedFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    libraryRequest({ action: "list" })
      .then((data) => {
        if (!active) return;
        setFailed(false);
        setFiles(data.files);
        const ids = new Set<string>(data.files.map((row: SavedFile) => row.id));
        onListed?.(ids);
        for (const id of savedIds.split(",")) {
          if (id && !ids.has(id)) forgetSaved(id);
        }
      })
      .catch((error) => {
        if (!active) return;
        if (error instanceof SessionExpired) account.expire();
        else {
          setFailed(true);
          onListed?.(new Set());
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [account, attempt, savedIds, onListed]);

  async function run(label: string, task: () => Promise<void>) {
    setBusy(label);
    setNotice("");
    try {
      await task();
    } catch (error) {
      if (error instanceof SessionExpired) account.expire();
      else
        setNotice(
          error instanceof RangeError
            ? `Choose a PDF up to ${PDF_LIMIT_LABEL}.`
            : "Couldn’t finish. Check your connection and storage, then try again.",
        );
    } finally {
      setBusy("");
    }
  }

  return (
    <>
      {profile && !loading && !failed && (
        <dl className="grid grid-cols-2 gap-3">
          {[
            ["Saved PDFs", files.length],
            [
              "Total PDF size",
              fileSize(files.reduce((total, item) => total + item.bytes, 0)),
            ],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-accent/60 px-4 py-3">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1 text-xl font-semibold tracking-tight text-accent-foreground sm:text-2xl">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {failed ? (
        <>
          <p role="alert">Couldn’t load your saved PDFs.</p>
          <Button
            variant="outline"
            onClick={() => {
              setLoading(true);
              setFailed(false);
              setAttempt((n) => n + 1);
            }}
          >
            Retry
          </Button>
        </>
      ) : (
        <>
          {!profile &&
            file &&
            cloud?.state !== "saved" &&
            cloud?.state !== "saving" && (
              <Button
                variant="secondary"
                size="sm"
                disabled={
                  !!busy || !!account.pending || file.size > PDF_LIMIT_BYTES
                }
                className="mb-1 w-full min-w-0"
                onClick={() => {
                  setNotice("");
                  if (account.email)
                    void savePdf(file, account.email, account.expire);
                }}
              >
                <span className="truncate">
                  {cloud?.state === "failed"
                    ? "Retry upload of "
                    : "Save a copy of "}
                  {file.name}
                </span>
              </Button>
            )}
          {loading || busy || account.pending ? (
            <LoadingStatus
              label={account.pending || busy || "Loading saved PDFs…"}
            />
          ) : (
            <p
              role="status"
              className="px-2 text-xs text-muted-foreground empty:hidden"
            >
              {notice}
              {profile && !files.length && (
                <span className="block py-2 text-sm text-muted-foreground">
                  No saved PDFs yet.
                </span>
              )}
            </p>
          )}
          <div
            className={
              profile
                ? "grid min-w-0 gap-2 empty:hidden"
                : "grid min-w-0 empty:hidden"
            }
          >
            {files.map((item) => (
              <div key={item.id} className="flex min-w-0 items-center gap-2">
                <Button
                  variant={profile ? "outline" : "plain"}
                  size={profile ? "default" : "auto"}
                  aria-current={
                    cloud?.state === "saved" && cloud.id === item.id
                  }
                  aria-description="Saved in cloud"
                  title={item.name}
                  disabled={!!busy || !!account.pending}
                  className="min-w-0 flex-1 justify-start"
                  onClick={() => {
                    const index = entries.findIndex(
                      ({ cloud }) =>
                        cloud?.state === "saved" &&
                        cloud.email === account.email &&
                        cloud.id === item.id,
                    );
                    if (index >= 0) return choose(index);
                    void run("Opening PDF…", async () => {
                      const pdf = await openSavedPdf(item);
                      if (!mounted.current) return;
                      choose(pdf);
                      if (account.email) markSaved(pdf, account.email, item.id);
                    });
                  }}
                >
                  {profile ? (
                    <DocumentText size={19} className="text-primary" />
                  ) : (
                    <Cloud size={20} aria-hidden className="text-primary" />
                  )}
                  <span className={profile ? "truncate" : "truncate text-left"}>
                    {item.name}
                  </span>
                  {profile && (
                    <span className="ml-auto shrink-0 text-xs font-normal text-muted-foreground max-sm:hidden">
                      {fileSize(item.bytes)}
                    </span>
                  )}
                </Button>
                <Button
                  variant="destructive"
                  size={profile ? "icon" : "icon-sm"}
                  className={
                    profile
                      ? undefined
                      : "size-8 bg-transparent text-muted-foreground hover:text-destructive"
                  }
                  disabled={!!busy || !!account.pending}
                  title="Permanently delete PDF and close its chat"
                  aria-label={"Delete " + item.name}
                  onClick={() => {
                    void run("Deleting PDF…", async () => {
                      await libraryRequest({ action: "delete", id: item.id });
                      useDocuments.getState().removeSaved(item.id);
                      if (
                        location.pathname === "/dashboard" &&
                        useDocuments.getState().active === 0 &&
                        location.hash === "#upload"
                      ) {
                        window.history.replaceState(null, "", "/dashboard");
                      }
                      await clearPdfCache(item.id);
                      setFiles((old) =>
                        old.filter((row) => row.id !== item.id),
                      );
                      setNotice("PDF deleted.");
                    });
                  }}
                >
                  <Trash size={18} />
                </Button>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
