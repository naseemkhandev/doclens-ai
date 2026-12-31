import { expect, test } from "@playwright/test";
test("GitHub star opens separately and keeps the mobile reader open", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/workspace");
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
  await context.route("https://github.com/**", (route) =>
    route.fulfill({ body: "GitHub", contentType: "text/html" }),
  );
  const popup = context.waitForEvent("page");
  await page.getByRole("button", { name: /Star DocLens AI/ }).click();
  const tab = await popup;
  await expect(tab).toHaveURL(
    /^https:\/\/github\.com\/(naseemkhandev\/doclens-ai|login\/oauth\/authorize\?)/,
  );
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
});
