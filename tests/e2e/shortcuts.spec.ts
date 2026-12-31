import { test, expect } from "@playwright/test";

test("workspace shortcuts respect dialogs, typing and page limits", async ({
  page,
}) => {
  await page.goto("/workspace");
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
  const key = (value: string) => page.keyboard.press(value);
  await key("b");
  await expect(page.locator(".ws-side")).toBeHidden();
  await key("b");
  await page.getByRole("button", { name: /Shortcuts/ }).click();
  const guide = page.getByRole("dialog", { name: "Keyboard shortcuts" });
  await expect(guide).toBeVisible();
  await key("ArrowRight");
  await key("Escape");
  await expect(guide).toBeHidden();
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
  await key("ArrowRight");
  await expect(page.getByText("Page 2 of 3")).toBeVisible();
  await key("ArrowLeft");
  await key("ArrowLeft");
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
  await key("=");
  await expect(page.getByText("125%")).toBeVisible();
  await key("0");
  await expect(page.getByText("100%")).toBeVisible();
  await key("/");
  const input = page.getByRole("textbox");
  await expect(input).toBeFocused();
  await page.keyboard.type("b?0-/");
  await key("ArrowRight");
  await expect(input).toHaveValue("b?0-/");
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
  await key("Escape");
  await expect(
    page.getByRole("region", { name: "Document pages" }),
  ).toBeFocused();
  await key("?");
  await expect(guide).toBeVisible();
});

test("mobile guide reflects the saved keyboard preference", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/settings");
  await page.getByRole("switch").click();
  await page.goto("/workspace");
  await page.getByRole("button", { name: "Toggle sidebar" }).click();
  await page.getByRole("button", { name: /Shortcuts/ }).click();
  const guide = page.getByRole("dialog", { name: "Keyboard shortcuts" });
  await expect(guide).toContainText("Ctrl or ⌘");
  await guide.getByRole("button", { name: "Close" }).click();
  await expect(guide).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page.locator(".ws-side")).toBeHidden();
  await page.keyboard.press("/");
  await expect(page.getByRole("textbox")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("region", { name: "Document pages" }),
  ).toBeFocused();
});
