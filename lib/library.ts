import type { UploadRouter } from "../app/api/uploadthing/route";
import { PDF_LIMIT_BYTES, ENCRYPTION_OVERHEAD } from "./pdf-limit";

export type SavedFile = { id: string; name: string; bytes: number };
export class StorageFull extends Error {}
export class SessionExpired extends Error {}

export async function libraryRequest(body: object) {
  const response = await fetch("/api/library", {
    method: "POST",
    signal: AbortSignal.timeout(20000),
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (response.status === 401) throw new SessionExpired();
  if (response.status === 507) throw new StorageFull();
  if (!response.ok) throw new Error("Library unavailable");
  return response.json();
}

export function authorize() {
  type Google = {
    accounts: {
      oauth2: {
        initCodeClient(options: {
          client_id: string;
          scope: string;
          include_granted_scopes: boolean;
          callback: (result: { code?: string }) => void;
          error_callback: () => void;
        }): { requestCode(): void };
      };
    };
  };
  return new Promise<string>((resolve, reject) => {
    const google = (window as Window & { google?: Google }).google;
    if (!google) return reject();
    google.accounts.oauth2
      .initCodeClient({
        client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!,
        scope: "openid email profile",
        include_granted_scopes: false,
        callback: ({ code }) => (code ? resolve(code) : reject()),
        error_callback: () => reject(),
      })
      .requestCode();
  });
}

function getKey(key: string) {
  return crypto.subtle.importKey(
    "raw",
    Uint8Array.from(atob(key), (c) => c.charCodeAt(0)),
    "AES-GCM",
    false,
    ["encrypt", "decrypt"],
  );
}

export async function upload(
  file: File,
  email: string,
  status: (label: string) => void,
) {
  if (file.size > PDF_LIMIT_BYTES) throw new RangeError();
  const { genUploader } = await import("uploadthing/client");
  const { id, key } = await libraryRequest({
    action: "prepare",
    email,
    name: file.name,
    bytes: file.size,
  });
  const iv = crypto.getRandomValues(new Uint8Array(12));
  status("Encrypting PDF…");
  const data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await getKey(key),
    await file.arrayBuffer(),
  );
  const encrypted = new File([iv, data], id + ".bin", {
    type: "application/octet-stream",
  });
  status("Starting upload…");
  const [result] = await genUploader<UploadRouter>().uploadFiles("pdf", {
    files: [encrypted],
    input: { id },
    onUploadProgress: ({ progress }) =>
      status(
        progress >= 100
          ? "Saving file details…"
          : `Uploading… ${Math.round(progress)}%`,
      ),
  });
  if (!result.serverData) throw new Error("Upload incomplete");
  return result.serverData;
}

export async function download(
  file: SavedFile,
  status: (label: string) => void,
) {
  if (file.bytes > PDF_LIMIT_BYTES) throw new RangeError();
  const { url, key } = await libraryRequest({
    action: "open",
    id: file.id,
  });
  const response = await fetch(url, { cache: "no-store", credentials: "omit" });
  if (!response.ok) throw new Error("Download unavailable");
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.length !== file.bytes + ENCRYPTION_OVERHEAD)
    throw new Error("Invalid file size");
  status("Decrypting PDF…");
  const data = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: bytes.slice(0, 12) },
    await getKey(key),
    bytes.slice(12),
  );
  const pdf = new File([data], file.name, { type: "application/pdf" });
  if (!(await pdf.slice(0, 1024).text()).includes("%PDF-"))
    throw new Error("Invalid PDF");
  return pdf;
}
