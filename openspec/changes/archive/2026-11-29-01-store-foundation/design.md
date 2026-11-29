# Design

## Context

目前只有 `docs/assignment.md`、`docs/requirements.md` 及已初始化的 OpenSpec，無套件、應用程式或既有主規格。動機見 proposal；所有下列程式路徑皆為預計建立，並非已存在。

## Goals / Non-Goals

**Goals:** 先固定核心 JSON 契約、可追溯診斷及一條可跑的資料到頁面路徑，讓初始範例可供人工審閱與修改。

**Non-Goals:** 不在此階段做完整商店區塊、色階、遠端字型、正式部署。本次規劃不安裝應用套件或產生功能程式。

## Decisions

### 1. 依檔案探索店家，入口與頁面共用讀取器

預定以 `data/stores/<storeSlug>.json` 儲存設定，範例 slug 為 `florist` 與 `gym`。伺服器端列舉目錄、解析並驗證全部檔案，再由同一集合產生 `/` 選項與 `src/app/[storeSlug]/page.tsx`；不維護第二份手動 registry。選項預設依 slug 升冪排序，避免檔案系統順序造成不穩定。

替代方案為寫死 import 清單，但會讓新增店家需要改程式，故不採用。JSON 修改在開發時重新讀取；正式模式需重建／重啟，不承諾線上熱更新。未知 slug 使用 Next.js not-found 行為；錯誤設定是開發診斷與建置失敗，不偽裝成不存在的店家。

### 2. 一份 Schema 來源衍生所有契約

預定 `src/lib/stores/store-schema.ts` 以 JSON Schema draft-07 的常數物件為唯一契約來源，依 `layout` 使用互斥 `oneOf` 分支。以 `json-schema-to-ts` 的 `FromSchema` 推導聯集，以 Ajv 執行同一 Schema，並輸出 `schemas/store.schema.json` 給編輯器。避免手寫型別與驗證各自演進。參考 [型別推導文件](https://github.com/ThomasAribart/json-schema-to-ts) 與 [Ajv draft-07 支援](https://ajv.js.org/json-schema.html)。

設定透過 `$schema: "../../schemas/store.schema.json"` 關聯；Schema 允許此中繼欄位。`npm run check:schema` 比對輸出是否最新，`npm run typecheck` 檢查推導與分支處理。跨檔名／跨項目的唯一性由額外檢查處理，不硬塞進 Schema。錯誤彙整格式包含檔案、JSON 路徑與原因；必要欄位錯誤補上缺失欄位名稱。

### 3. 核心資料契約

完整的規劃範例見 [JSON 參考](../../../../docs/store-config-examples.md)。這份 Markdown 範例供審閱，不是已建立的執行期設定。

| 資料 | 預定欄位與規則 |
| --- | --- |
| 識別 | `name` 非空；`storeSlug` 小寫英數與連字號，與檔名相同；`seo.title`、`seo.description` 非空 |
| 入口 | `selection.backgroundImage: { src, alt }`，和 `hero.image` 分開，背景為裝飾用途可用空 alt |
| 圖片 | `{ src, alt }`；初始素材放 `public/images/`，JSON 使用 `/images/...`；初始交付不依賴圖庫網路 |
| 主題 | 三個六位 HEX；`font: { category, family? }`；分類為 `serif`／`sans-serif`，第一階段範例省略 family |
| 主視覺 | 核心 `image-overlay`：`layout`、`title`、`description`、`image` |
| 服務 | 陣列，每項有錨點安全且同店唯一的 `id`、`title`、`description`、`navLabel?`；核心 `card-grid` 有 `items` 與選填 `columns`，卡片為 `{ name, description, image? }` |
| 聯絡 | 核心 `image-split`：`layout`、`image`、`items`、`hours`；項目為 `{ type, value, href? }`，type 為 `phone`／`email`／`address`／`line` |
| 連結 | phone、email 從 value 產生協定連結；line 必填 HTTPS href，address 可選 HTTPS 地圖 href；使用連結文字而非僅圖示 |
| 時間 | `hours: [{ label, value }]`，例如 `週一至週五`／`10:00–19:00`、`週日`／`休息`，依序顯示，不計算「目前營業中」或時區 |
| 頁尾 | `footer: { text }`，店名另外取自根層 name |

一般服務陣列長度由資料控制，不把「最終示範各三區塊」寫成引擎上限。卡片三張與最終服務三區塊是示範資料的驗收條件；輪播非空則屬版型契約，第三階段加入。第一階段即驗證完整核心資料，即使最小頁面只呈現店名與主標題。

### 4. 執行流程與少量有意義的驗證

使用 npm 及 lockfile 固定套件；實作時選擇相容的 Next.js、TypeScript、Tailwind v4 版本並記錄 Node 條件。預定指令：`npm run dev`、`npm run build`、`npm run start`、`npm run typecheck`、`npm run check:stores`、`npm run check:schema`。dev／build 均先檢查 Schema 與店家資料，伺服器讀取器也驗證重新讀到的設定。測試聚焦無效資料診斷、重複 ID／slug、契約一致性及路由結果，不為每個靜態樣式寫單元測試。

入口採語意連結、背景圖與不透明文字底板，從第一階段就檢查 375px／1280px 與鍵盤可用性。空集合時保留入口標題並顯示尚無店家訊息，不產生無效連結；這是防禦性呈現，正式範例仍要求兩店。

## Risks / Trade-offs

- [Schema 推導與 JSON 輸出可能落後] → 同源生成加上輸出比對，新增分支時一併驗證。
- [本機設定與部署環境路徑不同] → 讀取專案內目錄，對 public 素材使用網站根路徑；本案以可重建的 Next.js 執行環境交付。
- [初始化工具可能覆蓋現有文件] → 在空應用結構中建立骨架，保留 docs、openspec 與 Git 紀錄。

## Migration Plan

無既有應用需遷移。第一階段先交付範例與指南，再完成讀取、驗證、入口及最小路由；通過檢查、建置與手動入口驗收後記錄結果並集中提交。未通過時停留本階段；需撤回時回到上一個可驗證 commit，保留需求文件。
