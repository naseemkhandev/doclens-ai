import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

for (const mode of ["guest", "home", "dashboard"])
  test(`save a PDF from ${mode}, reload and reopen a cloud copy on mobile`, async ({
    page,
  }) => {
    test.skip(
      process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID !== "doclens-test",
      "Build with the mock client ID",
    );
    const pdf = readFileSync("tests/fixtures/mixed.pdf");
    const file = { id: "saved", name: "mixed.pdf", bytes: pdf.length };
    let saved = false;
    let transfers = 0;
    let opens = 0;
    let signedIn = mode !== "guest";
    let attempts = 0;
    await page.route("https://accounts.google.com/gsi/client", (route) =>
      route.fulfill({
        contentType: "application/javascript",
        body: 'window.google={accounts:{oauth2:{initCodeClient:({callback})=>({requestCode:()=>callback({code:"test"})})}}}',
      }),
    );
    await page.route("**/api/library", (route) => {
      const { action } = route.request().postDataJSON();
      if (action === "connect") signedIn = true;
      if (action === "logout") signedIn = false;
      if (["session", "connect", "logout"].includes(action))
        return route.fulfill({
          json: { email: signedIn ? "reader@example.org" : null },
        });
      if (action === "list")
        return route.fulfill({ json: { files: saved ? [file] : [] } });
      if (action === "prepare") {
        attempts++;
        expect(route.request().postDataJSON().email).toBe("reader@example.org");
        if (mode === "dashboard" && attempts === 1)
          return route.fulfill({ status: 503 });
      }
      if (action === "open") opens++;
      if (action === "prepare" || action === "open")
        return route.fulfill({
          json: {
            id: file.id,
            key: Buffer.alloc(32, 3).toString("base64"),
            url: "/test-download",
          },
        });
      saved = false;
      return route.fulfill({ json: file });
    });
    let encrypted: Buffer;
    await page.route("**/api/uploadthing?**", (route) =>
      route.fulfill({ json: [{ key: "mock", url: "/test-upload" }] }),
    );
    await page.route("**/test-upload", async (route) => {
      const request = route.request();
      if (request.method() === "HEAD") return route.fulfill({ status: 200 });
      const form = await new Response(
        new Uint8Array(request.postDataBuffer()!),
        {
          headers: { "content-type": request.headers()["content-type"] },
        },
      ).formData();
      encrypted = Buffer.from(await (form.get("file") as File).arrayBuffer());
      expect(encrypted.length).toBe(pdf.length + 28);
      expect(encrypted.includes("%PDF-")).toBe(false);
      saved = true;
      return route.fulfill({ json: { serverData: file } });
    });
    await page.route("**/test-download", (route) => {
      transfers++;
      return route.fulfill({ body: encrypted });
    });
    await page.goto(mode === "home" ? "/" : "/workspace");
    if (mode !== "home")
      await expect(page.getByText("Page 1 of 3")).toBeVisible();
    else
      await expect(
        page.locator(".nav-actions").getByText("Dashboard"),
      ).toBeVisible();
    const input = page.locator("input[type=file]");
    if (mode === "dashboard") {
      await input.setInputFiles({
        name: "large.pdf",
        mimeType: "application/pdf",
        buffer: Buffer.alloc(20971521),
      });
      await expect(
        page.getByRole("alert").filter({ hasText: "too large" }),
      ).toContainText("20 MiB");
      expect(attempts).toBe(0);
    }
    await input.setInputFiles("tests/fixtures/mixed.pdf");
    const button = (name: string) =>
      page.getByRole("button", { name, exact: true });
    if (mode === "guest") {
      await page.getByRole("link", { name: "Sign in" }).click();
      await expect(page).toHaveURL(/\/sign-in$/);
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await button("Sign in with Google").click();
      await expect(page).toHaveURL(/\/dashboard$/);
      await expect(page.locator(".ws-title strong")).toHaveText("mixed.pdf");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      expect(attempts).toBe(0);
      await button("Save a copy of mixed.pdf").click();
    } else {
      await expect(page.locator(".ws-title strong")).toHaveText("mixed.pdf");
      if (mode === "dashboard") await button("Retry upload").click();
      await expect.poll(() => saved).toBe(true);
    }
    const recent = page.getByRole("region", { name: "Recent documents" });
    await expect(
      recent.getByRole("button", { name: "Delete mixed.pdf" }),
    ).toBeVisible();
    await expect(
      recent.getByRole("button", { name: "mixed.pdf", exact: true }),
    ).toHaveCount(1);
    await expect(
      recent.getByRole("button", { name: "Alpine meadows.pdf" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Saved PDFs" })).toHaveCount(
      0,
    );
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await button("mixed.pdf").click();
    expect(opens).toBe(0);
    if (mode === "dashboard")
      await page.evaluate(() => caches.delete("doclens.encrypted-pdfs.v1"));
    await page.setViewportSize({ width: 375, height: 740 });
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/sign-in");
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByText("Page 1 of 3")).toBeVisible();
    if (mode === "home") {
      await page.getByRole("link", { name: "Profile" }).click();
      await expect(page).toHaveURL(/\/profile$/);
      await expect(
        page
          .getByRole("region", { name: "Cloud library" })
          .getByText("Saved PDFs", { exact: true }),
      ).toBeVisible();
      await expect(page.locator("dd").first()).toHaveText("1");
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      await expect(page.getByText("reader@example.org")).toBeVisible();
    } else await button("Toggle sidebar").click();
    await button("mixed.pdf").click();
    await expect(page.locator(".ws-title strong")).toHaveText("mixed.pdf");
    if (mode === "home")
      await page.getByRole("link", { name: "Profile" }).click();
    else await button("Toggle sidebar").click();
    expect(opens).toBe(1);
    expect(transfers).toBe(mode === "dashboard" ? 1 : 0);
    await button("Delete mixed.pdf").click();
    await expect(button("Delete mixed.pdf")).toHaveCount(0);
    if (mode === "home") {
      await expect(page.getByText("No saved PDFs yet.")).toBeVisible();
      await expect(page.locator("dd").first()).toHaveText("0");
      await page.getByRole("link", { name: "Back to workspace" }).click();
      await button("Toggle sidebar").click();
    }
    await expect(recent.getByText(/mixed\.pdf/)).toHaveCount(0);
    await expect(page.getByText(/Save a copy of/)).toHaveCount(0);
    expect(
      await page.evaluate(
        async () =>
          (await (await caches.open("doclens.encrypted-pdfs.v1")).keys())
            .length,
      ),
    ).toBe(0);
    await button("Log out").click();
    await expect(page.getByRole("link", { name: "Profile" })).toHaveCount(0);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.locator(".ws-title strong")).toHaveText(
      "Alpine meadows.pdf",
    );
    expect(signedIn).toBe(false);
    expect(attempts).toBe(mode === "dashboard" ? 2 : 1);
  });

