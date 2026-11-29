# Proposal

## Why

在設定與路由驗證後，需儘早形成涵蓋面試必做項目的可交付版本，避免等所有擴充版型完成才發現架構、內容或響應式問題。

## What Changes

- 以前置變更 `01-store-foundation` 通過驗證為進入條件。
- 共用頁面完成 Navbar、圖上疊字主視覺、服務卡片、圖文並排聯絡區塊與 Footer。
- Navbar 頁內連結平滑捲動到服務或聯絡區塊，支援減少動態效果偏好。
- Navbar 固定於視窗頂端，手機改用可收合的漢堡選單。
- 每家先呈現一個服務區塊、至少三張卡片，完成基礎主題、系統字型、聯絡、SEO 與語意結構。
- 驗證兩店的 375px、1280px 版面、鍵盤操作與 4.5:1 對比，補齊核心版本 README。

## Capabilities

### New Capabilities

- `core-storefront`: 共用核心區塊、頁內導覽、聯絡資訊及響應式行為。
- `store-branding`: 店家基礎配色、系統字型備援與文字對比。
- `store-seo`: 店家個別 metadata 與語意結構。

### Modified Capabilities

無。沿用第一階段的設定與路由契約，新增可見的頁面能力。

## Impact

未來影響共用區塊、頁面、metadata、CSS 與 README。只有確實需要互動的導覽使用 Client Component；色階、遠端字型及擴充版型在後續階段完成。第二階段驗收通過即可展示面試必做版本。
