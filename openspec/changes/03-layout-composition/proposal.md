# Proposal

## Why

核心版本只覆蓋三種版型，需要驗證共用資料模型能支援其餘版型與任意服務順序，且不加入店家專屬分支。

## What Changes

- 以前置變更 `02-core-storefront` 通過驗證為進入條件。
- 補齊主視覺純圖片及圖文並排、服務圖文並排／輪播／純文字、聯絡圖上疊字。
- 擴充 Schema 與型別；兩店各有三個服務區塊，至少一個卡片區塊含三張以上卡片。
- 輪播採手動、雙向循環，單張隱藏控制；導覽隨服務資料同步。

## Capabilities

### New Capabilities

- `layout-variants`: 擴充版型的必要資料、呈現與響應式行為。
- `service-carousel`: 可用鍵盤操作的手動循環輪播。

### Modified Capabilities

無。新增版型分支，不變更既有核心版型、設定診斷與導覽契約。

## Impact

未來影響區塊分派、版型元件、輪播互動、設定契約、示範資料及 README。無自動播放、拖曳或新後端；修改 JSON 即能切換已支援版型。
