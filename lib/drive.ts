export type SavedFile = { id: string; name: string; bytes: number };
export type Library = {
  session: { token: string; owner: string; proof: string; expires: number };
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
        scope: "https://www.googleapis.com/auth/drive.file",
        include_granted_scopes: false,
        callback: ({ code }) => (code ? resolve(code) : reject()),
        error_callback: () => reject(),
      })
      .requestCode();
  });
}

export async function upload(file: File, token: string): Promise<string> {
  const start = await fetch(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id",
    {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
        "X-Upload-Content-Type": "application/pdf",
        "X-Upload-Content-Length": String(file.size),
      },
      body: JSON.stringify({
        name: file.name,
        mimeType: "application/pdf",
        appProperties: { doclens: "pdf" },
      }),
    },
  );
  const location = start.headers.get("location");
  if (
    !start.ok ||
    !location ||
    new URL(location).origin !== "https://www.googleapis.com"
  )
    throw new Error("Upload unavailable");
  const result = await fetch(location, {
    method: "PUT",
    headers: { "Content-Type": "application/pdf" },
    body: file,
  });
  if (!result.ok) throw new Error("Upload failed");
  return (await result.json()).id;
}

export async function download(file: SavedFile, token: string) {
  const response = await fetch(
    "https://www.googleapis.com/drive/v3/files/" + file.id + "?alt=media",
    {
      headers: { Authorization: "Bearer " + token, Range: "bytes=0-20971520" },
      cache: "no-store",
    },
  );
  if (!response.ok || Number(response.headers.get("content-length")) > 20971520)
    throw new Error("Download unavailable");
  const blob = await response.blob();
  if (
    blob.size !== file.bytes ||
    !(await blob.slice(0, 1024).text()).includes("%PDF-")
  )
    throw new Error("PDF changed");
  return new File([blob], file.name, { type: "application/pdf" });
}
