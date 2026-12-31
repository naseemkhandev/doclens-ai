import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

const repo = "naseemkhandev/doclens-ai";
const cookie = "doclens-star";
const path = "/api/github/star";

function config() {
  const {
    GITHUB_STAR_CLIENT_ID: clientId,
    GITHUB_STAR_CLIENT_SECRET: clientSecret,
    GITHUB_STAR_ORIGIN: origin,
  } = process.env;
  if (!clientId || !clientSecret || !origin) return;
  return { clientId, clientSecret, origin, redirectUri: origin + path };
}

function redirect(url: string | URL) {
  return NextResponse.redirect(url, {
    status: 303,
    headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });
}

function repository() {
  return redirect("https://github.com/" + repo);
}

// Only a deliberate, same-origin form submission can start authorization.
export function POST(request: NextRequest) {
  const app = config();
  if (!app) return repository();
  if (request.headers.get("origin") !== app.origin)
    return new Response(null, { status: 403 });
  const state = randomBytes(32).toString("base64url");
  const verifier = randomBytes(32).toString("base64url");
  const auth = new URL("https://github.com/login/oauth/authorize");
  auth.search = new URLSearchParams({
    client_id: app.clientId,
    redirect_uri: app.redirectUri,
    state,
    code_challenge_method: "S256",
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
  }).toString();
  const response = redirect(auth);
  response.cookies.set(cookie, state + "." + verifier, {
    path,
    maxAge: 600,
    httpOnly: true,
    sameSite: "lax",
    secure: app.origin.startsWith("https:"),
  });
  return response;
}

export async function GET(request: NextRequest) {
  const app = config();
  const params = request.nextUrl.searchParams;
  const code = params.get("code");
  const [state, verifier] = request.cookies.get(cookie)?.value.split(".") ?? [];
  if (!app || !state || !verifier || state !== params.get("state"))
    return repository();
  const response = repository();
  response.cookies.set(cookie, "", { path, maxAge: 0 });
  if (!code || params.has("error")) return response;

  try {
    const tokenResponse = await fetch(
      "https://github.com/login/oauth/access_token",
      {
        method: "POST",
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(10000),
        headers: { Accept: "application/json" },
        body: new URLSearchParams({
          client_id: app.clientId,
          client_secret: app.clientSecret,
          redirect_uri: app.redirectUri,
          code,
          code_verifier: verifier,
        }),
      },
    );
    if (!tokenResponse.ok) return response;
    const { access_token: token } = await tokenResponse.json();
    if (typeof token !== "string" || !token) return response;
    const star = await fetch("https://api.github.com/user/starred/" + repo, {
      method: "PUT",
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
      headers: {
        Authorization: "Bearer " + token,
        Accept: "application/vnd.github+json",
        "User-Agent": "DocLens-AI",
        "Content-Length": "0",
      },
    });
    if (star.status !== 204)
      console.warn("GitHub star request failed", star.status);
  } catch {
    // The repository's own Star control remains available if GitHub is unreachable.
    console.warn("GitHub star request unavailable");
  }
  return response;
}
