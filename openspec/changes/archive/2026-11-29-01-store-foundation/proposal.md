# Proposal

## Why

目前專案只有面試題目與需求文件，尚無可執行網站。先建立可驗證的設定資料與路由基礎，讓維護者在頁面實作前就能參照、修改 JSON。

## What Changes

- 第一階段建立 Next.js App Router、TypeScript、Tailwind CSS v4 與可重現的執行流程。
- 提供花店、健身房核心 JSON 範例、佔位素材、Schema、型別與驗證流程，以及早期 README 修改指南。
- `/` 依店家 JSON 數量顯示選擇入口，各店選項使用各自設定的背景圖片。
- 動態路由先顯示店名與主標題；未知 slug 顯示 404。
- 本次只規劃；第一階段完成驗證後才可進入第二階段。

## Capabilities

### New Capabilities

- `store-configuration`: 店家 JSON 契約、初始範例、型別、補全與錯誤診斷。
- `store-discovery`: 依資料產生入口及店家路由。

### Modified Capabilities

無。目前主規格清單為空。

## Impact

未來影響套件與工具設定、`data/stores/`、`schemas/`、`src/lib/stores/`、`src/app/`、`public/images/` 與 README。本階段不做完整區塊、色階、Google Fonts 載入、後端或管理介面；本次不建立這些功能程式碼。
