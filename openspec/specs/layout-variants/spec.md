# layout-variants Specification

## Purpose

讓維護者能在既有共用頁面中透過設定選擇完整的主視覺、服務與聯絡版型，並自由組合服務順序與數量。此能力延續核心版型，確保新增呈現方式後仍能保持設定驗證、語意與響應式一致。

## Requirements

### Requirement: Additional hero layouts
主視覺 SHALL 另支援 `image-only` 及 `image-split`；純圖片版型仍保留可由輔助科技讀取的主標題，並排版型顯示圖片、標題與描述。

#### Scenario: Image only with accessible heading
- **WHEN** 將 `hero.layout` 改為 `image-only` 並提供標題與圖片
- **THEN** 視覺呈現圖片，頁面仍有該標題的 h1 可供輔助科技讀取

#### Scenario: Split hero at two widths
- **WHEN** 將主視覺改為 `image-split` 並在 1280px、375px 檢查
- **THEN** 桌機為圖文左右排列，手機為堆疊，標題與描述可讀

### Requirement: Additional service layouts
服務區塊 SHALL 另支援 `image-split`、`carousel`、`text-only`，保留共同的 ID、標題、描述及選填導覽標籤；輪播行為依 `service-carousel` 規格。

#### Scenario: Split service
- **WHEN** 以 `image-split` 提供區塊圖片、標題與描述
- **THEN** 顯示圓角圖片及文字，桌機左右排列、手機堆疊

#### Scenario: Text service
- **WHEN** 以 `text-only` 提供標題與描述且不提供圖片或項目清單
- **THEN** 正常呈現純文字區塊，不要求不存在的圖片或清單

### Requirement: Overlay contact layout
聯絡區塊 SHALL 另支援 `image-overlay`，以設定圖片為背景，聯絡資訊與營業時間以不透明文字襯底覆疊其上，保留既有連結與可讀性行為。

#### Scenario: Switch contact layout
- **WHEN** 只將聯絡版型改為 `image-overlay` 並在 375px、1280px 檢查
- **THEN** 既有聯絡項目與營業時間完整可讀，背景圖片生效，文字對比至少 4.5:1

### Requirement: Validate and demonstrate all variants
新增版型 SHALL 同步提供契約驗證、型別與補全；兩店最終範例 SHALL 各有三個服務區塊，其中至少一個卡片區塊含三張以上卡片，渲染數量依陣列決定。

#### Scenario: Switch every supported layout through JSON
- **WHEN** 依需求版型表逐項修改 `layout` 與必要資料
- **THEN** 各版型均能在兩種驗收寬度呈現，不修改共用元件或加入店家專用分支

#### Scenario: Layout specific required field is missing
- **WHEN** 移除 `image-split` 的圖片，或提供空的 `carousel.items`
- **THEN** 編輯器及開發或建置檢查指出檔案與對應欄位，不默默退回卡片版型

#### Scenario: Final sample composition
- **WHEN** 還原最終兩店示範設定
- **THEN** 每店各三個服務區塊及至少三張卡片，調整陣列長度或順序後導覽與區塊同步改變
