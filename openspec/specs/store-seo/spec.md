# store-seo Specification

## Purpose

讓搜尋引擎與輔助科技取得各店正確的頁面識別資訊與內容結構。店家 SEO 和可見頁面取自同一份設定，避免切換網址或修改店家內容後仍顯示另一家店的標題、描述或主標題。

## Requirements

### Requirement: Store specific metadata
店家頁面的標題與描述 SHALL 取自該店 JSON 的 `seo.title` 與 `seo.description`，且與頁面內容使用相同設定來源。

#### Scenario: Independent metadata for two stores
- **WHEN** 分別讀取花店與健身房頁面的 HTML
- **THEN** 各自的 title 與 description 符合對應 JSON，不出現另一店資料

#### Scenario: Update one SEO description
- **WHEN** 修改花店的 `seo.description` 並重載或重建
- **THEN** 花店描述更新，健身房描述保持原值，無需修改 metadata 程式碼

### Requirement: Semantic document outline
每家店頁面 SHALL 使用 `nav`、`main`、`section`、`footer` 等合適語意，保留單一主標題及合理的區塊標題層級，圖片依資訊意義提供替代文字。

#### Scenario: Inspect the core page structure
- **WHEN** 檢查兩店的核心頁面 HTML 與可存取性樹
- **THEN** 可辨識導覽、主內容、各服務與聯絡區塊及頁尾，主視覺標題為頁面 h1，區塊標題層級連貫
