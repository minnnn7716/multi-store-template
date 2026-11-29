import { readFile, writeFile, mkdir } from "node:fs/promises";
import { storeSchema } from "../src/lib/stores/store-schema";

const filename = "schemas/store.schema.json";
const expected = JSON.stringify(storeSchema, null, 2) + "\n";
if (process.argv.includes("--write")) {
  await mkdir("schemas", { recursive: true });
  await writeFile(filename, expected);
  console.log(`已產生 ${filename}`);
} else {
  const actual = await readFile(filename, "utf8").catch(() => "");
  if (actual.replaceAll("\r\n", "\n") !== expected) { console.error(`${filename} 不是最新版本，請執行 npm run schema:generate`); process.exitCode = 1; }
  else console.log("Schema 與唯一契約來源一致。");
}
