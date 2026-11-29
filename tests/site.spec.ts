import { test, expect } from "@playwright/test";
import { readFile, writeFile, unlink, rename } from "node:fs/promises";

test("入口與店家頁在手機／桌機可讀，連結與 404 正確", async ({ page }) => {
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ["/", "/florist", "/gym"]) {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    await page.goto("/");
    await expect(page.locator("[data-store-link]")).toHaveCount(2);
    await page.keyboard.press("Tab");
    await expect(page.locator("[data-store-link]").first()).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/florist$/);
  }
  expect((await page.goto("/unknown-store"))?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "找不到這家店" })).toBeVisible();
});

test("只修改 JSON 即可更新名稱／入口背景、新增移除店家與空集合", async ({ page }) => {
  const filename = "data/stores/florist.json";
  const original = await readFile(filename, "utf8");
  const data = JSON.parse(original);
  try {
    data.name = "修改名稱驗證";
    data.selection.backgroundImage.src = "/images/florist-contact.svg";
    await writeFile(filename, JSON.stringify(data));
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "修改名稱驗證" })).toBeVisible();
    await expect(page.locator("[data-store-link]").first().locator("img")).toHaveAttribute("src", "/images/florist-contact.svg");
    await page.goto("/gym");
    await expect(page.getByText("動能訓練所", { exact: true }).first()).toBeVisible();
    await writeFile("data/stores/bakery.json", JSON.stringify({ ...data, name: "第三家店", storeSlug: "bakery" }));
    await page.goto("/");
    await expect(page.locator("[data-store-link]")).toHaveCount(3);
    await page.goto("/bakery");
    await expect(page.getByText("第三家店", { exact: true }).first()).toBeVisible();
    await unlink("data/stores/bakery.json");
    expect((await page.goto("/bakery"))?.status()).toBe(404);
    await rename(filename, filename + ".test-backup");
    await rename("data/stores/gym.json", "data/stores/gym.json.test-backup");
    await page.goto("/");
    await expect(page.locator("[data-store-link]")).toHaveCount(0);
    await expect(page.getByText("目前尚無店家，請稍後再來。")).toBeVisible();
  } finally {
    await rename(filename + ".test-backup", filename).catch(() => {});
    await rename("data/stores/gym.json.test-backup", "data/stores/gym.json").catch(() => {});
    await unlink("data/stores/bakery.json").catch(() => {});
    await writeFile(filename, original);
  }
});
