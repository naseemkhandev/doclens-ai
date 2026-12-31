import { useState, useEffect } from "react";
import { Cloud, DocumentText, Trash } from "iconsax-reactjs";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { LoadingStatus, useAccount } from "@/components/account";
import {
  download,
  libraryRequest,
  SessionExpired,
  type SavedFile,
} from "@/lib/library";
import { useDocuments } from "@/lib/documents";
import { forgetSaved, markSaved, savePdf } from "@/lib/cloud-save";
import { PDF_LIMIT_BYTES, PDF_LIMIT_LABEL } from "@/lib/pdf-limit";

type Props = { file?: File; choose: (file: File) => void };

export function CloudLibrary({ file, choose }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={<Button variant="plain" size="auto" className="mt-2" />}
      >
        <Cloud size={20} /> Cloud library
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogTitle className="pr-10">Cloud library</DialogTitle>
        <DialogDescription>
          New PDFs up to {PDF_LIMIT_LABEL} save automatically while signed in.
          Signing out leaves open PDFs and chats in this tab.
        </DialogDescription>
        {open && (
          <SavedFiles
            file={file}
            choose={(pdf) => {
              setOpen(false);
              choose(pdf);
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function SavedFiles({ file, choose }: Props) {
  const account = useAccount();
  const entries = useDocuments((state) => state.entries);
  const current = entries.find((entry) => entry.file === file)?.cloud;
  const cloud = current?.email === account.email ? current : undefined;
  const savedIds = entries
    .map(({ cloud }) => (cloud?.state === "saved" ? cloud.id : ""))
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
        if (active) setFiles(data.files);
      })
      .catch((error) => {
        if (!active) return;
        if (error instanceof SessionExpired) account.expire();
        else setFailed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [account, attempt, savedIds]);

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
      <div className="flex min-w-0 items-center gap-2">
        <span className="flex-1 truncate">{account.email}</span>
        <Button
          variant="secondary"
          size="sm"
          disabled={!!busy || !!account.pending}
          onClick={account.signOut}
        >
          Sign out
        </Button>
      </div>
      {account.error && <p role="alert">{account.error}</p>}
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
          {file ? (
            <div className="grid min-w-0 gap-2">
              {cloud?.state === "saving" ? (
                <LoadingStatus label={cloud.label} />
              ) : cloud?.state === "saved" ? (
                <p role="status">Encrypted copy saved.</p>
              ) : (
                <Button
                  variant="action"
                  disabled={
                    !!busy || !!account.pending || file.size > PDF_LIMIT_BYTES
                  }
                  className="min-w-0"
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
              <p className="text-center text-xs text-muted-foreground">
                {file.size < 1048576
                  ? Math.ceil(file.size / 1024) + " KiB"
                  : (file.size / 1048576).toFixed(2) + " MiB"}{" "}
                · {PDF_LIMIT_LABEL} maximum per PDF
              </p>
            </div>
          ) : (
            <p>Open your own PDF up to {PDF_LIMIT_LABEL} to save a copy.</p>
          )}
          {loading || busy || account.pending ? (
            <LoadingStatus
              label={account.pending || busy || "Loading saved PDFs…"}
            />
          ) : (
            <p role="status">
              {notice}
              {!files.length && (
                <span className="block text-sm text-muted-foreground">
                  No saved PDFs yet.
                </span>
              )}
            </p>
          )}
          <div className="grid min-w-0 gap-2 empty:hidden">
            {files.map((item) => (
              <div key={item.id} className="flex min-w-0 items-center gap-2">
                <Button
                  variant="outline"
                  disabled={!!busy || !!account.pending}
                  className="min-w-0 flex-1 justify-start"
                  onClick={() =>
                    run("Downloading PDF…", async () => {
                      const pdf = await download(item, setBusy);
                      choose(pdf);
                      if (account.email) markSaved(pdf, account.email, item.id);
                    })
                  }
                >
                  <DocumentText size={19} className="text-primary" />
                  <span className="truncate">{item.name}</span>
                </Button>
                <Button
                  variant="destructive"
                  size="icon"
                  disabled={!!busy || !!account.pending}
                  aria-label={"Delete " + item.name}
                  onClick={() => {
                    if (
                      window.confirm(
                        "Permanently delete “" +
                          item.name +
                          "” from your cloud library?",
                      )
                    )
                      void run("Deleting saved PDF…", async () => {
                        await libraryRequest({ action: "delete", id: item.id });
                        forgetSaved(item.id);
                        setFiles((old) =>
                          old.filter((row) => row.id !== item.id),
                        );
                        setNotice("Removed from the library.");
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
