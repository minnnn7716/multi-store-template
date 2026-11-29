# Design

## Context

本設計以第一階段已驗收的 JSON 讀取、Schema、入口與最小店家路由為前提；目前這些仍是規劃。動機見 proposal，行為契約見本變更三份 specs。

## Goals / Non-Goals

**Goals:** 將最小頁面替換為可交付的共用頁面，保留讀取器與設定契約，並從此階段建立可讀性與回歸基準。

**Non-Goals:** 不提前加入其他版型、色階生成、Google Fonts 請求或店家專屬分支。

## Decisions

### 1. 以 Server Components 組合共用區塊

預定 `src/components/store/` 包含 StorePage、Navbar、Hero、Services、Contact、Footer，依 layout 交給版型元件。頁面、設定讀取與 metadata 留在伺服器端；核心導覽採可換行的連結列，不引入尚無需求的漢堡選單狀態。與全頁 Client Component 相比，可減少資料載入重複與瀏覽器互動程式。

Navbar 從同一 services 陣列建立 `#service-<id>`，聯絡使用保留的 `#contact`，避免使用者 ID 和固定錨點衝突。若導覽採 sticky，區塊須預留 scroll margin；無論具體視覺方式，定位後標題可見。卡片欄數使用固定類別映射，不插值拼字串。

頁內錨點保留原生連結及 URL hash。以根元素 CSS 設定平滑捲動，並依 `prefers-reduced-motion` 改用立即定位。

### 2. 基礎主題與中文系統備援

在店家根容器設三個基礎色與相應前景的 CSS 自訂屬性，以 Tailwind v4 `@theme inline` 對應固定語意類別。對比函式將 sRGB 線性化、計算相對亮度，再比較黑白的 WCAG 對比；核心按鈕實際填色變化時重新使用相應前景。依 [Tailwind 官方主題文件](https://tailwindcss.com/docs/theme) 的 inline 方式引用店家變數。

襯線備援堆疊預定為 `"Songti TC", "PMingLiU", "MingLiU", serif`，無襯線為 `"PingFang TC", "Microsoft JhengHei", "Heiti TC", sans-serif`。名稱依平台可用性逐項嘗試，通用類別為最後備援。核心範例先不設定 family，第四階段才加入遠端家族；不使用 Google Fonts 支援與否來推測字型分類。

### 3. 聯絡及營業時間是設定內容

聯絡圖示由固定 type 映射，圖示旁有文字；phone value 移除展示用空白／括號後產生 tel，email 使用 mailto，LINE 與地圖使用已驗證的 href。地址無 href 便不產生連結。營業時間只依 label/value 呈現，休息亦為內容，不增加時區、跨夜或即時狀態判斷。

### 4. SEO 與版面驗收

使用 `generateMetadata` 呼叫與頁面相同的已驗證讀取器，輸出設定的 title／description，未知 slug 使用相同 not-found 路徑；參考 [Next.js 官方文件](https://nextjs.org/docs/app/api-reference/functions/generate-metadata)。每頁保留一個 h1、服務與聯絡 h2，頁面語系為繁體中文。

預定以 Tailwind md 斷點 768px 做圖文堆疊轉換，正式驗收固定在 375px／1280px，不把中間寬度限定為額外設計稿。以元件／瀏覽器測試驗證服務重排與聯絡 href，以兩店實際畫面檢查溢出、圖片與文字。對比使用可重複計算值，並記錄背景與前景，避免僅憑目測。

## Risks / Trade-offs

- [長導覽文字在手機溢出] → 允許換行，375px 以較長標籤檢查可到達性。
- [圖片替換破壞文字辨識] → 所有疊字使用不透明襯底，文字對襯底驗證對比。
- [只驗證開發環境] → 同時建置並在正式模式抽查兩店 metadata 與頁面。

## Migration Plan

保留第一階段設定與入口，逐一接上核心區塊。兩店四組 viewport、聯絡、導覽、SEO、設定檢查及建置通過後，更新 README 與驗證紀錄並提交核心版本；未通過前不開始第三階段。
