import { expect, test } from "@playwright/test";
test("GitHub star opens separately and keeps the mobile reader open", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const repository = "https://github.com/naseemkhandev/doclens-ai";
  const link = page.getByRole("link", { name: /Star DocLens AI/ });
  await page.goto("/");
  await expect(link).toHaveAttribute("href", repository);
  await page.goto("/workspace");
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
  await context.route("https://github.com/**", (route) =>
    route.fulfill({ body: "GitHub", contentType: "text/html" }),
  );
  const popup = context.waitForEvent("page");
  await expect(link).toHaveAttribute("href", repository);
  await link.click();
  const tab = await popup;
  await expect(tab).toHaveURL(repository);
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
});
