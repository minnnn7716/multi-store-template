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

本機為避免 Turbopack 子程序問題，dev／build 使用官方 webpack 模式。啟動伺服器後可執行 `npm run test:e2e`，測試使用本機 Microsoft Edge。測試期間會暫改示範設定，完成時會還原。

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
| `openspec/specs/` | 目前版本的 OpenSpec 主規格 |
| `openspec/changes/archive/` | 五階段歸檔，包含 Proposal、Specs、Design 與 Tasks |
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

各階段結果見 [實作與驗證紀錄](docs/verification.md)，規格對照見 [規劃總覽](docs/spec-planning.md)。

## 切換版型與輪播

| 區塊 | `layout` | 必要內容 |
| --- | --- | --- |
| 主視覺 | `image-only` | `title`、`image`。移除 `description`，標題仍供輔助科技讀取 |
| 主視覺 | `image-overlay`、`image-split` | `title`、`image`、`description` |
| 服務 | `card-grid` | `items` 為卡片陣列，可設定 `columns` |
| 服務 | `image-split` | `image` |
| 服務 | `text-only` | `id`、`title`、`description` 等共同欄位，移除原版型的圖片或項目 |
| 服務 | `carousel` | `items` 至少一張，各項 `image` 必填，可選填 `title`、`description`、`href`、`linkLabel` |
| 聯絡 | `image-split`、`image-overlay` | `image`、`items`、`hours`，切換時可直接改 `layout` |

例如將花店 `hero.layout` 改成 `image-only`，刪除同層的 `description`，重新載入 `/florist` 即可看到純圖主視覺。

花店的「本季花藝」示範 React Slick Multiple Items。1024px 起顯示三張，768px 起顯示兩張。雙欄等高，標題和描述在左上，控制靠左欄底部，右側圖片最高 `46svh`。手機顯示一張，控制在輪播上方。可按上一張／下一張或用 Tab 搭配 Enter、Space，每次移動一張並首尾循環。所有卡片都能同時顯示時會隱藏控制。桌機區塊維持 `100svh`，較長的內容可在區塊內捲動。

輪播的每一筆 `items` 設定可以只放圖片，也可以加入圖片下方的小標、描述及連結。有 `href` 時，整張圖文卡片可點擊，連結文字旁會顯示右箭頭。`href` 接受 HTTPS 網址、例如 `/gym` 的站內路徑，或例如 `#contact` 的頁內錨點。若省略 `linkLabel`，連結文字會顯示「查看詳情」。

如要建立簡單子頁，將 `href` 填成 `/{storeSlug}/services/{itemSlug}`，其中 `itemSlug` 可填如 `apricot-bouquet` 的英文識別名稱。子頁主標取自同一筆卡片的 `title`，例如「暖杏花束子頁面」。

```json
{
  "image": { "src": "/images/florist-bouquet.svg", "alt": "暖杏色花束" },
  "title": "暖杏花束",
  "description": "以杏色花材搭配柔粉。",
  "href": "/florist/services/apricot-bouquet",
  "linkLabel": "了解更多"
}
```

導覽列固定在視窗頂端，依 `services` 的順序與 `navLabel` 建立連結，省略標籤時用 `title`。1024px 起直接顯示連結，較窄時用漢堡按鈕展開。選取連結或按 Escape 後收合。點擊服務或聯絡連結會平滑捲動，瀏覽器若設定減少動態效果則直接定位。

## 調整區塊配色與字型

在任一服務區塊加入 `"colors": { "background": "primary-100", "title": "primary-900", "description": "neutral-700" }`。可用 `primary`、`secondary`、`tertiary`、`neutral` 的 100 至 900 色階，以及 `black`、`white`。500 為原品牌色。預設背景為白色，服務標題採 `primary-900`。標題與描述對比低於 4.5:1 時，會改用對比較高的黑或白。

在 `theme.font.family` 填 Google Fonts 網站上顯示的家族名稱，例如 `Playfair Display`，並依家族選擇 `category` 為 `serif` 或 `sans-serif`。缺少中文字形、找不到字型或網路載入失敗時，對應分類的繁體中文系統字型會接替。刪除 `family` 可只用系統字型。驗證時可用瀏覽器開發工具檢查渲染字型，或封鎖 `fonts.googleapis.com`／`fonts.gstatic.com` 後重新載入。

## AI 使用、人工檢查與耗時

使用 Codex 協助需求整理、OpenSpec 規劃、程式與測試撰寫、本機 SVG 佔位素材及文件。由代理執行的檢查、發現的問題與修正會如實記錄於 `docs/verification.md`；未將代理檢查宣稱為使用者已完成人工驗收。

從建立專案骨架到交付驗證約 35 分鐘，包含套件安裝、環境排錯與測試。先前的規格規劃時間未另行追蹤。驗收以 Edge 和 375px／1280px 為主。若有更多時間，會加上其他瀏覽器、螢幕閱讀器實機測試與正式圖片最佳化。
