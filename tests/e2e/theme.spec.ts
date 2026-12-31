import { expect, test } from "@playwright/test";

test("theme follows navigation and keeps workspace panels aligned", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1512, height: 868 });
  await page.goto("/");
  const toggle = (mode: string) =>
    page.getByRole("button", { name: "Switch to " + mode + " mode" }).click();
  await toggle("dark");
  await page.locator(".sample").click();
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
  const heading = page.getByRole("heading", { name: "Ask your document" });
  await expect(heading).toHaveCSS("color", "rgb(250, 248, 255)");
  await page.getByRole("textbox").fill("Keep my draft");
  for (const mode of ["light", "dark"]) {
    await toggle(mode);
    await expect(heading).toHaveCSS(
      "color",
      mode === "dark" ? "rgb(250, 248, 255)" : "rgb(26, 24, 32)",
    );
    await expect(page.getByRole("textbox")).toHaveValue("Keep my draft");
    await expect
      .poll(() =>
        page.evaluate(() => {
          const top = document
            .querySelector(".ws-head")!
            .getBoundingClientRect().bottom;
          return [".ws-side", ".viewer", ".conversation"].every((selector) => {
            const rect = document
              .querySelector(selector)!
              .getBoundingClientRect();
            return (
              Math.abs(rect.top - top) < 1 &&
              Math.abs(rect.bottom - innerHeight) < 1
            );
          });
        }),
      )
      .toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 820 });
  await expect
    .poll(() =>
      page.evaluate(() => {
        const header = document
          .querySelector(".ws-head")!
          .getBoundingClientRect();
        const tabs = document.querySelector(".switch")!.getBoundingClientRect();
        return tabs.top - header.bottom;
      }),
    )
    .toBe(0);
  await page.setViewportSize({ width: 1512, height: 868 });
  await page.getByRole("link", { name: "Settings" }).click();
  await expect(page.getByLabel("Dark", { exact: true })).toBeChecked();
  await toggle("light");
  await page.reload();
  await expect(page.getByLabel("Light", { exact: true })).toBeChecked();
});

test("reloading a private PDF offers themed recovery actions", async ({
  page,
}) => {
  await page.goto("/workspace");
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
  await page
    .locator("input[type=file]")
    .setInputFiles("public/alpine-meadows.pdf");
  await expect(page).toHaveURL(/#upload$/);
  await page.reload();
  const card = page.locator('[data-slot="empty"]');
  await expect(card.getByRole("heading")).toHaveText("Reopen your PDF");
  const action = card.getByRole("button", { name: "Choose PDF" });
  await expect(action).toHaveCSS("background-color", "rgb(255, 209, 82)");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(card).toHaveCSS("background-color", "rgb(32, 30, 41)");
  await expect(action).toHaveCSS("color", "rgb(33, 25, 41)");
  await page.setViewportSize({ width: 390, height: 820 });
  await card.getByRole("button", { name: "Open sample" }).click();
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
});

for (const width of [375, 1440]) {
  test(`shared header and primary actions at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
    await page.route("https://accounts.google.com/gsi/client", (route) =>
      route.fulfill({ contentType: "application/javascript", body: "void 0" }),
    );
    for (const theme of ["light", "dark"]) {
      await page.goto("/");
      if (theme === "dark") {
        await page.getByRole("button", { name: "Switch to dark mode" }).click();
      }
      const header = page.locator(".site-header");
      const bounds = await header.boundingBox();
      const upload = page.getByRole("button", { name: "Upload PDF" });
      await expect(upload).toHaveCSS("height", "48px");
      await expect(upload).toHaveCSS("background-color", "rgb(255, 209, 82)");
      await page.keyboard.press("Tab");
      await upload.focus();
      await expect(upload).toHaveCSS("outline-width", "2px");
      await expect(upload).toHaveCSS(
        "outline-color",
        theme === "dark" ? "rgb(197, 171, 255)" : "rgb(118, 82, 207)",
      );
      await upload.hover();
      await expect(upload).toHaveCSS("background-color", "rgb(255, 198, 54)");
      await page.goto("/sign-in");
      await expect(page.locator("html")).toHaveClass(new RegExp(theme));
      await expect(header).toBeVisible();
      expect(await header.boundingBox()).toEqual(bounds);
      const guest = page.getByRole("link", { name: "Continue as guest" });
      await expect(guest).toHaveCSS("height", "48px");
      await expect(guest).toHaveCSS("background-color", "rgb(255, 209, 82)");
      if (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID === "doclens-test") {
        await expect(
          page.getByRole("button", { name: "Sign in with Google" }),
        ).toHaveCSS("height", "48px");
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
    }
  });
}
