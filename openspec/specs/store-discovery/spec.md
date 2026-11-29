# store-discovery Specification

## Purpose

讓訪客從網站入口找到目前設定的店家，並透過店家網址開啟對應內容。入口與店家頁面使用相同的有效設定集合，讓維護者新增 JSON 後不需要再修改路由清單或入口元件。

## Requirements

### Requirement: Data driven store directory
根路徑 `/` SHALL 為每份有效店家 JSON 顯示一個具店名及店家連結的選項，數量不得寫死為兩筆。

#### Scenario: Two configured stores
- **WHEN** 設定集合包含花店與健身房並開啟 `/`
- **THEN** 入口顯示兩個可操作的選項，分別連到各自的 `storeSlug` 網址

#### Scenario: Add or remove a store
- **WHEN** 複製有效設定，修改為唯一且與檔名相符的第三個 slug，並重新載入開發環境或重新建置
- **THEN** 入口顯示三筆且第三家店網址可開啟，不修改共用元件或路由清單
- **AND** 移除該臨時設定後重載或重建，入口恢復兩筆，臨時網址回傳 404

### Requirement: Per store selection background
入口中的每個店家選項 SHALL 使用該店 JSON 的 `selection.backgroundImage` 作為背景圖片，店名與連結不依賴圖片才能辨認。

#### Scenario: Independently change a selection image
- **WHEN** 只修改花店的 `selection.backgroundImage.src`
- **THEN** 花店入口選項背景更新，健身房選項與兩店主視覺不受影響

#### Scenario: Accessible directory at required widths
- **WHEN** 以 375px、1280px 寬度瀏覽入口並使用 Tab 與 Enter 操作
- **THEN** 店名清楚、選項可取得焦點並前往正確店家，無整頁橫向溢出
- **AND** 圖片上的文字使用不透明襯底以確保對比

### Requirement: Store slug resolves matching content
店家網址 SHALL 從設定集合取得對應店家；第一階段最小頁面至少顯示該店的店名與主視覺標題。

#### Scenario: Open each starter store
- **WHEN** 分別開啟花店與健身房設定的網址
- **THEN** 最小頁面分別顯示各自的 `name` 及 `hero.title`

#### Scenario: Change only one store name
- **WHEN** 修改花店 JSON 的 `name` 後重載頁面
- **THEN** 花店入口選項與花店頁面顯示新店名，健身房內容保持原值

### Requirement: Unknown stores return not found
不在設定集合中的 slug SHALL 顯示 404，不以任一家店內容或成功的空白頁替代。

#### Scenario: Request an unknown store
- **WHEN** 開啟 `/unknown-store` 且不存在該設定
- **THEN** 回應為 HTTP 404 並顯示找不到頁面的內容
