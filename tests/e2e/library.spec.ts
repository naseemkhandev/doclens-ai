import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

test("save a PDF, reload and reopen a cloud copy on mobile", async ({
  page,
}) => {
  test.skip(
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID !== "doclens-test",
    "Build with the mock client ID",
  );
  const pdf = readFileSync("tests/fixtures/mixed.pdf");
  const file = { id: "saved", name: "mixed.pdf", bytes: pdf.length };
  let saved = false;
  await page.route("https://accounts.google.com/gsi/client", (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: 'window.google={accounts:{oauth2:{initCodeClient:({callback})=>({requestCode:()=>callback({code:"test"})})}}}',
    }),
  );
  await page.route("**/api/library", (route) => {
    const { action } = route.request().postDataJSON();
    if (action === "connect")
      return route.fulfill({
        json: {
          session: { expires: Date.now() + 60000 },
          email: "reader@example.org",
          files: saved ? [file] : [],
        },
      });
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
    const form = await new Response(new Uint8Array(request.postDataBuffer()!), {
      headers: { "content-type": request.headers()["content-type"] },
    }).formData();
    encrypted = Buffer.from(await (form.get("file") as File).arrayBuffer());
    expect(encrypted.length).toBe(pdf.length + 28);
    expect(encrypted.includes("%PDF-")).toBe(false);
    saved = true;
    return route.fulfill({ json: { serverData: file } });
  });
  await page.route("**/test-download", (route) =>
    route.fulfill({ body: encrypted }),
  );
  await page.goto("/workspace");
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
  await page
    .locator("input[type=file]")
    .setInputFiles("tests/fixtures/mixed.pdf");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("Cloud library").click();
  await button("Sign in with Google").click();
  await button("Save a copy of mixed.pdf").click();
  await expect(page.getByText("Encrypted copy saved.")).toBeVisible();
  await page.setViewportSize({ width: 375, height: 740 });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.reload();
  await button("Toggle sidebar").click();
  await button("Cloud library").click();
  await button("Sign in with Google").click();
  await button("mixed.pdf").click();
  await expect(page.locator(".ws-title strong")).toHaveText("mixed.pdf");
  await button("Toggle sidebar").click();
  await button("Cloud library").click();
  page.once("dialog", (dialog) => dialog.accept());
  await button("Delete mixed.pdf").click();
  await expect(page.getByText("No saved PDFs yet.")).toBeVisible();
});
