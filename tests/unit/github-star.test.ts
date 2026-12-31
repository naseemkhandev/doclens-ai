import { afterEach, expect, test, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET, POST } from "../../app/api/github/star/route";

const origin = "https://example.org";
const url = origin + "/api/github/star";
const repository = "https://github.com/naseemkhandev/doclens-ai";
function start() {
  vi.stubEnv("GITHUB_STAR_ORIGIN", origin);
  vi.stubEnv("GITHUB_STAR_CLIENT_ID", "test-id");
  vi.stubEnv("GITHUB_STAR_CLIENT_SECRET", "test-secret");
  const response = POST(
    new NextRequest(url, { method: "POST", headers: { origin } }),
  );
  const auth = new URL(response.headers.get("location")!);
  expect(auth.origin).toBe("https://github.com");
  expect(auth.searchParams.get("code_challenge_method")).toBe("S256");
  expect(auth.toString()).not.toContain("test-secret");
  const cookie = response.headers.get("set-cookie")!.split(";")[0];
  return { cookie, state: auth.searchParams.get("state")! };
}
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
test("without credentials the button opens the public repository", () => {
  vi.stubEnv("GITHUB_STAR_CLIENT_ID", "");
  expect(
    POST(new NextRequest(url, { method: "POST" })).headers.get("location"),
  ).toBe(repository);
});
test("only authorized callbacks star the fixed DocLens repo", async () => {
  const { cookie, state } = start();
  const mock = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ access_token: "test-token" }))
    .mockResolvedValueOnce(new Response(null, { status: 204 }));
  vi.stubGlobal("fetch", mock);
  const result = await GET(
    new NextRequest(url + "?code=fixture&state=" + state, {
      headers: { cookie },
    }),
  );
  expect(mock).toHaveBeenCalledTimes(2);
  expect(mock).toHaveBeenLastCalledWith(
    "https://api.github.com/user/starred/naseemkhandev/doclens-ai",
    expect.objectContaining({
      method: "PUT",
      headers: expect.objectContaining({ Authorization: "Bearer test-token" }),
    }),
  );
  expect(result.headers.get("location")).toBe(repository);
  expect(result.headers.get("set-cookie")).toContain("Max-Age=0");
});
test("reject unrelated origins, mismatched state and authorization denial", async () => {
  const { cookie, state } = start();
  const mock = vi.fn();
  vi.stubGlobal("fetch", mock);
  expect(
    POST(
      new NextRequest(url, {
        method: "POST",
        headers: { origin: "https://example.net" },
      }),
    ).status,
  ).toBe(403);
  await GET(
    new NextRequest(url + "?code=fixture&state=other", { headers: { cookie } }),
  );
  await GET(
    new NextRequest(url + "?error=access_denied&state=" + state, {
      headers: { cookie },
    }),
  );
  expect(mock).not.toHaveBeenCalled();
});
