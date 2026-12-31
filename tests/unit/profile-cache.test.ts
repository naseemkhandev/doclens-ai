import { afterEach, expect, test, vi } from "vitest";
import { cacheInitial, profileKey, readInitial } from "../../lib/profile-cache";

afterEach(() => vi.unstubAllGlobals());

test("the profile cache retains only a short-lived initial", () => {
  const storage = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key),
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  });
  const expiresAt = Date.now() + 60000;
  cacheInitial("reader@example.org", expiresAt);
  expect(storage.get(profileKey)).toBe(
    JSON.stringify({ initial: "R", expiresAt }),
  );
  expect(readInitial()).toBe("R");
  cacheInitial("");
  expect(storage.size).toBe(0);
  for (const raw of [
    "invalid",
    JSON.stringify({ initial: "R", expiresAt: 1 }),
    JSON.stringify({ initial: "name", expiresAt }),
  ]) {
    storage.set(profileKey, raw);
    expect(readInitial()).toBe("");
    expect(storage.size).toBe(0);
  }
});

test("blocked storage leaves the account usable without a cache", () => {
  vi.stubGlobal("localStorage", undefined);
  cacheInitial("Reader", Date.now() + 60000);
  expect(readInitial()).toBe("");
});
