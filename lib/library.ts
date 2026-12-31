export type SavedFile = { id: string; name: string; bytes: number };
export type Library = {
  session: { owner: string; proof: string; expires: number };
  email: string;
  files: SavedFile[];
};

export async function libraryRequest(body: object) {
  const response = await fetch("/api/library", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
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
        scope: "openid email",
        include_granted_scopes: false,
        callback: ({ code }) => (code ? resolve(code) : reject()),
        error_callback: () => reject(),
      })
      .requestCode();
  });
}

import type { UploadRouter } from "../app/api/uploadthing/route";
type Session = Library["session"];
function getKey(key: string) {
  return crypto.subtle.importKey(
    "raw",
    Uint8Array.from(atob(key), (c) => c.charCodeAt(0)),
    "AES-GCM",
    false,
    ["encrypt", "decrypt"],
  );
}

export async function upload(file: File, session: Session) {
  const { genUploader } = await import("uploadthing/client");
  const { id, key } = await libraryRequest({
    action: "prepare",
    session,
    name: file.name,
    bytes: file.size,
  });
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await getKey(key),
    await file.arrayBuffer(),
  );
  const encrypted = new File([iv, data], id + ".bin", {
    type: "application/octet-stream",
  });
  const [result] = await genUploader<UploadRouter>().uploadFiles("pdf", {
    files: [encrypted],
    input: { session, id },
  });
  if (!result.serverData) throw new Error("Upload incomplete");
  return result.serverData;
}

export async function download(file: SavedFile, session: Session) {
  const { url, key } = await libraryRequest({
    action: "open",
    id: file.id,
    session,
  });
  const response = await fetch(url, { cache: "no-store", credentials: "omit" });
  if (!response.ok) throw new Error("Download unavailable");
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.length !== file.bytes + 28) throw new Error("Invalid file size");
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
