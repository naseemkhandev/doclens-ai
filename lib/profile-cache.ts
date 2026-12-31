export const profileKey = "doclens.profile.v1";
const week = 7 * 86400000;

function valid(initial: unknown, expiresAt: number) {
  const now = Date.now();
  return (
    typeof initial === "string" &&
    /^[\p{L}\p{N}]$/u.test(initial) &&
    Number.isFinite(expiresAt) &&
    expiresAt > now &&
    expiresAt <= now + week
  );
}

export function readInitial() {
  try {
    const raw = localStorage.getItem(profileKey);
    if (!raw) return "";
    const { initial, expiresAt } = JSON.parse(raw);
    if (valid(initial, expiresAt)) return initial;
    localStorage.removeItem(profileKey);
  } catch {
    // Storage may be blocked or contain invalid JSON.
    try {
      localStorage.removeItem(profileKey);
    } catch {}
  }
  return "";
}

export function cacheInitial(name: string, expiresAt?: number) {
  try {
    const initial = Array.from(name.toUpperCase())[0];
    if (!expiresAt || !valid(initial, expiresAt))
      localStorage.removeItem(profileKey);
    else
      localStorage.setItem(profileKey, JSON.stringify({ initial, expiresAt }));
  } catch {
    // Account access works without browser storage.
  }
}
