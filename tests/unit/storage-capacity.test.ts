import { beforeEach, expect, test, vi } from "vitest";
import { hasUploadSpace } from "../../lib/storage-capacity";

const mocks = vi.hoisted(() => ({
  usage: vi.fn(),
  remove: vi.fn(),
  sql: vi.fn(),
  query: vi.fn(),
  end: vi.fn(),
}));
vi.mock("uploadthing/server", () => ({
  UTApi: class {
    getUsageInfo = mocks.usage;
    deleteFiles = mocks.remove;
  },
}));
vi.mock("@neondatabase/serverless", () => ({
  neon: () => mocks.sql,
  Client: class {
    connect = vi.fn();
    query = mocks.query;
    end = mocks.end;
  },
}));

const quota = 2 * 1024 ** 3;
const usage = (free: number) => ({
  totalBytes: quota - free,
  appTotalBytes: quota - free - 100,
  limitBytes: free,
});
beforeEach(() => {
  vi.resetAllMocks();
  mocks.usage.mockResolvedValue(usage(0));
  mocks.sql.mockResolvedValue([
    { file_key: "a", bytes: 300 },
    { file_key: "b", bytes: 500 },
  ]);
  mocks.remove.mockResolvedValue({ success: true, deletedCount: 2 });
});

test("exactly enough space including encryption leaves every file alone", async () => {
  mocks.usage.mockResolvedValue(usage(128));
  expect(await hasUploadSpace(100)).toBe(true);
  expect(mocks.query).not.toHaveBeenCalled();
  expect(mocks.remove).not.toHaveBeenCalled();
});
test("full quota resets completed DocLens keys across owners and resumes upload", async () => {
  mocks.usage
    .mockResolvedValueOnce(usage(127))
    .mockResolvedValueOnce(usage(127))
    .mockResolvedValueOnce(usage(800));
  expect(await hasUploadSpace(100)).toBe(true);
  expect(mocks.query).toHaveBeenCalledWith(
    expect.stringContaining("pg_advisory_xact_lock"),
  );
  expect(mocks.sql.mock.calls[0][0][0]).toContain("WHERE file_key IS NOT NULL");
  expect(mocks.remove).toHaveBeenCalledExactlyOnceWith(["a", "b"]);
  expect(mocks.sql.mock.calls[1][1]).toEqual(["a", "b"]);
  expect(mocks.end).toHaveBeenCalledOnce();
});
test("a concurrent reset that freed space prevents another deletion", async () => {
  mocks.usage.mockResolvedValueOnce(usage(0)).mockResolvedValueOnce(usage(800));
  expect(await hasUploadSpace(100)).toBe(true);
  expect(mocks.remove).not.toHaveBeenCalled();
});
test("an outage, invalid usage or a different plan never triggers deletion", async () => {
  mocks.usage.mockRejectedValueOnce(new Error()).mockResolvedValueOnce({
    totalBytes: quota,
    limitBytes: 100 * quota,
    appTotalBytes: quota,
  });
  await hasUploadSpace(100);
  await hasUploadSpace(100);
  expect(mocks.remove).not.toHaveBeenCalled();
});
test("insufficient reclaimable storage preserves existing files", async () => {
  expect(await hasUploadSpace(5000)).toBe(false);
  expect(mocks.remove).not.toHaveBeenCalled();
});
test("unconfirmed provider deletion preserves metadata and releases the lock", async () => {
  mocks.remove.mockResolvedValue({ success: false, deletedCount: 0 });
  expect(await hasUploadSpace(100)).toBe(false);
  expect(mocks.sql).toHaveBeenCalledOnce();
  expect(mocks.end).toHaveBeenCalledOnce();
});

test("usage inconsistent with the database cannot wipe saved copies", async () => {
  mocks.usage.mockResolvedValue({ ...usage(0), appTotalBytes: 0 });
  expect(await hasUploadSpace(100)).toBe(false);
  expect(mocks.remove).not.toHaveBeenCalled();
});

test("large resets commit only the batches confirmed by storage", async () => {
  const copies = Array.from({ length: 101 }, (_, i) => ({
    file_key: String(i),
    bytes: 100,
  }));
  mocks.sql.mockResolvedValueOnce(copies);
  mocks.remove
    .mockResolvedValueOnce({ success: true, deletedCount: 100 })
    .mockResolvedValueOnce({ success: false, deletedCount: 0 });
  expect(await hasUploadSpace(100)).toBe(false);
  expect(mocks.remove.mock.calls[0][0]).toHaveLength(100);
  expect(mocks.remove.mock.calls[1][0]).toEqual(["100"]);
  expect(mocks.sql).toHaveBeenCalledTimes(2);
  expect(mocks.sql.mock.calls[1][1]).not.toContain("100");
});
