# Proposal

## Why

完整品牌設定需讓維護者僅修改 JSON 就能選擇區塊色階與新增 Google Fonts，同時確保低對比、缺少中文字形或字型載入失敗時仍可閱讀。

## What Changes

- 以前置變更 `03-layout-composition` 通過驗證為進入條件。
- 三組品牌色衍生 100–900 色階，提供中性色 100–900 與黑白選項，完成預設色與前景修正。
- 店家預設的深色大標採 `primary-900`，背景對比不足時使用黑白備援。
- `theme.font.family` 為可擴充名稱，不用 enum 限制字型家族；`category` 僅接受 `serif`、`sans-serif`。
- 依 JSON 透過 Google Fonts CDN 載入；缺中文字形及載入失敗時，依類別使用繁體中文系統字型備援。
- 補全選項、設定範例與對比／字型備援驗證。

## Capabilities

### New Capabilities

- `theme-palette`: 品牌色階、區塊選色、Tailwind 對應與對比修正。
- `google-fonts`: JSON 驅動的 Google Fonts 載入及分類字型備援。

### Modified Capabilities

無。擴充既有基礎品牌能力；保留第二階段的最低文字對比與分類備援契約。

## Impact

未來影響主題模組、CSS、字型 stylesheet、Schema、資料及 README。新增字型不修改程式碼，不依賴 Google API key、不建立線上字型挑選器；本機驗證不要求 Google Fonts 服務可連線。
