import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

test("save a PDF, reload and reopen a Drive copy on mobile", async ({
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
          session: { token: "test", expires: Date.now() + 60000 },
          email: "reader@example.org",
          files: saved ? [file] : [],
        },
      });
    saved = action === "save";
    return route.fulfill({ json: file });
  });
  await page.route("https://www.googleapis.com/**", (route) => {
    const method = route.request().method();
    if (method === "POST")
      return route.fulfill({
        headers: {
          Location: "https://www.googleapis.com/upload/session",
          "Access-Control-Expose-Headers": "Location",
        },
      });
    if (method === "PUT") {
      expect(route.request().postDataBuffer()?.equals(pdf)).toBe(true);
      return route.fulfill({ json: { id: file.id } });
    }
    return route.fulfill({ body: pdf, contentType: "application/pdf" });
  });
  await page.goto("/workspace");
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
  await page
    .locator("input[type=file]")
    .setInputFiles("tests/fixtures/mixed.pdf");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("Drive library").click();
  await button("Connect Google Drive").click();
  await button("Save a copy of mixed.pdf").click();
  await expect(page.getByText("Copy saved to Google Drive.")).toBeVisible();
  await page.setViewportSize({ width: 375, height: 740 });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.reload();
  await button("Toggle sidebar").click();
  await button("Drive library").click();
  await button("Connect Google Drive").click();
  await button("mixed.pdf").click();
  await expect(page.locator(".ws-title strong")).toHaveText("mixed.pdf");
  await button("Toggle sidebar").click();
  await button("Drive library").click();
  page.once("dialog", (dialog) => dialog.accept());
  await button("Move mixed.pdf to Drive trash").click();
  await expect(page.getByText("No saved PDFs yet.")).toBeVisible();
});
