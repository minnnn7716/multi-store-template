import assert from "node:assert/strict";
import test from "node:test";
import { contrast, fontStylesheet, foreground, readableText, storePalette, systemFont } from "../src/lib/theme";
import { colorTokens } from "../src/lib/color-tokens";

test("黑白對比與不同實際填色的前景至少 4.5:1", () => {
  assert.equal(contrast("#000000", "#ffffff"), 21);
  for (const color of ["#ffffff", "#000000", "#805A64", "#D8BC98", "#183B47", "#B6CC54", "#777777"]) {
    assert.ok(contrast(color, foreground(color)) >= 4.5);
  }
});

test("中文系統備援以正確分類結尾", () => {
  assert.ok(systemFont("serif").endsWith(", serif"));
  assert.ok(systemFont("sans-serif").endsWith(", sans-serif"));
});

test("色階完整、可重現且與各店基礎色獨立", () => {
  const brand = { primary: "#805A64", secondary: "#637861", tertiary: "#D8BC98", font: { category: "serif" as const } };
  const palette = storePalette(brand);
  assert.deepEqual(Object.keys(palette), [...colorTokens]);
  assert.deepEqual(palette, storePalette(brand));
  assert.equal(palette["primary-500"], brand.primary);
  assert.notEqual(palette["primary-700"], storePalette({ ...brand, primary: "#000000" })["primary-700"]);
  assert.equal(palette.black, "#000000");
  assert.equal(palette.white, "#ffffff");
});

test("保留達標文字並以黑白修正低對比", () => {
  assert.equal(readableText("#ffffff", "#777777"), "#000000");
  assert.equal(readableText("#ffffff", "#767676"), "#767676");
  assert.equal(readableText("#000000", "#101010"), "#ffffff");
});

test("只用家族名稱組成固定的 Google Fonts 請求", () => {
  assert.equal(fontStylesheet(), undefined);
  const url = new URL(fontStylesheet(" Playfair Display ")!);
  assert.equal(url.origin, "https://fonts.googleapis.com");
  assert.equal(url.searchParams.get("family"), "Playfair Display");
  assert.equal(url.searchParams.get("display"), "swap");
});
