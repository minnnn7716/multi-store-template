import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { parseStoreDocuments } from "../src/lib/stores/validation";
import { readStores } from "../src/lib/stores/repository";

const original = JSON.parse(await readFile("data/stores/florist.json", "utf8"));
const document = (data: unknown, filename = "florist.json") => ({ filename, source: JSON.stringify(data) });

test("兩店有效設定、素材及每店至少三張服務卡片", async () => {
  const stores = await readStores();
  assert.deepEqual(stores.map(store => store.storeSlug), ["florist", "gym"]);
  for (const store of stores) assert.ok(store.services.some(service => service.layout === "card-grid" && service.items.length >= 3));
});

test("不合法的設定會回報檔名與欄位", () => {
  for (const [field, mutate] of [
    ["hero.image.src", (data: typeof original) => { delete data.hero.image.src; }],
    ["hero.layout", (data: typeof original) => { data.hero.layout = "missing"; }],
    ["theme.primary", (data: typeof original) => { data.theme.primary = "#123"; }],
    ["theme.font.category", (data: typeof original) => { data.theme.font.category = "script"; }],
    ["services[0].columns", (data: typeof original) => { data.services[0].columns = 5; }],
    ["contact.items[0].type", (data: typeof original) => { data.contact.items[0].type = "fax"; }],
  ] as const) {
    const data = structuredClone(original);
    mutate(data);
    assert.throws(() => parseStoreDocuments([document(data)]), error => error instanceof Error && error.message.includes("florist.json") && error.message.includes(field));
  }
  assert.throws(() => parseStoreDocuments([{ filename: "broken.json", source: "{" }]), /broken.json.*JSON 解析失敗/);
});

test("跨欄位識別值驗證與新增店家不需 registry", () => {
  const duplicate = structuredClone(original);
  duplicate.services.push(structuredClone(duplicate.services[0]));
  assert.throws(() => parseStoreDocuments([document(duplicate)]), /services\[1\].id.*重複/);
  assert.throws(() => parseStoreDocuments([document(original, "other.json")]), /storeSlug.*檔名一致/);
  assert.throws(() => parseStoreDocuments([document(original), document(original, "other.json")]), /storeSlug.*重複/);
  const third = { ...original, name: "第三家店", storeSlug: "bakery" };
  assert.equal(parseStoreDocuments([document(original), document(third, "bakery.json")]).length, 2);
  assert.deepEqual(parseStoreDocuments([]), []);
});

test("字型家族可擴充，分類與輸入格式仍受驗證", () => {
  const data = structuredClone(original);
  data.theme.font.family = "A New Font Family";
  assert.equal(parseStoreDocuments([document(data)])[0].theme.font.family, "A New Font Family");
  for (const invalid of ["   ", "https://example.com/font.css", "serif; color:red"]) {
    data.theme.font.family = invalid;
    assert.throws(() => parseStoreDocuments([document(data)]), /theme.font.family/);
  }
});
