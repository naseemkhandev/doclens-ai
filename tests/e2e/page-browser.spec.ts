import { test, expect } from "@playwright/test";

test("preview pages, navigate and validate a direct jump on mobile", async ({
  page,
}) => {
  await page.goto("/workspace");
  const browse = page.getByRole("button", { name: /Browse pages/ });
  await browse.click();
  const dialog = page.getByRole("dialog", { name: "Browse pages" });
  await expect(dialog.locator("canvas")).toHaveCount(3);
  await expect(
    dialog.getByRole("button", { name: "Open page 1" }),
  ).toHaveAttribute("aria-current", "page");
  await dialog.getByRole("button", { name: "Open page 3" }).click();
  await expect(browse).toHaveText("Page 3 of 3");
  await page.setViewportSize({ width: 360, height: 640 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await browse.click();
  const field = dialog.getByLabel("Go to page");
  await field.fill("4");
  await field.press("Enter");
  await expect(dialog).toBeVisible();
  await field.fill("2");
  await field.press("Enter");
  await expect(browse).toHaveText("Page 2 of 3");
  await expect(
    page.getByLabel("PDF reader").getByText("Walking gently", { exact: true }),
  ).toBeAttached();
  await browse.click();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(browse).toBeFocused();
});

test("inspect mixed PDF statistics and jump to a page without text", async ({
  page,
}) => {
  await page.goto("/workspace");
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
  await page
    .locator("input[type=file]")
    .setInputFiles("tests/fixtures/mixed.pdf");
  await expect(page.getByText("Page 1 of 2")).toBeVisible();
  await page.getByLabel("Next page", { exact: true }).click();
  await page.getByRole("button", { name: /Browse pages, page 2 of 2/ }).click();
  await page.getByRole("button", { name: "Document statistics" }).click();
  const dialog = page.getByRole("dialog", { name: "Document statistics" });
  await expect(
    dialog.getByText("1 page has no selectable text."),
  ).toBeVisible();
  await expect(dialog.locator("dd")).toHaveText(["3", "1 min"]);
  await dialog
    .getByRole("button", { name: "View page 1 without text" })
    .click();
  await expect(
    page.getByText("No selectable text on this page", { exact: false }),
  ).toBeVisible();
});
