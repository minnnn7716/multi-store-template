# store-configuration Specification

## Purpose

定義維護者透過本機 JSON 管理店家內容時可依賴的資料契約，涵蓋初始模擬範例、編輯補全、型別一致性與可定位的錯誤，讓新增或修改店家不需要修改共用頁面程式。

## Requirements

### Requirement: Complete starter examples
專案 SHALL 在完整頁面實作前提供花店與健身房兩份可解析、可實際載入的 JSON 範例、可取得的佔位圖片及修改指南。

#### Scenario: Starter examples contain complete core data
- **WHEN** 維護者在第一階段開啟兩份範例
- **THEN** 每份都有店名、唯一 slug、入口背景圖片、SEO、三個品牌色、字型分類、主視覺、至少三張服務卡片、聯絡資訊、營業時間與頁尾
- **AND** JSON 無註解或省略符號，所有本機圖片路徑都能對應到提供的素材

#### Scenario: Reference guide is available early
- **WHEN** 維護者依第一階段 README 查找設定修改方式
- **THEN** 能找到範例位置、必填與選填、有效選項、圖片路徑及修改店名、配色、卡片與複製店家的步驟
- **AND** 指南標明哪些變更第一階段可驗證、哪些畫面效果需等後續階段

### Requirement: Layout dependent configuration
系統 SHALL 依 `layout` 驗證區塊所需資料，核心契約至少支援主視覺 `image-overlay`、服務 `card-grid` 與聯絡 `image-split`，圖片具有 `src` 與 `alt`。

#### Scenario: Valid core configuration
- **WHEN** 兩店設定包含核心版型要求的標題、描述、圖片、卡片、聯絡與營業時間
- **THEN** 設定檢查通過，資料可交給頁面使用

#### Scenario: Missing field or unknown layout
- **WHEN** 維護者移除 `hero.image.src` 或將 `hero.layout` 改為不存在的值
- **THEN** 設定檢查失敗並指出該設定檔及欄位，不使用其他版型默默替代

#### Scenario: Decorative image alternative text
- **WHEN** 圖片純作裝飾且 `alt` 設為空字串
- **THEN** 設定有效；有資訊意義的圖片則由範例與指南示範描述性替代文字

### Requirement: Configuration formats
系統 SHALL 檢查品牌色為六位 HEX、slug 為可用網址識別值、欄數與聯絡類型為有效選項，字型使用可擴充的 `family` 與必填 `category`，其中分類限定 `serif`、`sans-serif`。

#### Scenario: Invalid format is diagnosed
- **WHEN** 將主色改為 `#123`、欄數改為 `5` 或聯絡類型改為 `fax`
- **THEN** 設定檢查逐項指出對應檔案及欄位錯誤

#### Scenario: Font family is not a closed list
- **WHEN** 維護者填入格式有效且未出現在範例中的 Google Fonts 家族名稱及 `category: serif`
- **THEN** 本機結構驗證通過，不要求修改程式碼或字型 enum，也不要求連線確認遠端字型存在

#### Scenario: Invalid font category
- **WHEN** `theme.font.category` 缺失或設為 `script`
- **THEN** 設定檢查失敗並指出 `theme.font.category`

### Requirement: Stable store and section identifiers
系統 SHALL 檢查店家 slug 在設定集合中唯一且與 JSON 檔名一致，服務 ID 在同店中唯一且可作為頁內錨點識別值。

#### Scenario: Duplicate service id
- **WHEN** 同一店家兩個服務區塊使用相同 `id`
- **THEN** 檢查失敗並指出檔案及重複 ID 的位置

#### Scenario: Duplicate or mismatched slug
- **WHEN** 兩份設定使用相同 slug，或 `florist.json` 的 slug 不是 `florist`
- **THEN** 檢查失敗並指出涉及的檔案及 `storeSlug`

### Requirement: Editor assistance and type consistency
設定檔 SHALL 關聯 JSON Schema，為固定選項提供補全與錯誤提示；資料型別與執行期驗證 SHALL 共用定義或有可執行的一致性檢查。

#### Scenario: Edit supported options
- **WHEN** 在 VS Code 編輯 `layout`、`columns`、聯絡 `type` 或字型 `category`
- **THEN** 可取得當前支援的選項；無效值與缺少必要欄位可定位到欄位

#### Scenario: Change a contract definition
- **WHEN** 變更版型契約並執行專案的契約檢查
- **THEN** 型別、Schema 與執行期驗證由共同來源更新，或不一致時檢查失敗

### Requirement: Invalid data blocks delivery
設定檢查 SHALL 在開發與建置流程執行，遇到無效 JSON、欄位或跨檔案規則時提供可定位的診斷，且建置不得成功交付無效設定。

#### Scenario: Malformed JSON
- **WHEN** 一份店家 JSON 缺少結尾括號並啟動開發或建置流程
- **THEN** 流程回報該檔案的解析錯誤，建置以失敗結束

#### Scenario: Repair invalid configuration
- **WHEN** 將測試用錯誤資料還原為有效設定並重跑檢查及建置
- **THEN** 設定與建置通過，不殘留驗證用的錯誤資料
