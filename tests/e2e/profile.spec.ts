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
  const back = page.locator("header.pref-head:visible > .pref-brand + a");
  await expect(back).toHaveAccessibleName("Back to workspace");
  await page.getByRole("link", { name: "Profile" }).click();
  await expect(page.getByText("reader@example.org")).toBeVisible();
  await expect(back).toHaveAccessibleName("Back to workspace");
  await expect(page.getByText("No saved PDFs yet.")).toBeVisible();
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/sign-in$/);
  await expect(page.getByText("reader@example.org")).toHaveCount(0);
  const previous = lists;
  await page.goto("/profile");
  await expect(page).toHaveURL(/\/sign-in$/);
  expect(lists).toBe(previous);
  await page.getByRole("link", { name: "Continue as guest" }).click();
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
  await expect(page.getByRole("button", { name: "Log out" })).toHaveCount(0);
});

test("header photo opens the profile and changes persist across reload", async ({
  page,
}) => {
  test.skip(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID !== "doclens-test");
  const profile = {
    email: "reader@example.org",
    googleName: "Reader",
    expiresAt: Date.now() + 60000,
    picture: "https://lh3.googleusercontent.com/photo",
    displayName: "",
    showPhoto: true,
  };
  await page.route(profile.picture, (route) =>
    route.fulfill({ path: "app/icon.svg", contentType: "image/svg+xml" }),
  );
  await page.route("**/api/library", (route) => {
    const body = route.request().postDataJSON();
    if (body.action === "list") return route.fulfill({ json: { files: [] } });
    if (body.action === "profile") {
      profile.displayName = body.displayName;
      profile.showPhoto = body.showPhoto;
    }
    return route.fulfill({ json: profile });
  });
  await page.goto("/dashboard");
  const link = page.locator(".ws-head").getByRole("link", { name: "Profile" });
  await expect(link.locator("img")).toHaveAttribute("src", profile.picture);
  await link.click();
  await page.getByLabel("Display name").fill("Taylor");
  await page.getByRole("switch", { name: "Show Google photo" }).click();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Profile saved.")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Display name")).toHaveValue("Taylor");
  await page.getByRole("link", { name: "Back to workspace" }).click();
  await expect(link).toHaveText("T");
  const cached = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("doclens.profile.v1")!),
  );
  expect(cached).toEqual({ initial: "T", expiresAt: profile.expiresAt });
  await page.evaluate(() =>
    window.dispatchEvent(
      new StorageEvent("storage", { key: "doclens.profile.v1" }),
    ),
  );
  await expect(link).toHaveText("T");
  await expect(link.locator("img")).toHaveCount(0);
});

test("cached initials cannot unlock an account or its library", async ({
  page,
}) => {
  test.skip(process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID !== "doclens-test");
  const actions: string[] = [];
  await page.addInitScript(() =>
    localStorage.setItem(
      "doclens.profile.v1",
      JSON.stringify({
        initial: "T",
        expiresAt: Date.now() + 60000,
        email: "fake@example.org",
      }),
    ),
  );
  let release!: () => void;
  const wait = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/library", async (route) => {
    actions.push(route.request().postDataJSON().action);
    await wait;
    await route.fulfill({ json: { email: null } });
  });
  await page.goto("/dashboard");
  await expect(
    page.getByRole("status", { name: "Checking account" }),
  ).toHaveText("T");
  await expect(page.getByRole("link", { name: "Profile" })).toHaveCount(0);
  release();
  await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
  expect(
    await page.evaluate(() => localStorage.getItem("doclens.profile.v1")),
  ).toBeNull();
  await page.goto("/profile");
  await expect(page).toHaveURL(/\/sign-in$/);
  expect(actions.every((action) => action === "session")).toBe(true);
});
