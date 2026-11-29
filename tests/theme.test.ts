import assert from "node:assert/strict";
import test from "node:test";
import { contrast, foreground, systemFont } from "../src/lib/theme";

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
