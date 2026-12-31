import { expect, test } from "@playwright/test";

test("settings and profile have a left back link, and logout clears account details", async ({
  page,
}) => {
  test.skip(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID !== "doclens-test");
  let signedIn = true;
  let lists = 0;
  await page.route("**/api/library", (route) => {
    const { action } = route.request().postDataJSON();
    if (action === "list") {
      lists++;
      return route.fulfill({ json: { files: [] } });
    }
    if (action === "logout") signedIn = false;
    return route.fulfill({
      json: { email: signedIn ? "reader@example.org" : null },
    });
  });
  await page.goto("/settings");
  const first = page.locator("header.pref-head:visible > :first-child");
  await expect(first).toHaveAccessibleName("Back to workspace");
  await page.getByRole("link", { name: "Profile" }).click();
  await expect(page.getByText("reader@example.org")).toBeVisible();
  await expect(first).toHaveAccessibleName("Back to workspace");
  await expect(page.getByText("No saved PDFs yet.")).toBeVisible();
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByText("You’re signed out")).toBeVisible();
  await expect(page.getByText("reader@example.org")).toHaveCount(0);
  const previous = lists;
  await page.reload();
  await expect(page.getByRole("link", { name: "Sign in" })).toHaveAttribute(
    "href",
    "/sign-in",
  );
  expect(lists).toBe(previous);
  await first.click();
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
  await expect(page.getByRole("button", { name: "Log out" })).toHaveCount(0);
});
