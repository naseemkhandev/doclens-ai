import { useState } from "react";
import Script from "next/script";
import { Cloud, Trash } from "iconsax-reactjs";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  authorize,
  download,
  libraryRequest,
  upload,
  type Library,
} from "@/lib/library";

export function CloudLibrary({
  file,
  choose,
}: {
  file?: File;
  choose: (file: File) => void;
}) {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [library, setLibrary] = useState<Library>();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  async function run(task: () => Promise<void>) {
    setBusy(true);
    setNotice("");
    try {
      if (library && library.session.expires <= Date.now()) {
        setLibrary(undefined);
        setNotice("Sign in again to continue.");
        return;
      }
      await task();
    } catch {
      setNotice(
        library
          ? "Check your connection and storage, then try again."
          : "Couldn’t connect. Check popup access and library setup.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    if (!file || !library) return;
    const saved = await upload(file, library.session);
    setLibrary({ ...library, files: [saved, ...library.files] });
    setNotice("Encrypted copy saved.");
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="plain" size="auto" />}>
        <Cloud size={20} /> Cloud library
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogTitle className="pr-10">Cloud library</DialogTitle>
        <DialogDescription>
          Your browser encrypts each PDF before uploading it to UploadThing.
          Neon stores the key, file details and Google account ID. Chats stay in
          this tab.
        </DialogDescription>
        {!library ? (
          <>
            <Script
              src="https://accounts.google.com/gsi/client"
              onReady={() => setReady(true)}
              onError={() => setNotice("Google sign-in failed to load.")}
            />
            <Button
              disabled={!ready || busy}
              onClick={() =>
                run(async () => {
                  const code = await authorize();
                  setLibrary(await libraryRequest({ action: "connect", code }));
                })
              }
            >
              Sign in with Google
            </Button>
          </>
        ) : (
          <>
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex-1 truncate">{library.email}</span>
              <Button
                variant="secondary"
                size="sm"
                disabled={busy}
                onClick={() => {
                  setLibrary(undefined);
                  setNotice("");
                }}
              >
                Disconnect
              </Button>
            </div>
            {file ? (
              <Button
                variant="action"
                disabled={busy}
                className="min-w-0"
                onClick={() => run(save)}
              >
                <span className="truncate">Save a copy of {file.name}</span>
              </Button>
            ) : (
              <p>Open your own PDF to save a copy here.</p>
            )}
            <div className="grid min-w-0 gap-2">
              {!library.files.length && <p>No saved PDFs yet.</p>}
              {library.files.map((item) => (
                <div key={item.id} className="flex min-w-0 items-center gap-2">
                  <Button
                    variant="outline"
                    disabled={busy}
                    className="min-w-0 flex-1 justify-start"
                    onClick={() =>
                      run(async () => {
                        choose(await download(item, library.session));
                        setOpen(false);
                      })
                    }
                  >
                    <span className="truncate">{item.name}</span>
                  </Button>
                  <Button
                    variant="destructive"
                    size="icon"
                    disabled={busy}
                    aria-label={"Delete " + item.name}
                    onClick={() => {
                      if (
                        window.confirm(
                          "Permanently delete “" +
                            item.name +
                            "” from your cloud library?",
                        )
                      )
                        void run(async () => {
                          await libraryRequest({
                            action: "delete",
                            session: library.session,
                            id: item.id,
                          });
                          setLibrary({
                            ...library,
                            files: library.files.filter(
                              (row) => row.id !== item.id,
                            ),
                          });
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
        <div role="status">{busy ? "Working…" : notice}</div>
      </DialogContent>
    </Dialog>
  );
}
