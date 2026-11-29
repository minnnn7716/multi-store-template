import { readStores } from "../src/lib/stores/repository";

try {
  const stores = await readStores();
  console.log(`店家設定與圖片檢查通過：${stores.length} 家（${stores.map(store => store.storeSlug).join("、")}）`);
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
}
