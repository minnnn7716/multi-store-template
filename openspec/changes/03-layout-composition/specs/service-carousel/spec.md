# Spec Delta

## Purpose

提供由店家設定驅動的服務輪播，讓訪客能自行逐項查看圖片與選填文字。輪播必須有可理解且可用鍵盤操作的控制，並在清單邊界循環，避免單張內容出現沒有作用的操作按鈕。

## ADDED Requirements

### Requirement: Manual cyclic navigation
多張輪播 SHALL 從第一項開始顯示，透過前後按鈕手動切換；最後一張的下一張為第一張，第一張的上一張為最後一張，且不自動播放。

#### Scenario: Advance beyond the last item
- **WHEN** 三項輪播目前顯示第三項，訪客按下一張
- **THEN** 顯示第一項的圖片與相應文字

#### Scenario: Move before the first item
- **WHEN** 三項輪播目前顯示第一項，訪客按上一張
- **THEN** 顯示第三項的圖片與相應文字

#### Scenario: No automatic advance
- **WHEN** 訪客未操作控制並等待至少十秒
- **THEN** 目前項目保持不變

### Requirement: Single item carousel
輪播 SHALL 至少包含一項，每項具有圖片並可附文字；只有一項時 SHALL 顯示內容並隱藏前後控制。

#### Scenario: One item without caption
- **WHEN** 輪播只設定一張圖片且未附文字
- **THEN** 圖片正常顯示，無前後按鈕或空的文字佔位

### Requirement: Accessible carousel controls
前後控制 SHALL 有可讀名稱、可見焦點，並可使用鍵盤 Tab 到達及 Enter 或 Space 啟動；切換後焦點 SHALL 保留在操作的控制上。

#### Scenario: Navigate using keyboard at both widths
- **WHEN** 在 375px、1280px 以 Tab、Enter、Space 操作前後按鈕
- **THEN** 項目依規則循環切換，焦點可見且不跳到頁面頂端，控制不被裁切
