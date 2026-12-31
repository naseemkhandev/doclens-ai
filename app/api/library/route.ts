import { createHmac, timingSafeEqual } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { z } from "zod";

const drive = "https://www.googleapis.com/drive/v3";
const session = z.object({
  owner: z.string().min(1),
  token: z.string().min(1),
  expires: z.number().int(),
  proof: z.string().regex(/^[a-f0-9]{64}$/),
});
const requestSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("connect"), code: z.string().min(1) }),
  z.object({
    action: z.enum(["save", "trash"]),
    session,
    id: z.string().regex(/^[\w-]{1,256}$/),
  }),
]);

function sign(
  { owner, token, expires }: Omit<z.infer<typeof session>, "proof">,
  secret: string,
) {
  return createHmac("sha256", secret)
    .update(JSON.stringify(["doclens-drive", owner, token, expires]))
    .digest("hex");
}

function fail(status: number) {
  return Response.json({ error: status }, { status });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const target = new URL(request.url);
  // Next may construct request.url with the internal server hostname.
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
  if (!client || !secret || !url) return fail(503);
  const result = requestSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!result.success) return fail(400);
  const input = result.data;
  try {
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
      const { access_token: token, expires_in } = await exchange.json();
      const about = await fetch(
        drive + "/about?fields=user(permissionId,emailAddress)",
        {
          headers: { Authorization: "Bearer " + token },
          cache: "no-store",
        },
      );
      if (!about.ok) return fail(401);
      const { user } = await about.json();
      const owner = user.permissionId;
      if (!owner) return fail(401);
      const auth = { owner, token, expires: Date.now() + expires_in * 1000 };
      const files =
        await sql`SELECT drive_id AS id, name, bytes FROM doclens_files
        WHERE owner_id = ${owner} ORDER BY saved_at DESC`;
      return Response.json(
        {
          session: { ...auth, proof: sign(auth, secret) },
          email: user.emailAddress,
          files,
        },
        { headers: { "Cache-Control": "private, no-store" } },
      );
    }

    const { session: auth, id } = input;
    const { owner, token, expires, proof } = auth;
    if (
      expires <= Date.now() ||
      !timingSafeEqual(Buffer.from(proof), Buffer.from(sign(auth, secret)))
    )
      return fail(401);
    const headers = {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    };
    const endpoint = drive + "/files/" + id;
    if (input.action === "trash") {
      const rows =
        await sql`SELECT 1 FROM doclens_files WHERE owner_id = ${owner} AND drive_id = ${id}`;
      if (!rows.length) return fail(404);
      const response = await fetch(endpoint, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ trashed: true }),
      });
      if (!response.ok && response.status !== 404) return fail(response.status);
      await sql`DELETE FROM doclens_files WHERE owner_id = ${owner} AND drive_id = ${id}`;
      return Response.json({ id });
    }
    const metadata = await fetch(
      endpoint + "?fields=name,size,mimeType,trashed,ownedByMe,appProperties",
      { headers, cache: "no-store" },
    );
    if (!metadata.ok) return fail(metadata.status);
    const file = await metadata.json();
    const bytes = Number(file.size);
    if (
      !file.ownedByMe ||
      file.trashed ||
      file.appProperties?.doclens !== "pdf" ||
      file.mimeType !== "application/pdf" ||
      !file.name ||
      file.name.length > 512 ||
      !Number.isInteger(bytes) ||
      bytes < 5 ||
      bytes > 20 * 1024 * 1024
    )
      return fail(422);
    await sql`INSERT INTO doclens_files (owner_id, drive_id, name, bytes)
      VALUES (${owner}, ${id}, ${file.name}, ${bytes})
      ON CONFLICT (owner_id, drive_id) DO UPDATE SET name = excluded.name, bytes = excluded.bytes`;
    return Response.json({ id, name: file.name, bytes });
  } catch {
    return fail(502);
  }
}
