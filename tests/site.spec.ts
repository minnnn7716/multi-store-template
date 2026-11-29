import { test, expect } from "@playwright/test";
import { readFile, writeFile, unlink, rename } from "node:fs/promises";
import { contrast, fontStylesheet, storePalette } from "../src/lib/theme";

function rgbToHex(rgb: string): string {
  return "#" + rgb.match(/\d+/g)!.slice(0, 3).map(value => Number(value).toString(16).padStart(2, "0")).join("");
}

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
      const navbar = page.locator("[data-store-navbar]");
      const toggle = page.getByRole("button", { name: "開啟選單" });
      if (width === 375) await toggle.click();
      else await expect(toggle).toHaveCount(0);
      for (const item of store.contact.items) {
        const contact = page.locator("#contact");
        await expect(contact.locator(`[data-contact-icon="${item.type}"]`)).toHaveCount(1);
        const href = item.type === "phone" ? `tel:${item.value.replace(/[^\d+]/g, "")}` : item.type === "email" ? `mailto:${item.value}` : item.href;
        if (href) await expect(contact.getByRole("link", { name: item.value })).toHaveAttribute("href", href);
      }
      await page.getByRole("navigation").getByRole("link", { name: store.services[0].navLabel }).click();
      const serviceHeading = page.locator("[data-service] h2").first();
      await expect(serviceHeading).toBeInViewport();
      await expect.poll(() => navbar.evaluate(el => el.getBoundingClientRect().top)).toBe(0);
      await expect.poll(async () => {
        const section = await page.locator("[data-service]").first().boundingBox();
        const header = await navbar.boundingBox();
        return Math.abs(section!.y - header!.y - header!.height);
      }).toBeLessThanOrEqual(1);
      await expect.poll(() => serviceHeading.evaluate(el => el.getBoundingClientRect().top)).toBeGreaterThan((await navbar.boundingBox())!.height);
      const font = await page.locator("[data-store]").evaluate(el => getComputedStyle(el).fontFamily);
      expect(font.endsWith(store.theme.font.category)).toBe(true);
    }
  }
});

