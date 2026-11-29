# 實作與驗證紀錄

所有結果為 Codex 代理實際執行，不代表使用者已完成人工驗收。提交對照可用 `git log --oneline` 查閱；每階段記錄對應包含該紀錄的提交。

## 第一階段：設定、入口與路由

日期：2026-11-29。對應提交：`feat: 建立店家設定驗證與入口路由`。

| 檢查 | 實際結果 |
| --- | --- |
| npm install、lockfile | 通過，Next.js 16.4.6、React 19、Tailwind v4；Node 24 |
| npm run typecheck、check:schema、check:stores | 通過，兩店 JSON、Schema 同源與所有本機圖片有效 |
| npm test | 4 個測試通過：有效範例、壞 JSON／欄位、識別值、可擴充字型與非法輸入 |
| npm run test:e2e | 2 個 Edge 測試通過，375px／1280px 入口與兩店無橫向溢出、Tab／Enter 可開店 |
| JSON 實際修改 | 名稱與單店入口圖更新；第三店新增、移除／404；空集合提示均通過，finally 還原資料 |
| HTTP | `/`、`/florist`、`/gym` 均 200；`/unknown-store` 為 404，顯示自訂提示 |
| VS Code | 實際開啟 florist.json，Schema validated；補全列出 serif／sans-serif。暫改 script 時顯示有效值錯誤，已還原 |
| 建置防呆 | 暫改 category 為 script 執行 npm run build，prebuild 失敗並指出 florist.json／theme.font.category，已還原 |
| npm run build、npm run start -- --port 3001 | webpack 正式建置及啟動通過 |

發現與修正：本機 Turbopack 在 CSS 編譯時的子程序連線失敗，改用 Next 官方 webpack 模式後成功。HTTP 測試原先要求開發模式 404 的錯誤 HTML 也帶語系，已改為驗證實際 404 狀態及瀏覽器自訂提示。所有測試用變更均還原。

AI 使用：規格轉換、Schema／型別、驗證器、路由、原創 SVG 佔位圖、測試與文件；檢查方式包含 CLI、Edge 自動操作及 VS Code 畫面。

## 第二階段：面試核心版

對應提交 `feat: 完成兩店核心頁面與個別 SEO`。

- 兩家店於 375px 與 1280px 檢查主視覺、卡片、聯絡、頁尾、語意標題、導覽與無橫向溢出。檢視花店手機與健身房桌機全頁截圖，確認聯絡區正確堆疊／並排、疊字使用不透明底板。
- Edge 確認兩店個別 SEO、各 3 張卡片、四種聯絡圖示及連結、導覽定位、字型分類及入口鍵盤操作。複製設定顯示第三店，移除後回 404。
- 暫改設定驗證卡片預設／2／3／4 欄、手機一欄、服務重排及標籤、品牌色隔離與 SEO 更新。首次測試在多次重載時逾時，改成每種設定只載入一次後通過。已還原資料。
- `npm test` 6 項通過，包含實際品牌背景與前景的 4.5:1 檢查。`npm run typecheck`、`npm run build` 通過，建置前也通過 Schema 與店家設定檢查。

## 第三階段：完整區塊與循環輪播

對應提交 `feat: 補齊店家版型與手動循環輪播`。

- `npm run schema:generate`、`npm run check:schema`、`npm run check:stores`、`npm run typecheck`、`npm run build` 通過。`npm test` 7 項通過，包含缺圖、空輪播與單圖契約。
- Edge 共 5 項通過，涵蓋核心頁面、入口及 404 回歸。375px／1280px 驗證兩店的主視覺、服務、聯絡版型，另外暫改 JSON 驗證純圖主視覺仍有可讀 h1。
- 在兩種寬度驗證輪播首尾循環、鍵盤操作與焦點保留。推進瀏覽器時鐘 10 秒後仍停在第一張。單張無標題也能顯示，控制隱藏。
- 健身房覆疊聯絡區的底板為不透明色，實際標題對比達 4.5:1。還原後兩店各三個區塊、三張卡片，未留臨時店家。

## 後續階段

依使用者指示保留全部功能，採直接 layout 分支、原生輪播與集中式主題函式。每階段執行必要的整合驗證。
