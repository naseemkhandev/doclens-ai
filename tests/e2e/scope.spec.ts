import { expect, test } from "@playwright/test";
test("search selection constrains results and preserves previous coverage", async ({
  page,
}) => {
  await page.goto("/workspace");
  await page.getByRole("button", { name: "Search pages: All pages" }).click();
  await page.getByLabel("From page").fill("3");
  await page.getByLabel("To page").fill("1");
  const apply = page.getByRole("button", { name: "Apply selection" });
  await expect(apply).toBeDisabled();
  await page.getByRole("button", { name: "Current · 1" }).click();
  await apply.click();
  const input = page.getByRole("textbox");
  await input.fill("bumblebees");
  await input.press("Enter");
  await expect(
    page.getByText("Searched page 1", { exact: true }),
  ).toBeVisible();
  await expect(page.locator(".turn button")).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 820 });
  await page.getByRole("button", { name: "Chat", exact: true }).click();
  await page.getByRole("button", { name: "Search pages: Page 1" }).click();
  await page.getByRole("button", { name: "All pages", exact: true }).click();
  await apply.click();
  await input.fill("bumblebees");
  await input.press("Enter");
  await expect(page.getByText("Searched pages 1–3")).toBeVisible();
  await expect(
    page.getByText("Searched page 1", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Page 3", exact: true })
    .first()
    .click();
  await expect(page.getByText("Page 3 of 3")).toBeVisible();
});
