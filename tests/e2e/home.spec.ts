import { expect, test } from "@playwright/test";

test("home page loads with a visible heading", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.ok()).toBe(true);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("sample references navigate between PDF pages", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Try a sample document" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("Page 1 of 2")).toBeVisible();
  await dialog.getByRole("button", { name: /fragile roots/ }).click();
  await expect(dialog.getByText("Walking gently")).toBeAttached();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("rejects an invalid file and opens a local PDF", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 840 });
  await page.goto("/");
  const picker = page.locator("input[type=file]");
  await expect(page.locator("main")).toBeVisible();
  await page.waitForLoadState("networkidle");
  await picker.setInputFiles({
    name: "invalid.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("bad"),
  });
  await expect(page.getByRole("main").getByRole("alert")).toBeVisible();
  await picker.setInputFiles("public/alpine-meadows.pdf");
  await expect(page.getByText("Page 1 of 2")).toBeVisible();
});
