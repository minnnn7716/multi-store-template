# 店家網站規格規劃總覽

本文件串聯原始面試題、專案需求與 OpenSpec 變更。五個階段已歸檔，目前的功能行為以 [OpenSpec 主規格](../openspec/specs/) 為準。各階段的檢查結果見 [實際驗證紀錄](verification.md)。

## 範圍與來源

- [原始面試題](assignment.md) 保持原文：兩店共用程式、三類核心區塊、每店至少三張卡片、設定分離、網址切換、主題、手機／桌機、SEO 與 README。
- [專案需求](requirements.md) 擴充：入口、完整 layout 表、可排序的服務區塊、Schema 與型別一致、完整品牌色階、中文字型備援及分階段驗證。
- 額外範圍不包含後端、資料庫、登入、管理介面、圖片上傳、API 串接、正式店家、正式上線或多頁店家網站。新增根路徑入口並不改變每家店單頁的定位。

## 已辨識事項與決策

| 原先不明確或看似矛盾的事項 | 處理結果與來源 |
| --- | --- |
| OpenSpec 尚未初始化 | 使用者已執行 init；確認 repo-local、`schema: spec-driven`，無額外 context／rules 或既有主規格 |
| `/` 未定義 | 使用者確認顯示店家選擇入口，依 JSON 筆數產生選項，不固定兩筆 |
| 入口背景屬於全站或個別店家 | 使用者確認每家選項各自背景，定為各店 `selection.backgroundImage`，獨立於主視覺圖片 |
| 輪播邊界與自動播放 | 使用者確認循環回第一張；完整雙向循環，單張隱藏控制，沿用手動不自動播放 |
| 固定字型 enum 不利 JSON 擴充 | 依使用者需求改為 `font.family?` 開放家族名稱及 `font.category` 固定分類；省略 family 使用系統字型 |
| 不支援中文或遠端字型失敗 | 依使用者要求用分類系統備援；逐字備援保留可支援的原家族字形，無遠端存在性建置檢查 |
| 色彩選項未列完整 | 使用者確認三品牌色及中性色各 100–900，加 black／white；以 token enum 提供補全 |
| 三張卡片與三個服務區塊 | 非衝突：第二階段每店先一個卡片區塊含至少三卡；第三階段最終各三個服務區塊，仍含至少三卡 |
| 第一階段最小頁面卻要求完整 JSON | 第一階段先交付與驗證完整核心資料，僅先呈現店名／主標題；配色、卡片與聯絡畫面第二階段驗證 |
| 字型在原題為選填，但專案要求字型備援 | 專案需求為原題擴充；核心先使用 category 系統備援，第四階段實作選填 family 的 CDN 載入 |
| 每次修改就 commit、固定 feat 前綴 | 依使用者修正：聚合相關成果、按內容選前綴，本次規劃整批以 docs 提交 |

目前沒有未決且會影響功能行為的阻塞問題。目錄名稱、slug 範例、欄位物件命名、排序、混色演算法與斷點等技術細節列於各 Design，供本次審閱；後續若需改變對外行為，先確認再修訂規格。

## 交付順序

| 階段／變更 | 規格能力 | 通過門檻 |
| --- | --- | --- |
| [01-store-foundation](../openspec/changes/archive/2026-11-29-01-store-foundation/proposal.md) | store-configuration、store-discovery | 範例／指南先交付；設定及 Schema 檢查、型別與建置、入口及最小頁面、未知 404、增減店家與錯誤資料診斷 |
| [02-core-storefront](../openspec/changes/archive/2026-11-29-02-core-storefront/proposal.md) | core-storefront、store-branding、store-seo | 兩店核心頁面；375px／1280px、至少三卡、聯絡導覽、4.5:1、SEO；README 涵蓋原題，形成核心可交付版本 |
| [03-layout-composition](../openspec/changes/archive/2026-11-29-03-layout-composition/proposal.md) | layout-variants、service-carousel | 所有 layout 與雙向輪播、單張控制、鍵盤、兩店各三區塊；契約與核心回歸 |
| [04-theme-typography](../openspec/changes/archive/2026-11-29-04-theme-typography/proposal.md) | theme-palette、google-fonts | 確定性色階、所有選色與對比修正、JSON 新增家族、中文缺字及遠端失敗備援、正式建置樣式 |
| [05-delivery-verification](../openspec/changes/archive/2026-11-29-05-delivery-verification/proposal.md) | 引用前四階段，無新增功能規格 | 依 README 重做流程、完整驗收矩陣與交付紀錄 |

各變更都附 Design 與 Tasks。第五階段只有既有功能的驗證與文件，依 spec-driven 設定 `skip_specs: true`，不新增另一套重複規格。

