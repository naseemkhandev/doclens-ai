import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test("home page loads with a visible heading", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.ok()).toBe(true);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("sample references navigate between PDF pages", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Try a sample document" }).click();
  await expect(page).toHaveURL(/dashboard/);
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
  await expect(page.getByLabel("PDF reader").getByText("125%")).toBeVisible();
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

test("reader sections open a chapter, apply preferences and resume the same page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 840 });
  await page.goto("/");
  await page.getByRole("link", { name: "Reader", exact: true }).click();
  await page.getByRole("button", { name: /Life among flowers/ }).click();
  await expect(page.getByText("A race for nectar")).toBeVisible();
  await page.getByLabel("Default zoom").selectOption("125");
  await page.getByRole("switch", { name: "Enter to send" }).click();
  await page.getByRole("button", { name: "Open page 3" }).click();
  await expect(page.getByText("Page 3 of 3")).toBeVisible();
  await expect(page.getByLabel("PDF reader").getByText("125%")).toBeVisible();
  await page.getByRole("link", { name: "DocLens AI home" }).click();
  const session = page.getByRole("region", { name: "Open in this tab" });
  await session
    .getByRole("button", { name: /Alpine meadows.pdf Page 3/ })
    .click();
  await expect(page.getByText("Page 3 of 3")).toBeVisible();
  await page.goto("/settings");
  await expect(page.getByLabel("Default zoom")).toHaveValue("125");
  await expect(page.getByRole("switch")).not.toBeChecked();
});

test("mobile reader sections keep long filenames inside the page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page
    .locator("input[type=file]")
    .setInputFiles({
      name: "report".repeat(20) + ".pdf",
      mimeType: "application/pdf",
      buffer: await readFile("public/alpine-meadows.pdf"),
    });
  await expect(page).toHaveURL(/dashboard#upload/);
  await page.getByRole("link", { name: "DocLens AI home" }).click();
  const file = page.getByRole("button", { name: /reportreport/ });
  await expect(file).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360,
  );
  await file.click();
  await expect(page).toHaveURL(/dashboard#upload/);
  await expect(page.locator(".ws-title")).toContainText("reportreport");
});