test("oversized guest files show the limit and leave the sample usable", async ({
  page,
}) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.locator("input[type=file]").setInputFiles({
    name: "large.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.alloc(20971521),
  });
  await expect(
    page.getByRole("alert").filter({ hasText: "too large" }),
  ).toContainText("20 MiB");
  await page.getByRole("button", { name: "Try a sample document" }).click();
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
});
test("guest access stays available during account loading", async ({
  page,
}) => {
  test.skip(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID !== "doclens-test");
  let release!: () => void;
  const wait = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/library", async (route) => {
    await wait;
    await route.fulfill({ json: { email: null } });
  });
  await page.route("https://accounts.google.com/gsi/client", (route) =>
    route.abort(),
  );
  await page.goto("/");
  await expect(page.getByText("Checking account…")).toBeAttached();
  await page.getByRole("button", { name: "Try a sample document" }).click();
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
  release();
  await expect(
    page.locator(".ws-head").getByRole("link", { name: "Sign in" }),
  ).toHaveCount(0);
  await page
    .locator(".ws-side")
    .getByRole("link", { name: "Sign in", exact: true })
    .click();
  await page.getByRole("link", { name: "Continue as guest" }).click();
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
});

test("guests can use the dashboard after cancelling sign-in", async ({
  page,
}) => {
  test.skip(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID !== "doclens-test");
  await page.route("**/api/library", (route) =>
    route.fulfill({ json: { email: null } }),
  );
  await page.route("https://accounts.google.com/gsi/client", (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: "window.google={accounts:{oauth2:{initCodeClient:({error_callback})=>({requestCode:()=>error_callback()})}}}",
    }),
  );
  await page.goto("/");
  const header = page.locator(".nav-actions");
  await expect(header.getByText("Get started")).toHaveCount(0);
  await expect(header.locator(":scope > *").first()).toHaveAccessibleName(
    /Switch to/,
  );
  await header.getByRole("link", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/sign-in$/);
  const google = page.getByRole("button", { name: "Sign in with Google" });
  await expect(google.locator("img")).toHaveAttribute("src", "/google-g.png");
  await expect(page.getByRole("button", { name: /GitHub/ })).toHaveCount(0);
  await google.click();
  await expect(
    page.getByRole("alert").filter({ hasText: "Sign-in didn’t finish" }),
  ).toBeVisible();
  await page.goto("/dashboard");
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
  await expect(page.getByRole("link", { name: "Sign in" })).toHaveAttribute(
    "href",
    "/sign-in",
  );
  await expect(page.getByText("Open workspace")).toHaveCount(0);
  await expect(page).toHaveURL(/\/dashboard$/);
});

test("an expired session keeps the selected PDF open and reports the failed save", async ({
  page,
}) => {
  test.skip(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID !== "doclens-test");
  await page.route("**/api/library", (route) =>
    route.request().postDataJSON().action === "session"
      ? route.fulfill({ json: { email: "reader@example.org" } })
      : route.request().postDataJSON().action === "list"
        ? route.fulfill({ json: { files: [] } })
        : route.fulfill({ status: 401 }),
  );
  await page.goto("/dashboard");
  await expect(page.getByRole("link", { name: "Profile" })).toBeVisible();
  await page
    .locator("input[type=file]")
    .setInputFiles("tests/fixtures/mixed.pdf");
  await expect(
    page.getByText("Cloud save failed. Sign in again to retry."),
  ).toBeVisible();
  await expect(page.locator(".ws-title strong")).toHaveText("mixed.pdf");
  await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
});

test("a shared quota that cannot be reclaimed leaves the PDF usable locally", async ({
  page,
}) => {
  test.skip(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID !== "doclens-test");
  await page.route("**/api/library", (route) =>
    route.request().postDataJSON().action === "session"
      ? route.fulfill({ json: { email: "reader@example.org" } })
      : route.request().postDataJSON().action === "list"
        ? route.fulfill({ json: { files: [] } })
        : route.fulfill({ status: 507 }),
  );
  await page.goto("/dashboard");
  await expect(page.getByRole("link", { name: "Profile" })).toBeVisible();
  await page
    .locator("input[type=file]")
    .setInputFiles("tests/fixtures/mixed.pdf");
  await expect(page.getByText(/Cloud storage is full/)).toBeVisible();
  await expect(page.locator(".ws-title strong")).toHaveText("mixed.pdf");
  await expect(
    page.getByRole("button", { name: "Retry upload", exact: true }),
  ).toBeEnabled();
});
