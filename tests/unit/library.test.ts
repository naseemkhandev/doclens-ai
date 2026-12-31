import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { POST } from "../../app/api/library/route";

const sql = vi.hoisted(() => vi.fn());
vi.mock("@neondatabase/serverless", () => ({ neon: () => sql }));
const remove = vi.hoisted(() => vi.fn());
vi.mock("uploadthing/server", () => ({
  UTApi: class {
    deleteFiles = remove;
  },
}));
const id = "24a652d0-8917-43a3-afe6-953912345678";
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
  vi.stubEnv("UPLOADTHING_TOKEN", "test");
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
    .mockResolvedValueOnce(
      Response.json({
        sub: "owner",
        email: "test@example.org",
        email_verified: true,
      }),
    );
  const response = await request({ action: "connect", code: "code" });
  expect(response.status).toBe(200);
  expect(sql.mock.calls[0].slice(1)).toEqual(["owner"]);
  return (await response.json()).session;
}
test("rejects other origins and forged owners before accessing files", async () => {
  expect((await request({}, "https://other.example")).status).toBe(403);
  const session = await connect();
  session.owner = "another";
  expect((await request({ action: "open", session, id })).status).toBe(401);
  expect(provider).toHaveBeenCalledTimes(2);
});
test("prepares an encryption key only for PDFs within the size limit", async () => {
  const session = await connect();
  expect(session).not.toHaveProperty("token");
  const body = {
    action: "prepare",
    session,
    name: "book.pdf",
    bytes: 20971521,
  };
  expect((await request(body)).status).toBe(400);
  sql.mockResolvedValue([{ id }]);
  const response = await request({ ...body, bytes: 512 });
  expect(response.status).toBe(200);
  expect(Buffer.from((await response.json()).key, "base64")).toHaveLength(32);
});
test("restricts access and deletion to owned files and retains records on provider failure", async () => {
  const session = await connect();
  const body = { action: "delete", session, id };
  expect((await request({ ...body, action: "open" })).status).toBe(404);
  expect((await request(body)).status).toBe(404);
  expect(remove).not.toHaveBeenCalled();
  sql.mockResolvedValue([{ file_key: "owned" }]);
  remove.mockResolvedValueOnce({ success: false });
  expect((await request(body)).status).toBe(502);
  expect(sql).toHaveBeenCalledTimes(4);
  remove.mockResolvedValueOnce({ success: true });
  expect((await request(body)).status).toBe(200);
  expect(remove).toHaveBeenCalledWith("owned");
  expect(sql.mock.calls[5].slice(1)).toEqual(["owner", id]);
});
