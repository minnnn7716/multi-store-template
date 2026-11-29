# Proposal

## Why

各階段驗收不能取代整體交付檢查。需確認文件能重現執行與設定修改流程，且面試必做及擴充需求都有證據可追溯。

## What Changes

- 以前置變更 `04-theme-typography` 通過驗證為進入條件。
- 將既有規格情境彙整為交付驗收清單，重跑兩店、入口、錯誤資料、版型、字型、對比、SEO 與響應式檢查。
- 更新 README 的執行方式、資料結構、修改範例、AI／人工修正紀錄、實際耗時、未完成與未來改善項目。
- 本變更不新增功能行為；問題修正須回到對應規格及測試，不偷偷擴大需求。

## Capabilities

### New Capabilities

無。本變更只有交付驗證與文件整理，使用 `skip_specs: true`；既有驗收依據見前四個變更與 `docs/spec-planning.md`，不另造重複規格。

### Modified Capabilities

無。若回歸發現需要改變已確認的功能行為，先提出決策並更新對應規格。

## Impact

未來影響 README、`docs/verification.md` 與必要的缺陷修正。無部署、正式上線、提交面試回覆或功能擴充。本次僅建立這些工作要做什麼及如何驗收的規劃。
