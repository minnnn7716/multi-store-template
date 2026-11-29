# core-storefront Specification

## Purpose

定義同一組頁面與區塊供不同店家共用時的可見行為，讓訪客理解服務並取得聯絡資訊。核心版本即可驗證面試要求，後續新增版型仍沿用資料順序、聯絡與響應式契約。

## Requirements

### Requirement: Shared page composition
店家頁面 SHALL 依序呈現 Navbar、單一主視覺、服務陣列、聯絡資訊與營業時間、Footer；內容由對應設定提供，不以店名或 slug 撰寫專用內容分支。

#### Scenario: Fit the storefront hero below the navigation
- **WHEN** 在手機或桌機開啟任一主視覺版型
- **THEN** 橫幅高度等於 `100svh` 減去固定導覽列高度

#### Scenario: Render the two core examples
- **WHEN** 開啟花店與健身房頁面
- **THEN** 每頁依上述順序呈現對應店家的文字、圖片與頁尾文字
- **AND** 第二階段每店至少一個卡片服務區塊，內含至少三張卡片

#### Scenario: Copy a configuration to a new store
- **WHEN** 以有效 JSON、唯一 slug 與對應素材新增店家並重載或重建
- **THEN** 同一組頁面與區塊能呈現新店家，不需新增店家專用元件

### Requirement: Core block layouts
核心頁面 SHALL 支援主視覺 `image-overlay`、服務 `card-grid`、聯絡 `image-split`；卡片顯示名稱、描述及選填圖片，主視覺顯示標題與描述。

#### Scenario: Core layouts at desktop width
- **WHEN** 在 1280px 寬度開啟使用核心版型的設定
- **THEN** 主視覺文字疊於圖片並有不透明襯底，卡片依設定排欄，聯絡圖片與資訊左右排列

#### Scenario: Card without optional image
- **WHEN** 一張服務卡片只有名稱與描述
- **THEN** 卡片正常顯示文字，不產生空白圖片或破損的圖片元素

### Requirement: Card grid columns
卡片版型 SHALL 接受桌機 `columns` 為 2、3、4，省略時為三欄；375px 寬度一律一欄。

#### Scenario: Default and explicit column counts
- **WHEN** 在 1280px 分別省略 `columns`、設為 2、3、4
- **THEN** 卡片依序以三、二、三、四欄呈現
- **AND** 相同資料在 375px 均改為一欄

### Requirement: Navigation follows service configuration
Navbar SHALL 顯示店名、依服務陣列順序產生頁內連結，文字使用 `navLabel` 或缺省時的標題，並提供聯絡入口。頁內連結 SHALL 平滑捲動，偏好減少動態效果時立即定位。定位後區塊標題 SHALL 可見。

#### Scenario: Reorder and relabel services
- **WHEN** 調換服務陣列順序、增減區塊或修改 `navLabel`
- **THEN** 區塊與 Navbar 順序及標籤同步，未提供 `navLabel` 時使用該區塊標題

#### Scenario: Follow an anchor with keyboard
- **WHEN** 以鍵盤啟動任一服務或聯絡連結
- **THEN** 頁面移至對應區塊，標題不被導覽遮蔽，焦點樣式可辨識

#### Scenario: Scroll smoothly to an anchor
- **WHEN** 訪客點擊服務或聯絡的頁內連結
- **THEN** 網址保留錨點，頁面平滑捲動，結束後目標區塊頂端貼齊固定導覽列底部，且可見對應標題
- **AND** 瀏覽器偏好減少動態效果時直接定位到同一標題

### Requirement: Fixed navigation and mobile menu
Navbar SHALL 固定在視窗頂端。1024px 起直接顯示連結，較窄時以預設收合的漢堡按鈕控制。選單 SHALL 支援鍵盤開關，選取連結後收合，並保留目標區塊標題的可見性。

#### Scenario: Keep navigation visible when scrolling
- **WHEN** 以 1280px 或 375px 寬度捲動店家頁面
- **THEN** Navbar 仍位於視窗頂端，頁面初始內容與錨點標題均未被遮住

#### Scenario: Open and close a mobile menu with the keyboard
- **WHEN** 以 375px 寬度用 Enter 開啟漢堡選單
- **THEN** 可以 Tab 到導覽連結，按 Escape 收合後焦點回到按鈕
- **AND** 選取頁內連結也會收合，網址保留錨點且目標標題可見

### Requirement: Contact links and opening hours
聯絡區塊 SHALL 依 `type` 顯示內建圖示及文字，電話使用 `tel:`、Email 使用 `mailto:`，LINE 使用設定連結，地址有地圖連結時可開啟，否則顯示文字；營業時間依設定呈現並支援休息日。

#### Scenario: All contact types
- **WHEN** 設定電話、Email、地址與 LINE
- **THEN** 各項圖示與類型相符，文字可閱讀，電話與 Email 的連結協定正確，LINE 及已設定的地圖連結指向 JSON 中的網址

#### Scenario: Address without map and a closed day
- **WHEN** 地址未設地圖連結，且營業時間含週日休息
- **THEN** 地址顯示為文字，營業時間依原順序顯示並包含週日休息

### Requirement: Responsive readable storefront
兩店的核心頁面 SHALL 在 375px 與至少 1280px 寬度可讀、可操作且無整頁橫向溢出；窄螢幕的圖文並排 SHALL 堆疊，導覽及連結 SHALL 可由鍵盤操作。

#### Scenario: Four core viewport checks
- **WHEN** 分別以兩家店乘上 375px、1280px 四種組合檢查頁面
- **THEN** 圖片與文字在容器內，聯絡版型於手機堆疊，導覽全部項目可到達且控制不被裁切
