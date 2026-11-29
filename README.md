# 客製化模板電商網站

以 Next.js App Router、TypeScript、Tailwind CSS v4 與本機 JSON 建立共用店家網站。所有店家、聯絡資料及插圖均為 CC0 素材照片；不含後端或管理介面。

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


## 資料夾結構

```text
multi-store-template/
├── data/
│   └── stores/
│       ├── florist.json
│       └── gym.json
├── public/
│   └── images/
├── src/
│   ├── app/
│   │   ├── page.tsx
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   ├── not-found.tsx
│   │   └── [storeSlug]/
│   │       ├── page.tsx
│   │       └── services/
│   │           └── [itemSlug]/
│   │               └── page.tsx
│   ├── components/
│   │   └── store/
│   └── lib/
│       ├── stores/
│       ├── theme.ts
│       └── color-tokens.ts
├── schemas/
│   └── store.schema.json
├── scripts/
├── tests/
├── openspec/
│   ├── specs/
│   └── changes/
│       └── archive/
└── docs/
```

| 資料夾 | 用途 |
| --- | --- |
| `data/stores/` | 每家店一份 JSON，集中設定店名、主視覺、服務、聯絡資訊與主題。`florist.json` 對應花日花藝 `/florist`，`gym.json` 對應動能訓練所 `/gym`。 |
| `public/images/` | 存放店家照片與插圖，頁面和 JSON 以 `/images/檔名` 引用。 |
| `src/app/` | 定義頁面路由、全站版面與樣式。`page.tsx` 是店家入口，`[storeSlug]/` 是共用店家頁面，底下的 `services/[itemSlug]/` 提供服務子頁，`not-found.tsx` 處理 404。 |
| `src/components/store/` | 共用店家畫面元件，包含區塊版型、導覽列與輪播。 |
| `src/lib/` | 共用邏輯。`stores/` 負責資料契約、型別推導、驗證與 JSON 讀取；`theme.ts` 和 `color-tokens.ts` 處理主題與色彩。 |
| `schemas/` | 存放從資料契約生成的 `store.schema.json`，供 VS Code 提供 JSON 補全與檢查，不手動維護。 |
| `scripts/` | Schema 生成與檢查、店家設定檢查，以及 HTTP 基本驗證腳本。 |
| `tests/` | 驗證店家設定、主題邏輯、頁面路由與互動行為。 |
| `openspec/` | `specs/` 保存目前版本的主規格，`changes/archive/` 保存各階段已歸檔的提案、規格、設計與任務。 |
| `docs/` | 需求、規劃與設定範例等文件；`verification.md` 記錄實際檢查、修正與提交結果。 |

`/` 依 JSON 筆數顯示選項，每家選項有自己的背景。無效 slug 回傳 404。新增店家不維護第二份路由或 import 清單。

## 設定檔的設計想法

我希望以資料驅動共用元件，讓不同店家共用同一套程式，再透過設定檔呈現各自的內容與風格，減少重複開發。

每家店使用一份 JSON，集中管理文字、圖片、SEO、配色與字型。主視覺、服務及聯絡區塊可透過 `layout` 選擇預設版型，服務區塊則依 `services` 陣列的順序顯示，導覽連結也跟著產生。例如，同一個服務區塊可以選擇卡片、圖文並排或輪播，再用參數調整卡片欄數與區塊顏色。

這樣既能保留版面變化，也方便維護：新增店家、修改內容或切換既有版型時，主要調整 JSON 即可；若要加入全新版型，仍需擴充元件與設定規則。

為了減少設定錯誤，TypeScript 型別與 JSON Schema 使用同一份定義。編輯器可提供選項提示，開發及建置前也會檢查設定，協助找出缺少欄位、無效版型或圖片路徑等問題。

## AI 使用狀況與問題修正

### AI 使用狀況

考量 1.5～2 小時的實作時間，我使用 AI 協助整理需求與實作，希望在有限時間內呈現主要設計想法。

先透過 ChatGPT 將面試題目整理為 [assignment.md](docs/assignment.md)，再將我的規劃整理為 [requirements.md](docs/requirements.md)。接著使用 Codex 搭配 OpenSpec Skill，將需求轉為規格、設計與任務，採用 SDD（規格驅動開發）的方式進行。

我負責提出需求、確認規劃與回饋畫面調整；Codex 協助撰寫程式、測試及文件，並執行檢查。OpenSpec 用來管理規格與任務，實際程式由 Codex 撰寫。

經討論後，分成五個階段逐步實作與驗證：

| 階段 | 主要內容 |
| --- | --- |
| 01 | 店家 JSON、設定驗證、入口與動態路由、404 |
| 02 | 核心區塊、聯絡與導覽、基礎配色、響應式及 SEO |
| 03 | 完整版型、輪播與服務區塊組合 |
| 04 | 品牌色階、文字對比修正、Google Fonts 與中文字型備援 |
| 05 | 整體回歸測試與交付文件 |

各階段結果見 [實作與驗證紀錄](docs/verification.md)，規格對照見 [規劃總覽](docs/spec-planning.md)。紀錄中的自動測試與瀏覽器檢查由 Codex 執行，不代表我已完成人工驗收。

### 需求調整與問題修正

採用 SDD 開發時，我會先檢視 Codex 搭配 OpenSpec 整理的規格文件，確認是否符合原先規劃；若有差異，先修正規格，再進行實作。開發過程中，也會要求 Codex 執行測試與檢查。

實作後，我會檢視成果是否符合預期，針對不符合需求或需要調整的地方提出回饋，再由 Codex 修改程式，並同步更新相關規格，讓文件與實作保持一致。

主要調整如下：

| 項目 | 調整內容 |
| --- | --- |
| 店家入口 | 依 JSON 數量產生店家選項，每家可設定獨立背景，與主視覺圖片分開。 |
| 字型設定 | 將固定字型清單改為可填寫 Google Fonts 名稱；缺少中文字形或載入失敗時，使用對應分類的系統字型。 |
| 輪播呈現 | 改用 React Slick，依螢幕寬度顯示 3、2、1 張；調整雙欄高度、控制位置，並加入選填文字、整張卡片連結與簡單服務子頁。 |
| 導覽操作 | 固定導覽列，手機加入漢堡選單，支援選取後收合、Escape 關閉與平滑捲動。 |
| 文字可讀性 | 依背景檢查文字對比，對比不足時改用黑或白；圖片上的文字加上不透明底板。 |

## 實際花費時間與後續規劃

### 實際花費時間

| 工作內容 | 耗時 |
| --- | --- |
| 整理初始規格文件、建立專案基本結構 | 約 35 分鐘 |
| 依既有需求與規格，搭配 Codex 進行開發與調整 | 約 1 小時 25 分鐘 |
| 合計 | 約 2 小時 |

### 後續規劃

- **增加版面彈性**：延伸目前的元件架構，透過參數切換圖文的左右排列，以及是否使用圓角，讓同一版型有更多變化。
- **簡化設定規則**：整理 Schema 中重複的欄位定義，讓設定結構與規則更清楚，同時保留必要的驗證與編輯器提示。
- **增加設定範例**：提供不同版型的完整 JSON 範例，方便直接複製修改。

## 其他專案說明

### 修改 JSON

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