test("固定頂端與手機漢堡選單，錨點保留平滑捲動與焦點", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  const toggle = page.locator('button[aria-controls="store-navigation"]');
  const nav = page.getByRole("navigation", { name: "店家導覽" });
  const header = page.locator("[data-store-navbar]");
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/florist");
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe(reducedMotion === "reduce" ? "auto" : "smooth");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(nav).toBeHidden();
    await toggle.press("Enter");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(nav).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(nav.getByRole("link").first()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(nav).toBeHidden();
    await expect(toggle).toBeFocused();

    await toggle.click();
    await nav.getByRole("link", { name: "聯絡資訊" }).press("Enter");
    await expect(page).toHaveURL(/#contact$/);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(nav).toBeHidden();
    await expect(page.locator("#contact")).toBeFocused();
    await expect(page.locator("#contact h2")).toBeInViewport();
    await expect.poll(() => header.evaluate(el => el.getBoundingClientRect().top)).toBe(0);
    const heading = await page.locator("#contact h2").boundingBox();
    expect(heading!.y).toBeGreaterThan((await header.boundingBox())!.height);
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
  const carouselConfig = data.services.find((item: { layout: string }) => item.layout === "carousel");
  await page.clock.install();
  for (const [width, visibleCount] of [[375, 1], [900, 2], [1280, 3]]) {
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
    expect(colors[0]).toMatch(/^rgb\(/);
    expect(contrast(rgbToHex(colors[0]), rgbToHex(colors[1]))).toBeGreaterThanOrEqual(4.5);

    await page.goto("/florist");
    await expect(page.locator('[data-hero-layout="image-overlay"]')).toBeVisible();
    await expect(page.locator('[data-service-layout="image-split"] img')).toBeVisible();
    await expect(page.locator('[data-contact-layout="image-split"]')).toBeVisible();
    const carousel = page.locator('[data-service-layout="carousel"]');
    const track = carousel.locator(".slick-slider");
    await expect(track.locator(".slick-slide.slick-active")).toHaveCount(visibleCount);
    const intro = (await carousel.locator("header").boundingBox())!;
    const pictures = (await track.boundingBox())!;
    expect(width === 375 ? pictures.y >= intro.y + intro.height : pictures.x >= intro.x + intro.width).toBe(true);
    const first = carousel.locator(".slick-active article").first();
    const [image, heading] = await Promise.all([first.locator("img").boundingBox(), first.locator("h3").boundingBox()]);
    expect(heading!.y).toBeGreaterThan(image!.y + image!.height);
    expect(image!.height).toBeLessThanOrEqual(image!.width);
    if (width > 375) {
      const controls = (await carousel.getByRole("button", { name: "下一張" }).boundingBox())!;
      expect(intro.height).toBeCloseTo(pictures.height);
      expect(intro.y + intro.height - controls.y - controls.height).toBeCloseTo(8);
      expect(image!.height).toBeLessThanOrEqual(900 * 0.46);
    }
    await expect(first.locator("p")).toHaveText(carouselConfig.items[0].description);
    const detailLink = first.getByRole("link", { name: "了解更多：暖杏花束" });
    await expect(detailLink).toHaveAttribute("href", carouselConfig.items[0].href);
    await expect(detailLink.getByText("了解更多", { exact: true })).toBeVisible();
    await expect(detailLink.locator('svg[aria-hidden="true"]')).toBeVisible();
    if (visibleCount === 3) await expect(carousel.locator(".slick-active article").nth(2).locator("h3, p, a")).toHaveCount(0);
    await expect.poll(() => carousel.locator('a[href="#service-weddings"]').evaluateAll(links => links.length > 0 && links.every(link => link.closest("[inert]")))).toBe(true);
    if (width === 1280) {
      await carousel.screenshot({ path: "test-results/florist-carousel-1280.png" });
      for (const height of [900, 560]) {
        await page.setViewportSize({ width, height });
        expect((await carousel.boundingBox())!.height).toBe(height);
      }
    }
    const previous = carousel.locator("header").getByRole("button", { name: "上一張" });
    const next = carousel.locator("header").getByRole("button", { name: "下一張" });
    const status = carousel.getByRole("status").filter({ hasText: `共 ${carouselConfig.items.length} 張` });
    await expect(status).toContainText("第 1 張");
    await page.clock.runFor(10_000);
    await expect(status).toContainText("第 1 張");
    await previous.focus();
    await page.keyboard.press("Enter");
    await expect(status).toContainText(`第 ${carouselConfig.items.length} 張`);
    await expect(carousel.getByRole("link", { name: /查看詳情\s*：花瓶小景/ })).toHaveAttribute("href", "#service-weddings");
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
    carouselConfig.items = carouselConfig.items.slice(0, 3);
    await page.setViewportSize({ width: 1280, height: 900 });
    await writeFile(filename, JSON.stringify(data));
    await page.goto("/florist");
    await expect(page.locator('[data-service-layout="carousel"] article')).toHaveCount(3);
    await expect(page.getByRole("button", { name: "下一張" })).toHaveCount(0);

    data.hero.layout = "image-only";
    delete data.hero.description;
    carouselConfig.items = [{ image: carouselConfig.items[0].image }];
    carouselConfig.description = carouselConfig.description.repeat(120);
    await writeFile(filename, JSON.stringify(data));
    await page.goto("/florist");
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(page.locator('[data-hero-layout="image-only"] img')).toBeVisible();
      await expect(page.getByRole("heading", { level: 1, name: data.hero.title })).toHaveClass("sr-only");
      await expect(page.locator('[data-service-layout="carousel"] img')).toBeVisible();
      await expect(page.getByRole("button", { name: "下一張" })).toHaveCount(0);
      const section = page.locator('[data-service-layout="carousel"]');
      if (width === 1280) {
        expect((await section.boundingBox())!.height).toBe(900);
        expect(await section.evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true);
        expect(await section.evaluate(el => { el.scrollTo({ top: el.scrollHeight, behavior: "instant" }); return el.scrollTop; })).toBeGreaterThan(0);
      } else expect((await section.boundingBox())!.height).toBeGreaterThan(900);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  } finally { await writeFile(filename, original); }
});

test("整張輪播卡片連結、框內縮放與動態子頁", async ({ page }) => {
  const detailPath = "/florist/services/apricot-bouquet";
  const detailHeading = page.getByRole("heading", { level: 1, name: "暖杏花束子頁面" });

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/florist");
  const carousel = page.locator('[data-service-layout="carousel"]');
  await expect(carousel.locator(".slick-active article")).toHaveCount(3);
  const link = carousel.getByRole("link", { name: "了解更多：暖杏花束" });
  const frame = link.locator("img").locator("..");
  const heading = link.getByRole("heading", { name: "暖杏花束" });
  const description = link.getByText("以杏色花材搭配柔粉，適合日常送禮。");
  const image = link.locator("img");
  await description.scrollIntoViewIfNeeded();
  const frameSize = () => frame.evaluate(el => [el.clientWidth, el.clientHeight]);
  const size = await frameSize();
  const color = await heading.evaluate(el => getComputedStyle(el).color);
  await description.hover();
  await expect(heading).not.toHaveCSS("color", color);
  await expect(frame).toHaveCSS("overflow", "hidden");
  await expect(image).toHaveCSS("scale", "1.05");
  expect(await frameSize()).toEqual(size);

  const plainCard = carousel.locator(".slick-active article").filter({ hasText: "春日花束" });
  await plainCard.hover();
  await expect(plainCard.getByRole("link")).toHaveCount(0);
  await expect(plainCard.locator("img")).toHaveCSS("scale", "none");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await image.hover();
  await expect(image).toHaveCSS("scale", "none");
  await image.click();
  await expect(page).toHaveURL(detailPath);
  await expect(detailHeading).toBeVisible();

  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/florist");
  await description.click();
  await expect(detailHeading).toBeVisible();
  await page.reload();
  await expect(detailHeading).toBeVisible();
  await page.goto("/florist");
  await link.focus();
  await page.keyboard.press("Enter");
  await expect(detailHeading).toBeVisible();
  expect((await page.goto("/florist/services/unknown"))?.status()).toBe(404);
  expect((await page.goto("/gym/services/apricot-bouquet"))?.status()).toBe(404);
});

test("色階在頁面生效並修正低對比文字", async ({ page }) => {
  const filename = "data/stores/florist.json";
  const original = await readFile(filename, "utf8");
  const data = JSON.parse(original);
  const gym = JSON.parse(await readFile("data/stores/gym.json", "utf8"));
  try {
    data.theme.primary = "#8a7c66";
    data.services[0].colors = { background: "white", title: "neutral-100", description: "neutral-700" };
    data.services[1].colors = { background: "primary-100", title: "primary-900", description: "neutral-800" };
    await writeFile(filename, JSON.stringify(data));
    const palette = storePalette(data.theme);
    await page.goto("/florist", { waitUntil: "domcontentloaded" });
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const first = page.locator("[data-service]").first();
      expect(rgbToHex(await first.evaluate(el => getComputedStyle(el).backgroundColor))).toBe("#ffffff");
      expect(rgbToHex(await first.getByRole("heading", { level: 2 }).evaluate(el => getComputedStyle(el).color))).toBe("#000000");
      expect(rgbToHex(await first.locator("header p").evaluate(el => getComputedStyle(el).color))).toBe(palette["neutral-700"]);
      const second = page.locator("[data-service]").nth(1);
      expect(rgbToHex(await second.evaluate(el => getComputedStyle(el).backgroundColor))).toBe(palette["primary-100"]);
      expect(rgbToHex(await second.locator("h2").evaluate(el => getComputedStyle(el).color))).toBe(palette["primary-900"]);
      const carouselTitle = page.locator('[data-service-layout="carousel"] h2');
      expect(rgbToHex(await carouselTitle.evaluate(el => getComputedStyle(el).color))).toBe(palette["primary-900"]);
      expect(rgbToHex(await page.locator("#page-title").evaluate(el => getComputedStyle(el).color))).toBe("#000000");
      const [background, foreground] = await page.getByRole("button", { name: "下一張" }).evaluate(el => [getComputedStyle(el).backgroundColor, getComputedStyle(el).color]);
      expect(rgbToHex(background)).toBe(palette["primary-700"]);
      expect(contrast(rgbToHex(background), rgbToHex(foreground))).toBeGreaterThanOrEqual(4.5);
    }
    await page.goto("/gym");
    const darkSection = page.locator('[data-service-layout="text-only"]');
    expect(rgbToHex(await darkSection.evaluate(el => getComputedStyle(el).backgroundColor))).toBe("#171717");
    expect(rgbToHex(await darkSection.locator("header p").evaluate(el => getComputedStyle(el).color))).toBe("#ffffff");
    expect((await page.locator("[data-store]").evaluate(el => getComputedStyle(el).getPropertyValue("--store-primary-100"))).trim()).toBe(storePalette(gym.theme)["primary-100"]);
  } finally { await writeFile(filename, original); }
});

test("任意 Google Fonts 家族、混合字形與載入失敗備援", async ({ page }) => {
  const filename = "data/stores/florist.json";
  const original = await readFile(filename, "utf8");
  const data = JSON.parse(original);
  const cssUrl = "https://fonts.googleapis.com/**";
  const fileUrl = "https://fonts.gstatic.com/**";
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("DOM.enable");
  await cdp.send("CSS.enable");
  const textSelector = '[data-service-layout="card-grid"] header p';
  data.services[0].description = "Hello 花藝";
  try {
    for (const [family, category] of [["Playfair Display", "serif"], ["Roboto", "sans-serif"]]) {
      data.theme.font = { family, category };
      await writeFile(filename, JSON.stringify(data));
      const stylesheet = page.waitForResponse(response => response.url().startsWith("https://fonts.googleapis.com/css2?") && new URL(response.url()).searchParams.get("family") === family);
      await page.goto("/florist");
      expect((await stylesheet).status()).toBe(200);
      expect(await page.evaluate(async familyName => (await document.fonts.load(`16px ${JSON.stringify(familyName)}`, "Hello")).length, family)).toBeGreaterThan(0);
      const { root } = await cdp.send("DOM.getDocument");
      const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector: textSelector });
      const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
      expect(fonts.some(font => font.isCustomFont && font.familyName.includes(family))).toBe(true);
      expect(fonts.some(font => !font.isCustomFont && font.glyphCount >= 2)).toBe(true);
      expect(await page.locator(textSelector).evaluate(el => getComputedStyle(el).fontFamily)).toMatch(new RegExp(`, ${category}$`));
      console.log(`${family} (${category}): ${fonts.map(font => `${font.familyName} (${font.glyphCount} glyphs)`).join(", ")}`);
    }

    for (const url of [cssUrl, fileUrl]) {
      await page.route(url, route => route.abort());
      const blocked = page.waitForEvent("requestfailed", { predicate: request => request.url().startsWith(url.slice(0, -2)) });
      await page.reload();
      await blocked;
      await expect(page.locator(textSelector)).toBeVisible();
      await expect(page.getByRole("link", { name: "聯絡資訊" })).toBeVisible();
      await page.unroute(url);
    }

    data.theme.font.family = "Nonexistent Store Demo Font";
    await writeFile(filename, JSON.stringify(data));
    const missingUrl = fontStylesheet(data.theme.font.family)!;
    await page.goto("/florist?font-check=missing");
    await expect(page.locator('link[href*="fonts.googleapis.com"]')).toHaveAttribute("href", missingUrl);
    await expect(page.locator(textSelector)).toHaveText("Hello 花藝");
    const { root } = await cdp.send("DOM.getDocument");
    const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector: textSelector });
    expect((await cdp.send("CSS.getPlatformFontsForNode", { nodeId })).fonts.every(font => !font.isCustomFont)).toBe(true);

    await page.goto("/gym");
    await expect(page.locator('link[href*="fonts.googleapis.com"]')).toHaveCount(0);
  } finally { await writeFile(filename, original); }
});
