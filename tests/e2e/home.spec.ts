import { expect, test } from "@playwright/test";

test("home page loads with a visible heading", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.ok()).toBe(true);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("sample references navigate between PDF pages", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Try a sample document" }).click();
  await expect(page).toHaveURL(/workspace/);
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
  await page.getByRole("button", { name: /fragile roots/ }).click();
  await page
    .getByRole("button", { name: "Page 2", exact: true })
    .first()
    .click();
  await expect(
    page.getByLabel("PDF reader").getByText("Walking gently", { exact: true }),
  ).toBeAttached();
  await expect(page.getByText("Source highlighted")).toBeVisible();
  const highlighted = () =>
    page.evaluate(() =>
      Array.from(CSS.highlights.get("doclens-source") ?? [])[0]?.toString(),
    );
  await expect.poll(highlighted).toContain("fragile roots");
  await page.getByRole("button", { name: "Zoom in" }).click();
  await expect(page.getByText("125%")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Chat", exact: true }).click();
  await page
    .getByRole("button", { name: "Page 2", exact: true })
    .first()
    .click();
  await expect(page.getByText("Page 2 of 3")).toBeVisible();
  await expect.poll(highlighted).toContain("fragile roots");
  await page.getByLabel("Clear source highlight").click();
  await expect.poll(highlighted).toBeUndefined();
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
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
  await expect(
    page.locator(".ws-title").getByText("alpine-meadows.pdf", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Chat", exact: true }).click();
  await page.getByRole("textbox").fill("bumblebees");
  await page.getByRole("button", { name: "Send question" }).click();
  await page
    .getByRole("button", { name: "Page 3", exact: true })
    .first()
    .click();
  await expect(page.getByText("Page 3 of 3")).toBeVisible();
});

test("reduced motion keeps navigation, FAQ and workspace controls usable", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".drop")).toHaveCSS("animation-name", "none");
  await page.locator("summary").first().click();
  await expect(page.locator("details p").first()).toBeVisible();
  await page.getByRole("button", { name: "Try a sample document" }).click();
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
  const toggle = page.getByRole("button", { name: "Toggle sidebar" });
  await toggle.click();
  await expect(page.locator(".ws-side")).toBeHidden();
  await toggle.click();
  await page.getByRole("link", { name: "Settings" }).click();
  await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
  await page.getByRole("link", { name: "Back to workspace" }).click();
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
});

test("composer shows one focus treatment and external links use SVG icons", async ({
  page,
}) => {
  await page.goto("/workspace");
  const input = page.getByRole("textbox");
  await input.focus();
  await expect(input).toHaveCSS("outline-style", "none");
  await expect(page.locator(".conversation form")).toHaveCSS(
    "border-color",
    "rgb(128, 91, 219)",
  );
  await page.getByRole("button", { name: "Connect AI", exact: true }).click();
  const link = page.getByRole("link", {
    name: "Explore TensorPass",
    exact: true,
  });
  await expect(link.locator("svg")).toBeVisible();
});
