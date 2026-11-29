# service-carousel Specification

## Purpose

提供由店家設定驅動的服務輪播，讓訪客能同時比較多張圖片與選填內容。輪播支援鍵盤操作與雙向循環，在所有卡片皆可見時隱藏控制。

## Requirements

### Requirement: Manual cyclic navigation
項目數量超過當前可見張數時，輪播 SHALL 使用 React Slick Multiple Items，從第一項開始，透過前後按鈕每次切換一項。最後一項作為首張時可前進至第一項，第一項可往回到最後一項。輪播不得自動播放。

#### Scenario: Advance beyond the last item
- **WHEN** 四項輪播目前以第四項為首張，訪客按下一張
- **THEN** 第一項成為首張，每張卡片保留自己的圖片與選填內容

#### Scenario: Move before the first item
- **WHEN** 四項輪播目前以第一項為首張，訪客按上一張
- **THEN** 第四項成為首張

#### Scenario: No automatic advance
- **WHEN** 訪客未操作控制並等待至少十秒
- **THEN** 目前項目保持不變

### Requirement: Single item carousel
輪播 SHALL 至少包含一項。當項目數不超過當前可見張數時，前後控制與張數指示 SHALL 隱藏，各項直接顯示。

#### Scenario: One item without caption
- **WHEN** 輪播只設定一張圖片且未附文字
- **THEN** 圖片正常顯示，無前後按鈕或空的文字佔位

#### Scenario: Every desktop item fits
- **WHEN** 桌機設定三項
- **THEN** 同時顯示三項，沒有前後控制或重複項目

### Requirement: Responsive multiple items layout
(48rem) 起左側 SHALL 與右側輪播等高，區塊標題和描述在上，張數與控制在左欄下端。雙欄時圖片 SHALL 不高於 `46svh`。輪播於 (64rem) 起同時顯示最多三張，於 (48rem) 至 (64rem) 前顯示最多兩張。窄螢幕 SHALL 將標題及控制放在輪播上方，顯示一張。

#### Scenario: Compare responsive carousel layouts
- **WHEN** 有四張卡片，分別以 1280px、900px 與 375px 寬度瀏覽
- **THEN** 分別同時可見三張、兩張和一張，且控制在標題和描述之後
- **AND** 桌機和平板的圖片在標題右側，張數與控制靠左欄底部；手機圖片在控制下方

### Requirement: Optional slide text and link
每個項目 SHALL 有 `image`，可各自設定 `title`、`description`、`href` 與 `linkLabel`。所提供的文字 SHALL 顯示於各自圖片下方。有 `href` 的卡片 SHALL 以同一個連結涵蓋整張圖文，接受 HTTPS 網址、站內絕對路徑及頁內錨點。有效 `href` 沒有 `linkLabel` 時，顯示「查看詳情」。滑鼠移入連結時圖片 SHALL 在固定尺寸的裁切框內輕微放大，文字變色。訪客啟用減少動態效果時 SHALL 停用圖片縮放。

#### Scenario: Render independently configured slide content
- **WHEN** 一張卡片含小標、描述和連結，另一張只提供圖片
- **THEN** 第一張圖片下方顯示對應三項內容，連結使用 JSON 值，第二張只有圖片
- **AND** 「暖杏花束」顯示「了解更多」和向右箭頭圖示，連結的可存取名稱包含卡片標題

#### Scenario: Hover and activate the whole card
- **WHEN** 訪客移入有 `href` 的圖片或文字區域
- **THEN** 兩者皆可點擊同一連結，圖片在框內放大且卡片尺寸不變，文字顏色改變
- **AND** 沒有 `href` 的卡片不提供連結與滑入效果

### Requirement: Dynamic slide detail page
以 `/{storeSlug}/services/{itemSlug}` 作為 `href` 時，子頁 SHALL 從該店設定中查找連結完全相符的輪播卡片，並以卡片小標加「子頁面」作為頁面主標。省略小標時依序用圖片替代文字與服務區塊標題。

#### Scenario: Open and reload a configured detail page
- **WHEN** 訪客點擊「暖杏花束」卡片，或直接開啟 `/florist/services/apricot-bouquet`
- **THEN** 顯示主標「暖杏花束子頁面」

#### Scenario: Unknown detail path
- **WHEN** 路徑找不到對應店家或輪播卡片
- **THEN** 回傳 404

### Requirement: Accessible carousel controls
前後控制 SHALL 有可讀名稱、可見焦點，並可使用鍵盤 Tab 到達及 Enter 或 Space 啟動。切換後焦點 SHALL 保留在操作的控制上，且不可見卡片中的連結不得進入 Tab 順序。

#### Scenario: Navigate using keyboard at both widths
- **WHEN** 在 375px、1280px 以 Tab、Enter、Space 操作前後按鈕
- **THEN** 項目依規則循環切換，焦點可見且不跳到頁面頂端，控制不被裁切
- **AND** 只有目前可見卡片的連結能用 Tab 到達

### Requirement: Desktop carousel fits one viewport
桌機的服務輪播區塊 SHALL 為 `100svh`，含內距與內容外框。長內容 SHALL 可在區塊內捲動，手機依內容排版。

#### Scenario: Measure carousel at desktop and mobile widths
- **WHEN** 在 1280px 寬度以一般和較矮的視窗顯示輪播，並驗證長標題和描述
- **THEN** 輪播區塊高度等於 `100svh`，可捲動閱讀區塊內內容，頁面不產生橫向溢出
- **AND** 在 375px 寬度時依內容排版，控制仍可操作
