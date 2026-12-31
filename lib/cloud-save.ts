import { useDocuments } from "./documents";
import { SessionExpired, StorageFull, upload } from "./library";

export type CloudSave = { email: string } & (
  | { state: "saving"; label: string }
  | { state: "saved"; id: string }
  | { state: "failed"; full: boolean }
);

export function markSaved(file: File, email: string, id: string) {
  const { entries, update } = useDocuments.getState();
  const entry = entries.find((item) => item.file === file);
  if (entry) update(entry, { cloud: { email, state: "saved", id } });
}

export function forgetSaved(id: string) {
  const { entries, update } = useDocuments.getState();
  for (const entry of entries)
    if (entry.cloud?.state === "saved" && entry.cloud.id === id)
      update(entry, { cloud: undefined });
}

export async function savePdf(file: File, email: string, expire: () => void) {
  const { entries, update } = useDocuments.getState();
  const entry = entries.find((item) => item.file === file);
  if (
    !entry ||
    entry.cloud?.state === "saving" ||
    (entry.cloud?.email === email && entry.cloud.state === "saved")
  )
    return;
  const progress = (label: string) =>
    update(entry, { cloud: { email, state: "saving", label } });
  progress("Preparing PDF…");
  try {
    const saved = await upload(file, email, progress);
    markSaved(file, email, saved.id);
  } catch (error) {
    update(entry, {
      cloud: { email, state: "failed", full: error instanceof StorageFull },
    });
    if (error instanceof SessionExpired) expire();
  }
}
