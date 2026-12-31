// Only ciphertext goes into Cache Storage. The server authorizes each key request.
const name = "doclens.encrypted-pdfs.v1";
const path = (id: string) => "/__doclens_pdf/" + encodeURIComponent(id);
const limit = 5;

export async function cachedPdf(id: string) {
  try {
    const response = await (await caches.open(name)).match(path(id));
    if (response) return new Uint8Array(await response.arrayBuffer());
  } catch {
    // Private browsing and storage limits can disable caching.
  }
}

export async function cachePdf(id: string, data: Blob | ArrayBuffer) {
  try {
    const cache = await caches.open(name);
    await cache.put(
      path(id),
      new Response(data, {
        headers: { "Content-Type": "application/octet-stream" },
      }),
    );
    const keys = await cache.keys();
    await Promise.all(
      keys
        .slice(0, Math.max(0, keys.length - limit))
        .map((key) => cache.delete(key)),
    );
  } catch {
    // A successful upload or open must not depend on local storage.
  }
}

export async function clearPdfCache(id?: string) {
  try {
    if (id) await (await caches.open(name)).delete(path(id));
    else await caches.delete(name);
  } catch {
    // No decryption keys are persisted with these bytes.
  }
}
