import Ajv, { type ErrorObject } from "ajv";
import addFormats from "ajv-formats";
import { storeSchema, type Store } from "./store-schema";

const ajv = new Ajv({ allErrors: true, strict: true });
addFormats(ajv);
const validate = ajv.compile<Store>(storeSchema);

export type StoreDocument = { filename: string; source: string };

function fieldPath(error: ErrorObject): string {
  let pointer = error.instancePath;
  if (error.keyword === "required") pointer += `/${error.params.missingProperty}`;
  if (error.keyword === "additionalProperties") pointer += `/${error.params.additionalProperty}`;
  return pointer.split("/").filter(Boolean).map((part, i) => /^\d+$/.test(part) ? `[${part}]` : `${i ? "." : ""}${part}`).join("") || "$";
}

export function parseStoreDocuments(documents: StoreDocument[]): Store[] {
  const errors: string[] = [];
  const stores: Store[] = [];
  const slugs = new Map<string, string>();
  for (const { filename, source } of documents) {
    let data: unknown;
    try { data = JSON.parse(source); }
    catch (error) { errors.push(`${filename}: $: JSON 解析失敗：${(error as Error).message}`); continue; }
    if (!validate(data)) {
      errors.push(...(validate.errors ?? []).map(error => `${filename}: ${fieldPath(error)}: ${error.message}`));
      continue;
    }
    if (filename !== `${data.storeSlug}.json`) errors.push(`${filename}: storeSlug: 必須與檔名一致（${data.storeSlug}.json）`);
    const previous = slugs.get(data.storeSlug);
    if (previous) errors.push(`${filename}: storeSlug: 與 ${previous} 重複（${data.storeSlug}）`);
    slugs.set(data.storeSlug, filename);
    const ids = new Map<string, number>();
    data.services.forEach((service, index) => {
      const previousIndex = ids.get(service.id);
      if (previousIndex !== undefined) errors.push(`${filename}: services[${index}].id: 與 services[${previousIndex}].id 重複（${service.id}）`);
      ids.set(service.id, index);
    });
    stores.push(data);
  }
  if (errors.length) throw new Error(`店家設定驗證失敗：\n${errors.join("\n")}`);
  return stores.sort((a, b) => a.storeSlug.localeCompare(b.storeSlug, "en"));
}
