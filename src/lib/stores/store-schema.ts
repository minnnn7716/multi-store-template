import type { FromSchema, JSONSchema } from "json-schema-to-ts";

const object = <const P extends Record<string, JSONSchema>, const R extends readonly (keyof P & string)[]>(properties: P, required: R) =>
  ({ type: "object", properties, required, additionalProperties: false }) as const;
const text = { type: "string", minLength: 1, pattern: "\\S" } as const;
const identifier = { type: "string", pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$" } as const;
const https = { type: "string", format: "uri", pattern: "^https://" } as const;
const image = object({
  src: { type: "string", pattern: "^(?:/(?!/)|https://)", description: "public 內的網站根路徑，或 HTTPS 圖片網址" },
  alt: { type: "string", description: "資訊圖片需描述；純裝飾圖片使用空字串" },
}, ["src", "alt"]);
const card = object({ name: text, description: text, image }, ["name", "description"]);

const hero = { oneOf: [object({
  layout: { const: "image-overlay" }, title: text, description: text, image,
}, ["layout", "title", "description", "image"])] } as const;

const service = { oneOf: [object({
  id: identifier, title: text, description: text, navLabel: text,
  layout: { const: "card-grid" },
  columns: { type: "integer", enum: [2, 3, 4], default: 3 },
  items: { type: "array", items: card },
}, ["id", "title", "description", "layout", "items"])] } as const;

const contactItem = { oneOf: [
  object({ type: { const: "phone" }, value: { type: "string", pattern: "^\\+?[0-9][0-9 ()-]{3,}$" } }, ["type", "value"]),
  object({ type: { const: "email" }, value: { type: "string", format: "email" } }, ["type", "value"]),
  object({ type: { const: "address" }, value: text, href: https }, ["type", "value"]),
  object({ type: { const: "line" }, value: text, href: https }, ["type", "value", "href"]),
] } as const;

export const storeSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  title: "店家網站設定",
  ...object({
    $schema: { type: "string" },
    name: text,
    storeSlug: identifier,
    selection: object({ backgroundImage: image }, ["backgroundImage"]),
    seo: object({ title: text, description: text }, ["title", "description"]),
    theme: object({
      primary: { type: "string", pattern: "^#[0-9a-fA-F]{6}$" },
      secondary: { type: "string", pattern: "^#[0-9a-fA-F]{6}$" },
      tertiary: { type: "string", pattern: "^#[0-9a-fA-F]{6}$" },
      font: object({
        category: { type: "string", enum: ["serif", "sans-serif"], description: "中文及載入失敗時的備援分類" },
        family: { ...text, pattern: "^(?!\\s*$)[^:;{}<>\\u0000-\\u001f]+$", examples: ["Noto Sans TC", "Noto Serif TC"], description: "Google Fonts 家族名稱；省略則只用系統字型。第四階段啟用遠端載入。" },
      }, ["category"]),
    }, ["primary", "secondary", "tertiary", "font"]),
    hero,
    services: { type: "array", items: service },
    contact: object({
      layout: { const: "image-split" }, image,
      items: { type: "array", items: contactItem, minItems: 1 },
      hours: { type: "array", items: object({ label: text, value: text }, ["label", "value"]), minItems: 1 },
    }, ["layout", "image", "items", "hours"]),
    footer: object({ text }, ["text"]),
  }, ["name", "storeSlug", "selection", "seo", "theme", "hero", "services", "contact", "footer"]),
} as const;

export type Store = FromSchema<typeof storeSchema>;
export type Hero = Store["hero"];
export type Service = Store["services"][number];
export type Contact = Store["contact"];
export type ContactItem = Contact["items"][number];
export type StoreImage = Hero["image"];
