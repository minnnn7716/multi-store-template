import { readdir, readFile, access } from "node:fs/promises";
import path from "node:path";
import { parseStoreDocuments } from "./validation";
import type { Store } from "./store-schema";

async function verifyImages(value: unknown, filename: string, publicRoot: string, field = ""): Promise<void> {
  if (!value || typeof value !== "object") return;
  if ("src" in value && typeof value.src === "string" && value.src.startsWith("/")) {
    const target = path.resolve(publicRoot, `.${value.src}`);
    if (!target.startsWith(path.resolve(publicRoot) + path.sep)) throw new Error(`${filename}: ${field}.src: 圖片路徑超出 public`);
    try { await access(target); }
    catch { throw new Error(`${filename}: ${field}.src: 找不到本機圖片 ${value.src}`); }
  }
  await Promise.all(Object.entries(value).map(([key, item]) => verifyImages(item, filename, publicRoot, Array.isArray(value) ? `${field}[${key}]` : `${field ? field + "." : ""}${key}`)));
}

export async function readStores(directory = path.join(process.cwd(), "data/stores"), publicRoot = path.join(process.cwd(), "public")): Promise<Store[]> {
  const files = (await readdir(directory)).filter(name => name.endsWith(".json")).sort();
  const documents = await Promise.all(files.map(async filename => ({ filename, source: await readFile(path.join(directory, filename), "utf8") })));
  const stores = parseStoreDocuments(documents);
  await Promise.all(stores.map(store => verifyImages(store, `${store.storeSlug}.json`, publicRoot)));
  return stores;
}

export async function getStore(slug: string): Promise<Store | undefined> {
  return (await readStores()).find(store => store.storeSlug === slug);
}
