# 店家 JSON 規劃範例

以下保留規劃時的完整核心資料形狀。第一階段已建立實際可編輯的 [florist.json](../data/stores/florist.json)、[gym.json](../data/stores/gym.json)、生成的 Schema 與本機 SVG 素材；執行期範例使用 `.svg` 路徑，以實際 JSON 為準。所有店家及聯絡資訊均為虛構，不作實際聯絡測試。

## 花店：預定 data/stores/florist.json

```json
{
  "$schema": "../../schemas/store.schema.json",
  "name": "花日花藝",
  "storeSlug": "florist",
  "selection": {
    "backgroundImage": { "src": "/images/florist-selection.jpg", "alt": "" }
  },
  "seo": {
    "title": "花日花藝｜花束與花藝課程",
    "description": "提供日常花束、活動花藝與入門花藝課程的虛構花店。"
  },
  "theme": {
    "primary": "#805A64",
    "secondary": "#637861",
    "tertiary": "#D8BC98",
    "font": { "category": "serif" }
  },
  "hero": {
    "layout": "image-overlay",
    "title": "讓花走進你的日常",
    "description": "用一束花，記下值得珍惜的時刻。",
    "image": { "src": "/images/florist-hero.jpg", "alt": "桌面上的季節花束" }
  },
  "services": [
    {
      "id": "flower-services",
      "navLabel": "花藝服務",
      "title": "為每個時刻挑選花朵",
      "description": "從日常到紀念日，找到合適的花藝。",
      "layout": "card-grid",
      "columns": 3,
      "items": [
        {
          "name": "季節花束",
          "description": "依當季花材搭配專屬色調。",
          "image": { "src": "/images/florist-bouquet.jpg", "alt": "粉色系季節花束" }
        },
        { "name": "活動花藝", "description": "為小型聚會準備桌花與空間花藝。" },
        { "name": "花藝課程", "description": "適合初學者的花束與插花體驗。" }
      ]
    }
  ],
  "contact": {
    "layout": "image-split",
    "image": { "src": "/images/florist-contact.jpg", "alt": "花店入口與展示架" },
    "items": [
      { "type": "phone", "value": "02-0000-1000" },
      { "type": "email", "value": "florist@example.com" },
      { "type": "address", "value": "示範市花園路 10 號" },
      { "type": "line", "value": "花日花藝模擬預約", "href": "https://example.com/florist-line" }
    ],
    "hours": [
      { "label": "週一至週五", "value": "10:00–19:00" },
      { "label": "週六", "value": "11:00–18:00" },
      { "label": "週日", "value": "休息" }
    ]
  },
  "footer": { "text": "花藝與生活相伴。本網站為面試展示。" }
}
```

## 健身房：預定 data/stores/gym.json

```json
{
  "$schema": "../../schemas/store.schema.json",
  "name": "動能訓練所",
  "storeSlug": "gym",
  "selection": {
    "backgroundImage": { "src": "/images/gym-selection.jpg", "alt": "" }
  },
  "seo": {
    "title": "動能訓練所｜開始你的訓練計畫",
    "description": "提供私人教練、團體訓練與體能評估的虛構健身房。"
  },
  "theme": {
    "primary": "#183B47",
    "secondary": "#C65C32",
    "tertiary": "#B6CC54",
    "font": { "category": "sans-serif" }
  },
  "hero": {
    "layout": "image-overlay",
    "title": "從今天開始，累積你的力量",
    "description": "依自己的步調，建立長久的運動習慣。",
    "image": { "src": "/images/gym-hero.jpg", "alt": "明亮的重量訓練空間" }
  },
  "services": [
    {
      "id": "training-services",
      "navLabel": "訓練方案",
      "title": "找到適合自己的訓練",
      "description": "從入門到進階，由教練陪你設定目標。",
      "layout": "card-grid",
      "items": [
        {
          "name": "私人教練",
          "description": "依體能與目標安排個人訓練。",
          "image": { "src": "/images/gym-coaching.jpg", "alt": "教練指導重量訓練動作" }
        },
        { "name": "團體訓練", "description": "與夥伴一起建立規律運動習慣。" },
        { "name": "體能評估", "description": "認識目前的活動能力與訓練方向。" }
      ]
    }
  ],
  "contact": {
    "layout": "image-split",
    "image": { "src": "/images/gym-contact.jpg", "alt": "健身房接待區" },
    "items": [
      { "type": "phone", "value": "02-0000-2000" },
      { "type": "email", "value": "gym@example.com" },
      {
        "type": "address",
        "value": "示範市活力路 20 號",
        "href": "https://example.com/gym-map"
      }
    ],
    "hours": [
      { "label": "週一至週五", "value": "07:00–22:00" },
      { "label": "週六與週日", "value": "09:00–20:00" }
    ]
  },
  "footer": { "text": "每一次練習都是進步。本網站為面試展示。" }
}
```

## 修改與驗證時機

| 修改目的 | 如何調整 | 可驗證階段 |
| --- | --- | --- |
| 店名 | 修改 name，入口與店家頁同步使用 | 01 最小頁面，02 完整頁面 |
| 入口背景 | 修改 selection.backgroundImage.src，不動 hero.image | 01 |
| 新增店家 | 複製檔案，檔名與 storeSlug 改為相同且唯一值，修改內容後重載／重建 | 01 起，不需改 registry |
| 品牌色 | 修改 theme 三個六位 HEX | 02 基礎色、04 完整色階 |
| 服務卡片 | 調整 items；範例仍保留至少三卡，columns 可省略或 2／3／4 | 02 |
| 服務排序與數量 | 修改 services；id 保持唯一且穩定，最終示範各三區塊 | 02 陣列行為、03 完整示範 |
| 系統字型 | 修改 font.category 為 serif 或 sans-serif | 02 |
| Google Fonts | 在 font 物件新增 family，例如 Noto Serif TC，仍保留 category | 04；範例名稱不是限制清單 |

以下是第四階段的 `theme.font` 值範例，取代原有 font 物件；不代表只允許此家族：

```json
{
  "family": "Noto Serif TC",
  "category": "serif"
}
```

第四階段可在服務區塊新增下列 `colors` 物件。低對比的指定文字色會由系統修正，不能只依 JSON 值推斷最後前景：

```json
{
  "background": "primary-100",
  "title": "primary-900",
  "description": "neutral-700"
}
```

版型所需欄位見第三階段 Design，最終三服務區塊範例在第三階段實作時擴充。營業時間為展示文字，沒有即時營業狀態功能。修改案例測試完應移除臨時店家、還原資料，再重跑設定驗證與建置。
