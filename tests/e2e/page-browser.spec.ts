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
