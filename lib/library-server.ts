import { createHash, randomBytes } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import type { NextRequest, NextResponse } from "next/server";

const name = "doclens_session";
const lifetime = 7 * 24 * 60 * 60;

function hash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function setCookie(response: NextResponse, token: string) {
  response.cookies.set(name, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api",
    maxAge: token ? lifetime : 0,
  });
}

export async function currentAccount(request: NextRequest) {
  const token = request.cookies.get(name)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const sql = neon(process.env.DATABASE_URL!);
  const [account] =
    await sql`SELECT owner_id, email, expires_at, google_name, picture, display_name, show_photo
    FROM doclens_sessions LEFT JOIN doclens_profiles USING (owner_id)
    WHERE token_hash=${hash(token)} AND expires_at > now()`;
  return account ?? null;
}

export async function startSession(
  request: NextRequest,
  response: NextResponse,
  owner: string,
  email: string,
) {
  const sql = neon(process.env.DATABASE_URL!);
  const token = randomBytes(32).toString("hex");
  const old = request.cookies.get(name)?.value;
  await sql.transaction([
    sql`DELETE FROM doclens_sessions WHERE expires_at <= now() OR token_hash=${old ? hash(old) : null}`,
    sql`INSERT INTO doclens_sessions(token_hash,owner_id,email) VALUES(${hash(token)},${owner},${email})`,
  ]);
  setCookie(response, token);
}

export async function endSession(request: NextRequest, response: NextResponse) {
  const token = request.cookies.get(name)?.value;
  if (token) {
    const sql = neon(process.env.DATABASE_URL!);
    await sql`DELETE FROM doclens_sessions WHERE token_hash=${hash(token)}`;
  }
  setCookie(response, "");
}
