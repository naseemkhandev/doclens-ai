import { expect, test } from "@playwright/test";

test("wallet setup on mobile keeps the PDF open", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto("/workspace");
  await page.getByRole("button", { name: "Connect AI", exact: true }).click();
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
  await page.getByRole("button", { name: "Connect AI", exact: true }).click();
  await page.getByLabel("Claude").check();
  await page.getByRole("button", { name: "Continue with Claude" }).click();
  await expect(
    page.getByRole("dialog").getByText("Claude", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Back to document" }).click();
  await page.getByRole("button", { name: "AI connected" }).click();
  await page.getByRole("button", { name: "Disconnect AI" }).click();
  await page.getByRole("button", { name: "Disconnect", exact: true }).click();
  await expect(page.getByText("Connect your AI")).toBeVisible();
});

test("streams Markdown, validates sources, stops and switches to local search", async ({
  page,
}) => {
  await page.addInitScript(() => {
    let calls = 0;
    Object.assign(window, {
      aiwallet: {
        isAIWallet: true,
        onLink: () => () => {},
        request: async (
          method: string,
          params: { messages: { content: string }[] },
          emit: (event: { kind: string; delta: string }) => void,
          signal: AbortSignal,
        ) => {
          if (method !== "chat")
            return {
              connected: true,
              providerName: "Test provider",
              model: "Test model",
            };
          calls++;
          if (calls === 2 || calls === 4)
            return new Promise((_, reject) =>
              signal.addEventListener("abort", () =>
                reject(new Error("aborted")),
              ),
            );
          const prompt = JSON.parse(params.messages.at(-1)!.content);
          if (
            !prompt.sources.some((s: { text: string }) =>
              s.text.includes("Bumblebees"),
            )
          )
            throw Error("Missing context");
          if (calls === 5)
            return {
              message: { role: "assistant", content: "New answer [p. 3]" },
              finishReason: "stop",
              model: "Test model",
            };
          if (calls === 1) {
            emit({ kind: "text", delta: "**Overview**" });
            await new Promise((resolve) => setTimeout(resolve, 800));
          }
          return {
            message: {
              role: "assistant",
              content:
                "**Overview**\n\n- Bumblebees collect nectar [p. 3] [p. 500] ![photo](https://invalid.example/photo)",
            },
            finishReason: "stop",
            model: "Test model",
          };
        },
      },
    });
  });
  await page.goto("/workspace");
  await page.getByRole("button", { name: "Connect AI", exact: true }).click();
  await page.getByRole("button", { name: "Back to document" }).click();
  await page.getByRole("button", { name: "Summarize PDF" }).click();
  await expect(page.locator(".prose-answer strong")).toHaveText("Overview");
  await expect(page.getByText("Writing…")).toBeVisible();
  await page.locator(".citation").click();
  await expect(page.getByText("Page 3 of 3")).toBeVisible();
  await expect(page.locator(".prose-answer img")).toHaveCount(0);
  await expect(page.locator(".prose-answer")).not.toContainText("500");
  await page.getByRole("textbox").fill("What about bees?");
  await page.getByRole("button", { name: "Send question" }).click();
  await expect(page.getByText("Waiting for response…")).toBeVisible();
  await page.getByRole("button", { name: "Stop response" }).click();
  await expect(page.getByText("Request stopped.")).toBeVisible();
  await page.getByRole("textbox").fill("Bumblebees");
  await page.getByRole("button", { name: "Send question" }).click();
  await expect(page.locator(".citation")).toHaveCount(2);
  const retry = page.getByRole("button", { name: "Regenerate response" });
  await page.getByRole("textbox").fill("Keep this draft");
  await retry.click();
  await expect(page.getByText("Waiting for response…")).toBeVisible();
  await page.getByRole("button", { name: "Stop response" }).click();
  await expect(page.locator(".citation")).toHaveCount(2);
  await retry.click();
  await expect(page.locator(".prose-answer").last()).toContainText(
    "New answer",
  );
  await expect(page.locator(".turn")).toHaveCount(2);
  await expect(page.getByRole("textbox")).toHaveValue("Keep this draft");
  await page.getByRole("button", { name: "Local search", exact: true }).click();
  await expect(retry).toBeHidden();
  await expect(page.getByText(/Private search/)).toBeVisible();
});
