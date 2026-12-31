import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/workspace");
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
});

test("unlock a protected PDF after a wrong password on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.emulateMedia({ colorScheme: "dark" });
  await page
    .locator("input[type=file]")
    .setInputFiles("tests/fixtures/locked.pdf");
  const password = page.getByLabel("Document password", { exact: true });
  await expect(password).toHaveAttribute("type", "password");
  await password.fill("meadow");
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(password).toHaveAttribute("type", "text");
  await password.press("Enter");
  await expect(page.getByText("Incorrect password. Try again.")).toBeVisible();
  await expect(password).toHaveValue("");
  await expect(password).toHaveAttribute("type", "password");
  await password.fill("admin");
  await page.getByRole("button", { name: "Unlock PDF" }).click();
  await expect(page.getByText("Protected field notes")).toBeVisible();
});

test("show OCR guidance only on the image-only page", async ({ page }) => {
  await page
    .locator("input[type=file]")
    .setInputFiles("tests/fixtures/mixed.pdf");
  const notice = page.getByText(/No selectable text/);
  await expect(notice).toBeVisible();
  await page.getByRole("button", { name: "Next page" }).click();
  await expect(page.getByText("Searchable field notes")).toBeVisible();
  await expect(notice).toHaveCount(0);
});

test("choose a working file after a malformed PDF", async ({ page }) => {
  await page
    .locator("input[type=file]")
    .setInputFiles("tests/fixtures/broken.pdf");
  await expect(page.getByText("Unable to open this PDF")).toBeVisible();
  const reader = page.getByLabel("PDF reader");
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 740 });
    await expect(async () => {
      const pane = await reader.boundingBox();
      expect(pane).not.toBeNull();
      expect(await reader.locator('[data-slot="empty"]').boundingBox()).toEqual(
        pane,
      );
    }).toPass({ timeout: 5000 });
  }
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Choose another file" }).click();
  await (await chooser).setFiles("tests/fixtures/mixed.pdf");
  await expect(page.getByText("Page 1 of 2")).toBeVisible();
});
