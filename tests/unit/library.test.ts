import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { POST } from "../../app/api/library/route";

const sql = vi.hoisted(() => Object.assign(vi.fn(), { transaction: vi.fn() }));
vi.mock("@neondatabase/serverless", () => ({ neon: () => sql }));
const usage = vi.hoisted(() => vi.fn());
const remove = vi.hoisted(() => vi.fn());
vi.mock("uploadthing/server", () => ({
  UTApi: class {
    getUsageInfo = usage;
    deleteFiles = remove;
  },
}));
const id = "24a652d0-8917-43a3-afe6-953912345678";
const provider = vi.fn();
const origin = "https://doclens.example";
let cookie = "";
function request(body: object, source = origin) {
  return POST(
    new NextRequest(origin + "/api/library", {
      method: "POST",
      headers: { cookie, origin: source, "content-type": "application/json" },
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
  usage.mockResolvedValue({
    totalBytes: 2147483648 - 20971548,
    appTotalBytes: 0,
    limitBytes: 20971548,
  });
  cookie = "";
  sql.mockImplementation((parts: TemplateStringsArray) =>
    parts[0].includes("INSERT INTO doclens_profiles")
      ? [
          {
            google_name: "Reader",
            picture: "https://lh3.googleusercontent.com/photo",
          },
        ]
      : parts[0].includes("SELECT owner_id")
        ? [{ owner_id: "owner", email: "test@example.org" }]
        : [],
  );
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
        name: "Reader",
        picture: "https://lh3.googleusercontent.com/photo",
        email: "test@example.org",
        email_verified: true,
      }),
    );
  const response = await request({ action: "connect", code: "code" });
  expect(response.status).toBe(200);
  const header = response.headers.get("set-cookie")!;
  expect(header).toContain("HttpOnly");
  expect(header).toMatch(/SameSite=lax/i);
  cookie = header.split(";")[0];
  expect(await response.json()).toMatchObject({
    email: "test@example.org",
    googleName: "Reader",
    picture: "https://lh3.googleusercontent.com/photo",
  });
}
test("guests can check their status but cannot access cloud records", async () => {
  expect(await (await request({ action: "session" })).json()).toEqual({
    email: null,
  });
  expect((await request({}, "https://other.example")).status).toBe(403);
  for (const action of ["open", "delete", "list", "prepare"]) {
    expect(
      (
        await request({
          action,
          id,
          name: "test.pdf",
          email: "test@example.org",
          bytes: 500,
          session: { owner: "other" },
        })
      ).status,
    ).toBe(401);
  }
  expect(sql).not.toHaveBeenCalled();
});
test("restores an account from a cookie and revokes it on logout", async () => {
  await connect();
  expect(await (await request({ action: "session" })).json()).toMatchObject({
    email: "test@example.org",
  });
  const result = await request({ action: "logout" });
  expect(result.headers.get("set-cookie")).toContain("Max-Age=0");
  const lookup = sql.mock.calls.at(-2)![1];
  expect(sql.mock.calls.at(-1)![1]).toBe(lookup);
  expect(lookup).not.toBe(cookie.split("=")[1]);
  sql.mockResolvedValue([]);
  expect((await request({ action: "list" })).status).toBe(401);
});
test("enforces the PDF boundary before preparing encryption keys", async () => {
  await connect();
  const body = {
    action: "prepare",
    name: "book.pdf",
    email: "test@example.org",
    bytes: 20971521,
  };
  expect((await request(body)).status).toBe(400);
  expect(
    (await request({ ...body, bytes: 100, email: "other@example.org" })).status,
  ).toBe(401);
  sql
    .mockResolvedValueOnce([{ owner_id: "owner", email: body.email }])
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([{ id }]);
  const response = await request({ ...body, bytes: 20971520 });
  expect(response.status).toBe(200);
  expect(Buffer.from((await response.json()).key, "base64")).toHaveLength(32);
});
test("checks ownership before deletion and retains the row on storage failure", async () => {
  await connect();
  const body = { action: "delete", id };
  expect((await request({ ...body, action: "open" })).status).toBe(404);
  expect((await request(body)).status).toBe(404);
  expect(remove).not.toHaveBeenCalled();
  sql.mockImplementation((parts: TemplateStringsArray) =>
    parts[0].includes("SELECT owner_id")
      ? [{ owner_id: "owner" }]
      : [{ file_key: "owned" }],
  );
  remove.mockResolvedValueOnce({ success: false });
  expect((await request(body)).status).toBe(502);
  expect(sql.mock.calls.at(-1)?.[0][0]).toContain("SELECT file_key");
  remove.mockResolvedValueOnce({ success: true });
  expect((await request(body)).status).toBe(200);
  expect(remove).toHaveBeenCalledWith("owned");
  expect(sql.mock.calls.at(-1)?.slice(1)).toEqual(["owner", id]);
});

test("profile updates use the signed-in owner and validate preferences", async () => {
  const body = {
    action: "profile",
    email: "test@example.org",
    displayName: "  New name  ",
    showPhoto: false,
    owner_id: "other",
  };
  expect((await request(body)).status).toBe(401);
  await connect();
  expect((await request({ ...body, email: "other@example.org" })).status).toBe(
    401,
  );
  expect((await request({ ...body, displayName: "A".repeat(61) })).status).toBe(
    400,
  );
  expect((await request(body)).status).toBe(200);
  expect(sql.mock.calls.at(-1)?.slice(1)).toEqual(["owner", "New name", false]);
});
