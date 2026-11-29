# 一套版型，兩家店

以 Next.js App Router、TypeScript、Tailwind CSS v4 與本機 JSON 建立共用店家網站。所有店家、聯絡資料及插圖均為虛構示範；不含後端或管理介面。

## 安裝與執行

環境：Node.js 22 以上、npm；開發環境使用 Node 24。從專案根目錄執行：

```sh
npm ci
npm run dev
```

開啟 http://127.0.0.1:3000。正式模式使用：

```sh
npm run typecheck
npm run check:schema
npm run check:stores
npm test
npm run build
npm run start
```

`dev` 與 `build` 會先檢查 Schema 與全部店家設定。有錯誤時指出檔案與欄位，修正後重跑。修改 JSON 在開發模式重載即可看到；正式模式請重新建置／啟動，不提供遠端熱更新。

本機為避免 Turbopack 子程序問題，dev／build 使用官方 webpack 模式。瀏覽器檢查可在啟動伺服器後執行 `npm run test:e2e`；預設使用已安裝的 Microsoft Edge，不需另外下載測試瀏覽器。

## 範例與目錄

| 路徑 | 用途 |
| --- | --- |
| `data/stores/florist.json` | 花日花藝，網址 `/florist` |
| `data/stores/gym.json` | 動能訓練所，網址 `/gym` |
| `public/images/` | 隨專案提供的 SVG 佔位插圖，可替換成照片 |
| `src/app/` | `/` 店家入口、`/[storeSlug]` 共用店家頁面與 404 |
| `src/lib/stores/` | 唯一資料契約、型別推導、驗證、檔案讀取 |
| `schemas/store.schema.json` | 從契約生成，供 VS Code 使用，不手動維護 |
| `scripts/` | Schema 生成／檢查、店家檢查 |
| `tests/` | 設定、路由與互動的驗證 |
| `openspec/changes/` | 五階段 Proposal、Specs、Design、Tasks |
| `docs/verification.md` | 實際檢查、修正與提交紀錄 |

`/` 依 JSON 筆數顯示選項，每家選項有自己的背景。無效 slug 回傳 404。新增店家不維護第二份路由或 import 清單。

## 如何修改 JSON

直接複製 `data/stores/florist.json` 或 `gym.json` 作為範例；JSON 不支援註解或省略符號。`$schema` 已關聯本機 Schema，VS Code 可提供固定選項補全與錯誤提示。

| 欄位 | 必要性與用途 |
| --- | --- |
| name、storeSlug | 必填；slug 使用小寫英數與連字號，且與檔名相同、各店唯一 |
| selection.backgroundImage | 必填 `{ src, alt }`，只影響入口選項背景 |
| seo.title、seo.description | 必填；店家個別標題與描述 |
| theme | primary／secondary／tertiary 為六位 HEX；font.category 必填 serif 或 sans-serif，family 選填 Google Fonts 名稱 |
| hero | layout、title、image 等，必要欄位依版型決定 |
| services | 依順序顯示；每項 id 唯一且穩定，title／description／layout 必填，navLabel 選填，省略使用 title |
| card-grid.items | 卡片 name／description 必填，image 選填；columns 選填 2／3／4，預設 3 |
| contact | layout、image、items、hours；phone／email 用 value 產生連結，address 的 href 選填，line 的 HTTPS href 必填 |
| hours | 依 label／value 顯示文字，休息日填「休息」；不計算即時營業狀態 |
| footer.text | 必填；店名由根層 name 共用 |

常見調整：

1. **改店名**：修改 `name`，入口與該店頁面同步更新。
2. **換入口背景**：修改 `selection.backgroundImage.src`；不需修改 `hero.image`。
3. **換照片**：放到 `public/images/`，JSON 使用 `/images/檔名.jpg`。資訊圖片填描述性 alt；裝飾圖片使用空字串。也可填 HTTPS 圖片網址，本機檢查不下載遠端圖片。
4. **改配色**：例如 `theme.primary` 改為 `#305C48`，三位 HEX 不接受。
5. **改服務卡片**：修改 `services` 中卡片區塊的 `items`，或設定 `columns: 2`；示範仍保留至少三張卡片。
6. **新增店家**：複製 JSON 為 `bakery.json`，將 `storeSlug` 改為 `bakery`，修改內容後執行 `npm run check:stores`。開發時重載入口即可新增選項；正式模式需重建。

修改 `src/lib/stores/store-schema.ts` 的契約時，執行 `npm run schema:generate` 再做型別、Schema 與資料檢查。型別由同一 Schema 推導，避免手寫兩套規則。

## 分階段驗證

| 階段 | 可驗證的內容 |
| --- | --- |
| 01 | 完整核心 JSON、補全及錯誤診斷、入口筆數與背景、最小頁面的店名／主標題、404 |
| 02 | 核心區塊、卡片欄數、聯絡、導覽、基礎配色與系統字型、響應式及 SEO |
| 03 | 所有版型、輪播、各店三個服務區塊 |
| 04 | 完整色階、區塊選色與對比修正、Google Fonts 與中文備援 |
| 05 | 完整回歸與交付紀錄 |

各階段實際結果見驗證紀錄，規格完整對照見 [規劃總覽](docs/spec-planning.md)。第一階段最小頁面不會顯示完整卡片或配色，請依階段檢查。

## AI 使用、人工檢查與耗時

使用 Codex 協助需求整理、OpenSpec 規劃、程式與測試撰寫、本機 SVG 佔位素材及文件。由代理執行的檢查、發現的問題與修正會如實記錄於 `docs/verification.md`；未將代理檢查宣稱為使用者已完成人工驗收。

本次開發時間及未完成項目會在各階段完成時更新；規劃時間未追蹤，不虛填。若有更多時間，可加入遠端內容管理、圖片最佳化與更多瀏覽器／輔助科技測試；這些不在本次範圍。
