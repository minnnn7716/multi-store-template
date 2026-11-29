# Design

## Context

以前兩階段已驗證的共用頁面、核心版型及資料契約為基礎。擴充版型表以 `layout-variants`、`service-carousel` 為行為依據，本次尚無功能程式。

## Goals / Non-Goals

**Goals:** 新版型以互斥資料分支加入，同一陣列能混用不同服務版型；只有輪播加入互動狀態。

**Non-Goals:** 不增加自動播放、拖曳、巢狀區塊或任意 HTML 內容編輯。

## Decisions

### 1. 擴充 layout 聯集，不擴充店家判斷

在第一階段唯一 Schema 來源加入下表分支，生成 Schema 與型別後，由區塊分派器依 layout 選擇元件。替代方案是單一物件塞入大量選填欄位，但會容許缺資料的版型，故不採用。

| 區塊／layout | 共同欄位之外的資料 |
| --- | --- |
| hero／image-only | title、image；description 非必要，h1 視覺隱藏 |
| hero／image-split | title、description、image |
| service／image-split | image |
| service／carousel | 非空 items，每項 `{ image, title?, description? }` |
| service／text-only | 不需 image 或 items |
| contact／image-overlay | 和既有 contact 相同的 image、items、hours |

核心 card-grid 仍保留 columns 與選填卡片圖片。所有服務共用 id／title／description／navLabel，第三階段不要求新增配色欄位；第四階段再加選填 colors。

### 2. 小型手動輪播

只把輪播狀態與控制放 Client Component，其他版型留在伺服器。索引以前後偏移加上項目數取模，從 0 開始；單項隱藏控制，空陣列由驗證拒絕。原生 button 提供可讀名稱及 Enter／Space 支援，不增加全頁方向鍵攔截；操作後焦點留在 button，內容區可用簡短狀態文字標示目前第幾項。

替代方案是完整輪播套件，但此需求只有手動循環，不足以抵銷額外套件行為與負擔。若內容變動導致項目集合重建，將索引重設為第一項以免越界；不加入計時器。

### 3. 兩店範例與版型矩陣分工

花店最終使用卡片、圖文並排、輪播；健身房使用卡片、圖文並排、純文字。主視覺與聯絡在兩店採不同版型，未出現在常駐範例中的組合由暫改 JSON 驗證，不要求每種版型永久建立一家新店。

所有表列版型均以 375px／1280px 矩陣驗證，重點為資料必要性、可存取標題、堆疊、卡片欄數與輪播邊界。測試後還原兩店各三區塊的最終範例並重新建置。此矩陣同時檢查核心版型，避免擴充後回歸。

## Risks / Trade-offs

- [擴充 Schema 與元件分派不同步] → 生成 Schema、型別檢查及逐版型正反向資料檢查共同驗證。
- [只看常駐範例而漏掉其他版型] → 驗證紀錄逐項對照完整版型表。
- [輪播操作後焦點丟失] → 固定控制元素，瀏覽器測試完整首尾循環與鍵盤路徑。

## Migration Plan

先加入契約與版型，再更新樣本，不讓正式範例指向尚未支援的 layout。沿用核心欄位，無破壞性遷移；發現問題可還原核心 layout 及對應資料。完整版型矩陣、既有功能與建置通過後提交，再進入第四階段。
