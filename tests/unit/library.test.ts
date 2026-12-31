import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { POST } from "../../app/api/library/route";

const sql = vi.hoisted(() => vi.fn());
vi.mock("@neondatabase/serverless", () => ({ neon: () => sql }));
const provider = vi.fn();
const origin = "https://doclens.example";
function request(body: object, source = origin) {
  return POST(
    new Request(origin + "/api/library", {
      method: "POST",
      headers: { origin: source, "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
  );
}
beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_GOOGLE_CLIENT_ID", "client");
  vi.stubEnv("GOOGLE_CLIENT_SECRET", "secret");
  vi.stubEnv("DATABASE_URL", "postgres://test");
  vi.stubGlobal("fetch", provider);
  sql.mockResolvedValue([]);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});
async function connect() {
  provider
    .mockResolvedValueOnce(
      Response.json({ access_token: "token", expires_in: 3600 }),
    )
    .mockResolvedValueOnce(Response.json({ user: { permissionId: "owner" } }));
  const response = await request({ action: "connect", code: "code" });
  expect(response.status).toBe(200);
  expect(sql.mock.calls[0].slice(1)).toEqual(["owner"]);
  return (await response.json()).session;
}
test("rejects other origins and forged owners before accessing files", async () => {
  expect((await request({}, "https://other.example")).status).toBe(403);
  const session = await connect();
  session.owner = "another";
  expect((await request({ action: "save", session, id: "file" })).status).toBe(
    401,
  );
  expect(provider).toHaveBeenCalledTimes(2);
});
test("indexes only owned Drive PDFs within the size limit", async () => {
  const session = await connect();
  const file = {
    name: "book.pdf",
    ownedByMe: true,
    appProperties: { doclens: "pdf" },
    mimeType: "application/pdf",
    size: "500",
  };
  for (const patch of [
    { ownedByMe: false },
    { size: "20971521" },
    { trashed: true },
    { mimeType: "text/html" },
  ]) {
    provider.mockResolvedValueOnce(Response.json({ ...file, ...patch }));
    expect(
      (await request({ action: "save", session, id: "file" })).status,
    ).toBe(422);
  }
  expect(sql).toHaveBeenCalledTimes(1);
  provider.mockResolvedValueOnce(Response.json(file));
  expect((await request({ action: "save", session, id: "file" })).status).toBe(
    200,
  );
  expect(sql.mock.calls[1].slice(1)).toEqual([
    "owner",
    "file",
    "book.pdf",
    500,
  ]);
});
test("only trashes indexed files and retains the row on Drive failure", async () => {
  const session = await connect();
  const body = { action: "trash", session, id: "file" };
  expect((await request(body)).status).toBe(404);
  expect(provider).toHaveBeenCalledTimes(2);
  sql.mockResolvedValue([{ id: "file" }]);
  provider.mockResolvedValueOnce(new Response(null, { status: 403 }));
  expect((await request(body)).status).toBe(403);
  expect(sql).toHaveBeenCalledTimes(3);
  provider.mockResolvedValueOnce(Response.json({ trashed: true }));
  expect((await request(body)).status).toBe(200);
  expect(sql.mock.calls[4].slice(1)).toEqual(["owner", "file"]);
});
