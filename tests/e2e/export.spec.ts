import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
test("download the active conversation locally on desktop and mobile", async ({
  page,
}) => {
  await page.goto("/workspace");
  await page.getByRole("button", { name: /fragile roots/ }).click();
  for (const ext of ["txt", "json"]) {
    if (ext === "json") {
      await page.setViewportSize({ width: 390, height: 820 });
      await page.getByRole("button", { name: "Chat", exact: true }).click();
    }
    await page.getByRole("button", { name: "Export conversation" }).click();
    if (ext === "json")
      await page.getByRole("button", { name: "JSON" }).click();
    const pending = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download ." + ext }).click();
    const download = await pending;
    expect(download.suggestedFilename()).toBe("Alpine meadows-chat." + ext);
    const data = await readFile(await download.path(), "utf8");
    expect(data).toContain("fragile roots");
    if (ext === "json") expect(JSON.parse(data).turns[0].pages).toContain(2);
    else expect(data).toContain("[Page 2]");
  }
});
