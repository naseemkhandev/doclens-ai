import { expect, test } from "@playwright/test";

test("wallet setup on mobile keeps the PDF open", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto("/workspace");
  await page.getByRole("button", { name: "Connect AI" }).click();
  await page.getByLabel("Gemini").check();
  await page.getByRole("button", { name: "Set up AI Wallet" }).click();
  await expect(
    page.getByRole("link", { name: "Get AI Wallet" }),
  ).toHaveAttribute("href", /^https:/);
  await page.keyboard.press("Escape");
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
});

test("wallet approval, provider preference and disconnect", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.assign(window, {
      aiwallet: {
        isAIWallet: true,
        opensOnAccount: true,
        onLink: () => () => {},
        request: async (method: string, options?: { provider?: string }) => {
          if (method === "connect")
            return {
              connected: true,
              providerName: options?.provider === "claude" ? "Claude" : "Other",
              model: "Test model",
            };
          return { connected: false };
        },
      },
    });
  });
  await page.goto("/workspace");
  await page.getByRole("button", { name: "Connect AI" }).click();
  await page.getByLabel("Claude").check();
  await page.getByRole("button", { name: "Continue with Claude" }).click();
  await expect(page.getByText("Claude", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Back to document" }).click();
  await page.getByRole("button", { name: "AI connected" }).click();
  await page.getByRole("button", { name: "Disconnect AI" }).click();
  await page.getByRole("button", { name: "Disconnect", exact: true }).click();
  await expect(page.getByText("Connect your AI")).toBeVisible();
});
