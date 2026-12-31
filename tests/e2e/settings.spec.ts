import { expect, test } from "@playwright/test";
test("appearance, zoom and keyboard preferences persist and apply to the reader", async ({
  page,
}) => {
  await page.goto("/settings");
  await page.getByLabel("Dark", { exact: true }).check();
  await page.getByLabel("Default zoom").selectOption("125");
  await page.getByRole("switch").click();
  await page.reload();
  await expect(page.getByLabel("Dark", { exact: true })).toBeChecked();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByRole("link", { name: "Back to workspace" }).click();
  await expect(page.getByLabel("PDF reader").getByText("125%")).toBeVisible();
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
  const input = page.getByRole("textbox");
  await input.fill("bumblebees");
  await input.press("Enter");
  await expect(input).toHaveValue("bumblebees\n");
  await input.press("Control+Enter");
  await expect(page.locator(".turn button").first()).toBeVisible();
  await page.getByRole("link", { name: "Settings" }).click();
  await page.getByText("Data & privacy", { exact: true }).click();
  await page.getByRole("button", { name: "Clear chats" }).click();
  await page.getByRole("dialog").getByText("Cancel").click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByText("1 question across all documents")).toBeVisible();
  await page.getByRole("button", { name: "Clear chats" }).click();
  await page
    .getByRole("dialog")
    .getByText("Clear chats", { exact: true })
    .click();
  await expect(page.getByText("Chat history cleared.")).toBeVisible();
  await page.getByRole("link", { name: "Back to workspace" }).click();
  await expect(page.getByText("Ask your document")).toBeVisible();
});
test("mobile settings and wallet setup", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/settings");
  await page.getByLabel("System", { exact: true }).check();
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByText("AI connection", { exact: true }).click();
  await page.getByRole("button", { name: "Connect AI" }).click();
  await expect(
    page.getByRole("dialog").getByText("Connect your AI"),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByText("Data & privacy", { exact: true }).click();
  await page.getByRole("button", { name: "Reset session" }).click();
  await page
    .getByRole("dialog")
    .getByText("Reset session", { exact: true })
    .click();
  await expect(page.getByText(/Session reset/)).toBeVisible();
});

test("a session reset releases uploads while keeping preferences", async ({
  page,
}) => {
  await page.goto("/workspace");
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
  await page
    .locator("input[type=file]")
    .setInputFiles("public/alpine-meadows.pdf");
  await expect(page.locator(".ws-title")).toContainText("alpine-meadows.pdf");
  await page.getByRole("link", { name: "Settings" }).click();
  await page.getByLabel("Default zoom").selectOption("150");
  await page.getByRole("button", { name: "Data & privacy" }).click();
  await expect(page.getByText("1 uploaded PDF and the sample")).toBeVisible();
  await page.getByRole("button", { name: "Reset session" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Reset session" })
    .click();
  await page.getByRole("link", { name: "Back to workspace" }).click();
  await expect(page.locator(".ws-title")).toContainText("Alpine meadows.pdf");
  await expect(page.locator(".recents button")).toHaveCount(1);
  await expect(page.locator(".zoom-value")).toHaveText("150%");
});

test("system appearance tracks device changes and survives reopening with reader preferences", async ({
  page,
  context,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/settings");
  const system = page.getByLabel("System", { exact: true });
  await expect(system).toBeChecked();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.getByLabel("Dark", { exact: true }).check();
  await page.getByLabel("Default zoom").selectOption("150");
  await page.getByRole("switch").click();
  await page.reload();
  await expect(page.getByLabel("Dark", { exact: true })).toBeChecked();
  await system.check();
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.close();

  const reopened = await context.newPage();
  await reopened.emulateMedia({ colorScheme: "dark" });
  await reopened.goto("/settings");
  await expect(reopened.getByLabel("System", { exact: true })).toBeChecked();
  await expect(reopened.locator("html")).toHaveClass(/dark/);
  await expect(reopened.getByLabel("Default zoom")).toHaveValue("150");
  await expect(reopened.getByRole("switch")).not.toBeChecked();
});
