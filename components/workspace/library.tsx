import { useState, useEffect } from "react";
import { Cloud, Trash } from "iconsax-reactjs";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AccountActions,
  LoadingStatus,
  useAccount,
} from "@/components/account";
import {
  download,
  libraryRequest,
  upload,
  SessionExpired,
  type SavedFile,
} from "@/lib/library";
import { PDF_LIMIT_BYTES, PDF_LIMIT_LABEL } from "@/lib/pdf-limit";

type Props = { file?: File; choose: (file: File) => void };

export function CloudLibrary({ file, choose }: Props) {
  const [open, setOpen] = useState(false);
  const { email } = useAccount();
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="plain" size="auto" />}>
        <Cloud size={20} /> Cloud library
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogTitle className="pr-10">Cloud library</DialogTitle>
        <DialogDescription>
          {email
            ? "Your browser encrypts each PDF before upload. Neon stores the key and file details. Chats stay in this tab."
            : "Sign in to save and reopen encrypted PDF copies. You can read and search locally as a guest."}
        </DialogDescription>
        {email && open ? (
          <SavedFiles
            key={email}
            file={file}
            choose={(pdf) => {
              choose(pdf);
              setOpen(false);
            }}
          />
        ) : (
          <AccountActions />
        )}
      </DialogContent>
    </Dialog>
  );
}

function SavedFiles({ file, choose }: Props) {
  const account = useAccount();
  const [files, setFiles] = useState<SavedFile[]>([]);
  const [busy, setBusy] = useState("Loading saved PDFs…");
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
        if (active) setBusy("");
      });
    return () => {
      active = false;
    };
  }, [account, attempt]);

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
              setBusy("Loading saved PDFs…");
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
              <Button
                variant="action"
                disabled={
                  !!busy || !!account.pending || file.size > PDF_LIMIT_BYTES
                }
                className="min-w-0"
                onClick={() =>
                  run("Preparing PDF…", async () => {
                    const saved = await upload(file, setBusy);
                    setFiles((old) => [saved, ...old]);
                    setNotice("Encrypted copy saved.");
                  })
                }
              >
                <span className="truncate">Save a copy of {file.name}</span>
              </Button>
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
          {busy || account.pending ? (
            <LoadingStatus label={account.pending || busy} />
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
          <div className="grid min-w-0 gap-2">
            {files.map((item) => (
              <div key={item.id} className="flex min-w-0 items-center gap-2">
                <Button
                  variant="outline"
                  disabled={!!busy || !!account.pending}
                  className="min-w-0 flex-1 justify-start"
                  onClick={() =>
                    run("Downloading PDF…", async () =>
                      choose(await download(item, setBusy)),
                    )
                  }
                >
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
