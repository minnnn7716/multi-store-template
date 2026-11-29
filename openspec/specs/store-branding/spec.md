# store-branding Specification

## Purpose

讓各店的品牌設定能影響共用頁面的配色及字型，而不使店家之間互相污染。此能力建立核心版本的可讀性門檻，完整色階與遠端字型在後續能力中擴充，但仍遵守相同對比與備援要求。

## Requirements

### Requirement: Isolated store branding
頁面 SHALL 使用各店設定的 `primary`、`secondary`、`tertiary` 品牌色，樣式作用範圍限定於該店，不依執行期色值拼接無法產生的樣式類別。

#### Scenario: Change a single brand
- **WHEN** 只修改花店品牌色並依序瀏覽兩店
- **THEN** 花店相應主題更新，健身房仍使用自己的設定，無前一家店殘留配色

### Requirement: Readable foreground colors
純色背景上的文字 SHALL 達到至少 4.5:1 對比；自動前景色使用對實際背景對比更高的黑或白；圖片疊字 SHALL 使用不透明襯底。

#### Scenario: Light and dark backgrounds
- **WHEN** 以淺色與深色品牌背景分別呈現文字或按鈕
- **THEN** 文字對比至少 4.5:1，按鈕前景色依按鈕實際填色決定

#### Scenario: Replace a background photo
- **WHEN** 將主視覺或入口選項圖片替換成更明亮或更複雜的照片
- **THEN** 疊字襯底仍不透明，文字對其襯底的對比至少 4.5:1

### Requirement: Category based system font fallback
頁面 SHALL 依 `theme.font.category` 使用支援繁體中文的系統字型備援，襯線分類最終備援為 `serif`，無襯線分類為 `sans-serif`；未設定遠端家族時直接使用備援。

#### Scenario: System fonts in the core release
- **WHEN** 第二階段的設定分別使用 `category: serif` 與 `category: sans-serif`
- **THEN** 兩店的中文字可閱讀，字型堆疊分別以相應通用分類結尾，且不依賴 Google Fonts 請求
