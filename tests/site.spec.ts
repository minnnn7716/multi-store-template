import { test, expect } from "@playwright/test";
import { readFile, writeFile, unlink, rename } from "node:fs/promises";
import { contrast } from "../src/lib/theme";

test("入口與店家頁在手機／桌機可讀，連結與 404 正確", async ({ page }) => {
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ["/", "/florist", "/gym"]) {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: `test-results/${route === "/" ? "directory" : route.slice(1)}-${width}.png`, fullPage: true });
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

test("核心區塊、聯絡、SEO、語意與錨點", async ({ page }) => {
  for (const slug of ["florist", "gym"]) {
    const store = JSON.parse(await readFile(`data/stores/${slug}.json`, "utf8"));
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/${slug}`);
      await expect(page).toHaveTitle(store.seo.title);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", store.seo.description);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("[data-card]")).toHaveCount(3);
      await expect(page.locator("[data-service]")).toHaveCount(store.services.length);
      await expect(page.locator("nav")).toHaveCount(1);
      await expect(page.locator("main")).toHaveCount(1);
      await expect(page.locator("footer")).toContainText(store.footer.text);
      for (const item of store.contact.items) {
        const contact = page.locator("#contact");
        await expect(contact.locator(`[data-contact-icon="${item.type}"]`)).toHaveCount(1);
        const href = item.type === "phone" ? `tel:${item.value.replace(/[^\d+]/g, "")}` : item.type === "email" ? `mailto:${item.value}` : item.href;
        if (href) await expect(contact.getByRole("link", { name: item.value })).toHaveAttribute("href", href);
      }
      await page.getByRole("navigation").getByRole("link", { name: store.services[0].navLabel }).click();
      const box = await page.locator(`[data-service] h2`).first().boundingBox();
      expect(box!.y).toBeGreaterThanOrEqual(0);
      expect(box!.y).toBeLessThan(900);
      const font = await page.locator("[data-store]").evaluate(el => getComputedStyle(el).fontFamily);
      expect(font.endsWith(store.theme.font.category)).toBe(true);
    }
  }
});

test("卡片欄數、服務重排、主題隔離與 SEO 只需改 JSON", async ({ page }) => {
  const filename = "data/stores/florist.json";
  const original = await readFile(filename, "utf8");
  try {
    for (const columns of [undefined, 2, 3, 4]) {
      const data = JSON.parse(original);
      data.services[0].columns = columns;
      await writeFile(filename, JSON.stringify(data));
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto("/florist");
      for (const width of [375, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        const count = await page.locator("[data-card-grid]").evaluate(el => getComputedStyle(el).gridTemplateColumns.split(" ").length);
        expect(count).toBe(width === 375 ? 1 : columns ?? 3);
      }
    }
    const data = JSON.parse(original);
    data.services = [data.services[0], { ...structuredClone(data.services[0]), id: "extra", title: "新增區塊", navLabel: "新標籤" }];
    delete data.services[0].navLabel;
    data.services.reverse();
    data.theme.primary = "#ffffff";
    data.seo.description = "更新 SEO 驗證";
    await writeFile(filename, JSON.stringify(data));
    await page.goto("/florist");
    await expect(page.locator("[data-service] h2")).toHaveText(["新增區塊", data.services[1].title]);
    await expect(page.locator("nav a").first()).toHaveText("新標籤");
    await expect(page.locator("nav a").nth(1)).toHaveText(data.services[1].title);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", "更新 SEO 驗證");
    expect(await page.locator("[data-store]").evaluate(el => getComputedStyle(el).getPropertyValue("--brand-primary"))).toBe("#ffffff");
    await page.goto("/gym");
    expect(await page.locator("[data-store]").evaluate(el => getComputedStyle(el).getPropertyValue("--brand-primary"))).toBe("#183B47");
  } finally { await writeFile(filename, original); }
});

test("只修改 JSON 即可更新名稱／入口背景、新增移除店家與空集合", async ({ page }) => {
  const filename = "data/stores/florist.json";
  const original = await readFile(filename, "utf8");
  const data = JSON.parse(original);
  let added = false;
  try {
    data.name = "修改名稱驗證";
    data.selection.backgroundImage.src = "/images/florist-contact.svg";
    await writeFile(filename, JSON.stringify(data));
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "修改名稱驗證" })).toBeVisible();
    await expect(page.locator("[data-store-link]").first().locator("img")).toHaveAttribute("src", "/images/florist-contact.svg");
    await page.goto("/gym");
    await expect(page.getByText("動能訓練所", { exact: true }).first()).toBeVisible();
    await writeFile("data/stores/bakery.json", JSON.stringify({ ...data, name: "第三家店", storeSlug: "bakery" }), { flag: "wx" });
    added = true;
    await page.goto("/");
    await expect(page.locator("[data-store-link]")).toHaveCount(3);
    await page.goto("/bakery");
    await expect(page.getByText("第三家店", { exact: true }).first()).toBeVisible();
    await unlink("data/stores/bakery.json");
    added = false;
    expect((await page.goto("/bakery"))?.status()).toBe(404);
    await rename(filename, filename + ".test-backup");
    await rename("data/stores/gym.json", "data/stores/gym.json.test-backup");
    await page.goto("/");
    await expect(page.locator("[data-store-link]")).toHaveCount(0);
    await expect(page.getByText("目前尚無店家，請稍後再來。")).toBeVisible();
  } finally {
    await rename(filename + ".test-backup", filename).catch(() => {});
    await rename("data/stores/gym.json.test-backup", "data/stores/gym.json").catch(() => {});
    if (added) await unlink("data/stores/bakery.json");
    await writeFile(filename, original);
  }
});

test("版型矩陣及輪播首尾、鍵盤與單張", async ({ page }) => {
  const filename = "data/stores/florist.json";
  const original = await readFile(filename, "utf8");
  const data = JSON.parse(original);
  await page.clock.install();
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/gym");
    await expect(page.locator('[data-service-layout="text-only"] img')).toHaveCount(0);
    const hero = page.locator('[data-hero-layout="image-split"]');
    const photo = await hero.locator("img").boundingBox();
    const title = await hero.getByRole("heading").boundingBox();
    expect(width === 375 ? title!.y > photo!.y + photo!.height : title!.x > photo!.x + photo!.width).toBe(true);
    const colors = await page.locator('[data-contact-layout="image-overlay"] h2').evaluate(el => {
      const panel = el.parentElement!;
      return [getComputedStyle(panel).backgroundColor, getComputedStyle(el).color];
    });
    const toHex = (rgb: string) => "#" + rgb.match(/\d+/g)!.slice(0, 3).map(value => Number(value).toString(16).padStart(2, "0")).join("");
    expect(colors[0]).toMatch(/^rgb\(/);
    expect(contrast(toHex(colors[0]), toHex(colors[1]))).toBeGreaterThanOrEqual(4.5);

    await page.goto("/florist");
    await expect(page.locator('[data-hero-layout="image-overlay"]')).toBeVisible();
    await expect(page.locator('[data-service-layout="image-split"] img')).toBeVisible();
    await expect(page.locator('[data-contact-layout="image-split"]')).toBeVisible();
    const previous = page.getByRole("button", { name: "上一張" });
    const next = page.getByRole("button", { name: "下一張" });
    const status = page.getByRole("status").filter({ hasText: "共 3 張" });
    await expect(status).toContainText("第 1 張");
    await page.clock.runFor(10_000);
    await expect(status).toContainText("第 1 張");
    await previous.focus();
    await page.keyboard.press("Enter");
    await expect(status).toContainText("第 3 張");
    await expect(previous).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(next).toBeFocused();
    await page.keyboard.press("Space");
    await expect(status).toContainText("第 1 張");
    await expect(next).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(status).toContainText("第 2 張");
  }

  try {
    data.hero.layout = "image-only";
    delete data.hero.description;
    const carousel = data.services.find((item: { layout: string }) => item.layout === "carousel");
    carousel.items = [{ image: carousel.items[0].image }];
    await writeFile(filename, JSON.stringify(data));
    await page.goto("/florist");
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(page.locator('[data-hero-layout="image-only"] img')).toBeVisible();
      await expect(page.getByRole("heading", { level: 1, name: data.hero.title })).toHaveClass("sr-only");
      await expect(page.locator('[data-service-layout="carousel"] img')).toBeVisible();
      await expect(page.getByRole("button", { name: "下一張" })).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  } finally { await writeFile(filename, original); }
});
