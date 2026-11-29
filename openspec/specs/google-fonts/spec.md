# google-fonts Specification

## Purpose

讓維護者只修改店家 JSON 就能使用 Google Fonts 的其他字型家族，並在字型缺少中文字形、名稱不存在或網路失敗時維持可讀。分類設定決定繁體中文系統備援，避免把範例字型變成不可擴充的硬編碼清單。

## Requirements

### Requirement: Extensible font family configuration
`theme.font.family` SHALL 接受格式有效的 Google Fonts 家族名稱，不受預設清單限制；`category` SHALL 限定 `serif`、`sans-serif`。省略 `family` 時 SHALL 使用分類系統字型且不請求遠端家族。

#### Scenario: Add a new family through JSON only
- **WHEN** 將店家 `family` 改為 Google Fonts 中可用但範例未列出的家族，並設定正確分類
- **THEN** 重載或重建後載入及使用該家族，不修改程式碼、Schema enum 或建立 API key

#### Scenario: System only selection
- **WHEN** 省略 `family` 並保留 `category: sans-serif`
- **THEN** 頁面使用無襯線系統備援，不為該店發出 Google Fonts 家族請求

### Requirement: Chinese glyph fallback by category
指定家族缺少某中文字形時，該字 SHALL 依 `category` 使用支援繁體中文的系統備援；襯線堆疊最終為 `serif`，無襯線為 `sans-serif`，已有字形的字元仍可使用原家族。

#### Scenario: Latin serif with Chinese content
- **WHEN** 選擇不含中文字形的襯線家族並顯示中英混合店家內容
- **THEN** 可支援的英文字元使用所選家族，繁體中文依襯線系統備援呈現，不出現缺字方框

#### Scenario: Latin sans serif with Chinese content
- **WHEN** 選擇不含中文字形的無襯線家族
- **THEN** 繁體中文依無襯線系統備援呈現，不以襯線分類取代

### Requirement: Remote font failure does not block content
字型名稱不存在、Google Fonts stylesheet 或字型檔載入失敗時，頁面 SHALL 繼續使用對應分類備援，所有文字與操作仍可讀、可用；本機設定檢查 SHALL 不以遠端存在性作為通過條件。

#### Scenario: Block font network requests
- **WHEN** 分別阻擋 Google Fonts stylesheet 及字型檔請求後重載頁面
- **THEN** 店家文字與連結仍可閱讀及操作，分類備援有效

#### Scenario: Well formed but nonexistent family
- **WHEN** 填入格式有效但 Google Fonts 不存在的家族名稱
- **THEN** 本機結構驗證與建置不因遠端查詢失敗而受阻，頁面以備援呈現，指南說明此情況

### Requirement: Font input validation and guidance
字型設定 SHALL 以家族名稱而非任意 CSS 或 stylesheet 網址表達，非法格式或分類應指出欄位；指南 SHALL 提供 Google Fonts 名稱填寫方式、分類選擇及備援驗證步驟。

#### Scenario: Reject invalid configuration
- **WHEN** `family` 填入空白值、CSS 宣告或 URL，或 `category` 填入 `sans`
- **THEN** 設定檢查指出 `theme.font` 中對應欄位，不將輸入直接當作 CSS 或遠端網址執行
