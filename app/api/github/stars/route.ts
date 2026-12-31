import { connection } from "next/server";

export async function GET() {
  await connection();
  try {
    const response = await fetch(
      "https://api.github.com/repos/naseemkhandev/doclens-ai",
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "DocLens-AI",
        },
        signal: AbortSignal.timeout(3500),
      },
    );
    if (response.ok) {
      const { stargazers_count: stars } = await response.json();
      if (Number.isSafeInteger(stars) && stars >= 0) {
        return Response.json(
          { stars },
          {
            headers: {
              "Cache-Control":
                "public, max-age=60, s-maxage=300, stale-while-revalidate=600",
            },
          },
        );
      }
    }
  } catch {
    // The repository link remains usable when GitHub is unavailable.
  }
  return Response.json(
    { stars: null },
    { headers: { "Cache-Control": "public, max-age=60" } },
  );
}
