import { Client, neon } from "@neondatabase/serverless";
import { UTApi } from "uploadthing/server";
import { ENCRYPTION_OVERHEAD } from "./pdf-limit";

const FREE_BYTES = 2 * 1024 ** 3;

// Never run destructive cleanup on ambiguous usage data or a different plan.
async function deficit(api: UTApi, required: number) {
  const usage = await api.getUsageInfo().catch(() => null);
  if (!usage) return null;
  const { totalBytes, appTotalBytes, limitBytes } = usage;
  if (
    ![totalBytes, appTotalBytes, limitBytes].every(
      (n) => Number.isSafeInteger(n) && n >= 0,
    ) ||
    appTotalBytes > totalBytes ||
    (totalBytes + limitBytes !== FREE_BYTES &&
      totalBytes - appTotalBytes + limitBytes !== FREE_BYTES &&
      limitBytes !== FREE_BYTES)
  )
    return null;
  const missing = Math.max(0, totalBytes + required - FREE_BYTES);
  return { missing, appTotalBytes };
}

export async function hasUploadSpace(bytes: number) {
  const api = new UTApi();
  const required = bytes + ENCRYPTION_OVERHEAD;
  // Let UploadThing handle ordinary uploads if metering is unavailable.
  if (!(await deficit(api, required))?.missing) return true;

  const url = process.env.DATABASE_URL!;
  const lock = new Client({ connectionString: url });
  await lock.connect();
  try {
    await lock.query("BEGIN");
    await lock.query("SET LOCAL lock_timeout = '10s'");
    await lock.query(
      "SELECT pg_advisory_xact_lock(hashtext('doclens:storage-reset'))",
    );
    const confirmed = await deficit(api, required);
    if (!confirmed) return false;
    const { missing, appTotalBytes } = confirmed;
    if (!missing) return true;

    // Snapshot completed DocLens copies only. Pending uploads and other apps
    // sharing the same provider account must survive a reset.
    const sql = neon(url);
    const copies =
      await sql`SELECT file_key, bytes FROM doclens_uploads WHERE file_key IS NOT NULL`;
    const reclaimable = copies.reduce(
      (sum, copy) => sum + copy.bytes + ENCRYPTION_OVERHEAD,
      0,
    );
    if (reclaimable < missing || reclaimable > appTotalBytes) return false;

    for (let offset = 0; offset < copies.length; offset += 100) {
      const keys = copies
        .slice(offset, offset + 100)
        .map((row) => row.file_key);
      const result = await api.deleteFiles(keys);
      if (!result.success || result.deletedCount !== keys.length) return false;
      // Commit each confirmed batch independently of the lock transaction.
      await sql`DELETE FROM doclens_uploads WHERE file_key = ANY(${keys}::text[])`;
    }
    // Give provider metering a short window to reflect the deletion.
    for (const delay of [0, 350, 900]) {
      if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
      if (!(await deficit(api, required))?.missing) return true;
    }
    return false;
  } finally {
    try {
      await lock.query("ROLLBACK");
    } finally {
      await lock.end();
    }
  }
}
