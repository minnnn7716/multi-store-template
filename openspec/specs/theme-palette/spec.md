# theme-palette Specification

## Purpose

讓維護者從一致且有限的色彩選項設定服務區塊，同時保留各店品牌差異。色階生成、預設值與對比修正具有可驗證結果，避免更換品牌色或區塊背景後文字及按鈕變得難以閱讀。

## Requirements

### Requirement: Deterministic brand scales
系統 SHALL 為 `primary`、`secondary`、`tertiary` 各產生 100、200、300、400、500、600、700、800、900 九階色彩；相同基礎色 SHALL 產生相同結果，修改某店不得污染其他店。

#### Scenario: Repeat scale generation
- **WHEN** 以相同 HEX 基礎色重複產生色階
- **THEN** 每階色值一致，全部為有效色值，且三組品牌色各自可取得完整九階

#### Scenario: Change one brand color
- **WHEN** 修改花店 `primary`
- **THEN** 花店對應色階與使用它的區塊更新，健身房配色不受影響

### Requirement: Enumerated section color choices
服務區塊 SHALL 可選背景、標題與描述色；有效選項為 `primary-100` 至 `primary-900`、同階的 `secondary`、`tertiary`、`neutral`，以及 `black`、`white`，省略時有可讀的預設值。

#### Scenario: Choose colors with editor assistance
- **WHEN** 在 JSON 編輯服務區塊的背景、標題或描述顏色
- **THEN** 編輯器提供上述選項，合法設定可影響畫面；不存在的 `primary-950` 使設定驗證失敗

#### Scenario: Use default colors
- **WHEN** 省略服務區塊的顏色設定
- **THEN** 區塊使用白底，標題採用 `primary-900`，標題及描述對實際背景皆至少 4.5:1

#### Scenario: Use a brand heading on a solid background
- **WHEN** 未指定的服務大標或原本使用黑字的主視覺與聯絡大標，在其底色上使用 `primary-900` 可達 4.5:1
- **THEN** 大標使用店家深主色
- **AND** 若對比不足，使用符合對比要求的黑或白

### Requirement: Correct insufficient text contrast
手動指定的標題或描述色若與實際背景對比低於 4.5:1，系統 SHALL 改用黑白中對比較高者；已通過門檻的指定文字色 SHALL 保留。

#### Scenario: Correct a low contrast selection
- **WHEN** 在白色背景指定接近白色的文字色
- **THEN** 最終文字改為對比較高的黑色且對比至少 4.5:1
- **AND** 換成通過門檻的指定文字色時，該色不被覆寫

#### Scenario: Button shade differs from the base color
- **WHEN** 按鈕使用某品牌色階而不是原始 HEX 基礎色
- **THEN** 前景色依該實際色階背景計算，最終對比至少 4.5:1

### Requirement: Generated styles are available in production
設定顏色 SHALL 在正式建置後與開發環境一致，所有支援色階選項均能生效，不依執行期色值產生未包含於建置的樣式。

#### Scenario: Verify production theme output
- **WHEN** 建置並啟動正式模式，使用品牌色階與中性色階的服務設定
- **THEN** 實際背景與文字色符合選項及對比修正結果，不因樣式未生成而消失
