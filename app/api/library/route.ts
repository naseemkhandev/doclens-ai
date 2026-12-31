import { randomBytes } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { UTApi } from "uploadthing/server";
import { z } from "zod";
import { NextResponse, type NextRequest } from "next/server";
import {
  currentAccount,
  startSession,
  endSession,
} from "../../../lib/library-server";
import { hasUploadSpace } from "../../../lib/storage-capacity";
import { PDF_LIMIT_BYTES } from "../../../lib/pdf-limit";

const requestSchema = z.discriminatedUnion("action", [
  z.object({ action: z.enum(["session", "logout", "list"]) }),
  z.object({
    action: z.literal("profile"),
    email: z.string().min(1),
    displayName: z.string().trim().max(60),
    showPhoto: z.boolean(),
  }),
  z.object({ action: z.literal("connect"), code: z.string().min(1) }),
  z.object({
    action: z.literal("prepare"),
    email: z.string().min(1),
    name: z.string().min(1).max(512),
    bytes: z.number().int().min(5).max(PDF_LIMIT_BYTES),
  }),
  z.object({
    action: z.enum(["open", "delete"]),
    id: z.uuid(),
  }),
]);

function accountView(email: string, row: Record<string, unknown>) {
  return {
    email,
    googleName: row.google_name ?? "",
    picture: row.picture ?? null,
    displayName: row.display_name ?? "",
    showPhoto: row.show_photo ?? true,
  };
}

function fail(status: number) {
  return NextResponse.json({ error: status }, { status });
}
function respond(data: unknown) {
  return NextResponse.json(data, {
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const target = new URL(request.url);
  const host = request.headers.get("host") ?? target.host;
  if (
    !origin ||
    origin !== target.protocol + "//" + host ||
    request.headers.get("content-type") !== "application/json"
  )
    return fail(403);
  const client = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const secret = process.env.GOOGLE_CLIENT_SECRET;
  const url = process.env.DATABASE_URL;

  const result = requestSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!result.success) return fail(400);
  const input = result.data;
  try {
    if (input.action === "logout") {
      const response = respond({ email: null });
      await endSession(request, response);
      return response;
    }
    if (input.action === "session") {
      const account = await currentAccount(request);
      return respond(
        account
          ? {
              ...accountView(account.email, account),
              expiresAt: new Date(account.expires_at).getTime(),
            }
          : { email: null },
      );
    }
    if (!client || !secret || !url) return fail(503);
    const sql = neon(url);
    if (input.action === "connect") {
      const exchange = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        body: new URLSearchParams({
          client_id: client,
          client_secret: secret,
          code: input.code,
          grant_type: "authorization_code",
          redirect_uri: origin,
        }),
      });
      if (!exchange.ok) return fail(401);
      const { access_token } = await exchange.json();
      const profile = await fetch(
        "https://openidconnect.googleapis.com/v1/userinfo",
        {
          headers: { Authorization: "Bearer " + access_token },
          cache: "no-store",
        },
      );
      if (!profile.ok) return fail(401);
      const {
        sub: owner,
        email,
        email_verified,
        name,
        picture,
      } = await profile.json();
      if (!owner || !email_verified || !email) return fail(401);
      const photo =
        typeof picture === "string" &&
        /^https:\/\/[a-z0-9-]+\.googleusercontent\.com\//i.test(picture)
          ? picture
          : null;
      const [row] =
        await sql`INSERT INTO doclens_profiles(owner_id,google_name,picture)
        VALUES(${owner},${typeof name === "string" ? name : null},${photo})
        ON CONFLICT(owner_id) DO UPDATE SET google_name=EXCLUDED.google_name,picture=EXCLUDED.picture
        RETURNING google_name,picture,display_name,show_photo`;
      const response = respond(accountView(email, row));
      await startSession(request, response, owner, email);
      return response;
    }
    const account = await currentAccount(request);
    if (!account) return fail(401);
    const owner = account.owner_id;
    if (input.action === "profile") {
      if (input.email !== account.email) return fail(401);
      const [row] =
        await sql`INSERT INTO doclens_profiles(owner_id,display_name,show_photo)
        VALUES(${owner},${input.displayName},${input.showPhoto})
        ON CONFLICT(owner_id) DO UPDATE SET display_name=EXCLUDED.display_name,show_photo=EXCLUDED.show_photo
        RETURNING google_name,picture,display_name,show_photo`;
      return respond(accountView(account.email, row));
    }
    if (input.action === "list") {
      const files =
        await sql`SELECT id,name,bytes FROM doclens_uploads WHERE owner_id=${owner} AND file_key IS NOT NULL ORDER BY saved_at DESC`;
      return respond({ files });
    }
    if (!process.env.UPLOADTHING_TOKEN) return fail(503);
    if (input.action === "prepare") {
      // Another tab may have switched the session since this file was picked.
      if (input.email !== account.email) return fail(401);
      if (!(await hasUploadSpace(input.bytes))) return fail(507);
      const key = randomBytes(32).toString("base64");
      await sql`DELETE FROM doclens_uploads WHERE file_key IS NULL AND saved_at < now()-interval '1 day'`;
      const [row] =
        await sql`INSERT INTO doclens_uploads(owner_id,name,bytes,encryption_key) VALUES(${owner},${input.name},${input.bytes},${key}) RETURNING id`;
      return respond({ id: row.id, key });
    }
    if (!("id" in input)) return fail(400);
    const [file] =
      await sql`SELECT file_key,file_url,encryption_key FROM doclens_uploads WHERE owner_id=${owner} AND id=${input.id} AND file_key IS NOT NULL`;
    if (!file) return fail(404);
    if (input.action === "open")
      return respond({ key: file.encryption_key, url: file.file_url });
    const removed = await new UTApi().deleteFiles(file.file_key);
    if (!removed.success) return fail(502);
    await sql`DELETE FROM doclens_uploads WHERE owner_id=${owner} AND id=${input.id}`;
    return respond({ id: input.id });
  } catch {
    return fail(502);
  }
}