必須依 01 → 02 → 03 → 04 → 05 順序實作與驗證；先前階段通過並記錄後才進入下一階段。CLI 不會自動強制跨 change 的順序，執行時須遵守各 Tasks 的前置條件。每一階段形成可驗證成果後集中提交。本次僅規劃，即使 CLI 顯示可 apply 亦不得自動開始；須等待使用者審閱及另行指示實作。

前四階段能力各有清楚邊界，全部為新的 ADDED 規格；後階段在前階段契約上新增能力，不覆寫未封存的主規格。實作後是否 archive 另依指示進行；若前階段審閱改變契約，先同步後續規劃再繼續。

## 驗收追溯矩陣

| 原始／擴充需求 | Spec 及主要情境 | 驗證方式與階段 |
| --- | --- | --- |
| 兩份設定、共用元件、新增店家 | 01 store-configuration／Complete starter examples；01 store-discovery／Add or remove a store；02 core-storefront／Copy a configuration to a new store | 初始 JSON 與本機圖片、臨時第三店；01／02 |
| 動態路由與不存在店家 | 01 store-discovery／Store slug resolves matching content、Unknown stores return not found | 兩店內容、修改一店、未知 slug 的 HTTP 404；01 |
| 入口筆數與個別背景 | 01 store-discovery／Data driven store directory、Per store selection background | 增減 JSON、只換單一入口圖、兩寬度鍵盤；01 |
| 三核心區塊、至少三卡、聯絡時間 | 02 core-storefront／Shared page composition、Core block layouts、Contact links and opening hours | 兩店核心頁、四種聯絡類型、地址無連結與休息日；02 |
| 服務排序與 Navbar | 02 core-storefront／Navigation follows service configuration；03 layout-variants／Final sample composition | 增減排序、navLabel 缺省及修改、平滑捲動及減少動態效果時定位；02／03 |
| 完整 layout 與卡片欄數 | 02 core-storefront／Card grid columns；03 layout-variants 全部情境 | 所有版型手機／桌機，columns 省略／2／3／4；02／03 |
| 輪播及可用性 | 03 service-carousel 全部情境 | React Slick 首尾雙向循環、等待十秒、單張、Tab／Enter／Space、桌機 100svh 與區塊內捲動；03 |
| Schema、型別、錯誤診斷 | 01 store-configuration 全部情境；03 layout-variants／Layout specific required field is missing | 補全、壞 JSON、缺欄位、無效 enum、重複 ID／slug、檔名、契約一致性；01 並隨 03／04 擴充 |
| 基礎配色與圖片疊字 | 02 store-branding 全部情境 | 兩店隔離、實際背景／前景 4.5:1、換圖襯底；02 起 |
| 色階、區塊選色與修正 | 04 theme-palette 全部情境 | 同輸入一致、token enum、低對比與有效指定色、按鈕實際填色、正式模式；04 |
| JSON 擴充字型及中文備援 | 04 google-fonts 全部情境 | 新家族、未指定、兩分類缺中文、假家族、阻擋 CSS／font 檔、非法輸入；04 |
| SEO 與語意 | 02 store-seo 全部情境；03 layout-variants／Image only with accessible heading | title／description、單一 h1 與區塊層級、純圖 h1；02／03 |
| 響應式 | 01 store-discovery、02 core-storefront、03 layout-variants／carousel、04 主題回歸 | 入口與兩店、所有 layout 在 375px／1280px；各階段 |
| README、AI／耗時及提交紀錄 | 01 starter guide；各階段 Tasks；05 Design／Tasks | 依 README 從安裝到修改 JSON 重跑、實際紀錄與 commit 對照；01 起、05 整合 |

## 本次規劃檢查

本次只執行 OpenSpec 結構／語法、文件關聯、範例 JSON 解析及 Git 差異檢查，不代表 Next.js 建置、頁面、對比或字型驗收已通過。未開始的功能驗證保留到實作階段。

2026-11-29 規劃檢查紀錄：

- `openspec validate --all --strict --no-interactive --json`：5 個變更全部通過，無錯誤或警告；第五階段只有 skip_specs 的資訊提示。
- `openspec status --change <變更名稱>`：前四階段各 4/4 artifacts 完成；第五階段 3/3 完成、Specs 明確跳過。這些是規劃狀態。
- 文件稽核：9 份 Specs、36 項 Requirement、65 個 Scenario；54 項實作 Tasks 全部未勾選。
- 以 Node 逐一解析 JSON 規劃範例的 4 個 JSON 區塊，兩個完整店家範例各至少三卡、入口圖與主視覺圖獨立、字型分類有效。
- 本機文件連結與產物實際路徑已檢查，均位於專案內；沒有建立 package.json 或 src 功能程式。
- `git diff --check` 通過。這批相關規劃文件集中於一筆 `docs:` 提交；確切 hash 由 Git log 查閱。
