# 📚 作業繳交管理系統 (Assignment Tracker)

一個適用於學校老師的作業繳交管理系統，追蹤學生作業繳交狀態、成績登記與統計分析。

![Assignment Tracker Preview](https://via.placeholder.com/800x400?text=Assignment+Tracker+Preview)

## ✨ 功能特色

### 📝 作業管理
- 新增、編輯、刪除作業
- 設定作業標題、科目、說明、截止日期
- 指定作業給特定學生或全班

### 📋 繳交狀態追蹤
- 即時查看每位學生的繳交狀態
- 自動判斷遲交（超過截止日期）
- 一鍵標記全班已繳交

### ⏰ 遲交提醒
- 儀表板顯示即將截止的作業
- 倒數計時顯示（分鐘/小時/天）
- 顏色區分緊急程度

### 📊 成績登記
- 支援分數（0-100）和等級（A-E）
- 自動根據分數計算等級
- 個人化評語功能

### 📈 統計報表
- 繳交率圓餅圖
- 成績分布長條圖
- 科目作業量分析
- 學生表現排名

### 💾 資料管理
- localStorage 本地儲存
- JSON 資料匯出/匯入
- 無需伺服器即可運行

## 🎯 快速開始

### 方法一：直接開啟（推薦）
直接用瀏覽器開啟 `index.html` 即可使用

```bash
# macOS
open index.html

# Windows
start index.html

# Linux
xdg-open index.html
```

### 方法二：使用 VS Code Live Server
```bash
# 在專案資料夾執行
npx live-server
```

### 方法三：部署到 Vercel
```bash
npm i -g vercel
vercel
```

## 📖 使用說明

### 新增作業
1. 點擊「作業管理」頁面
2. 點擊「新增作業」按鈕
3. 填寫作業標題、選擇科目、設定截止日期
4. 選擇指定學生（預設為全班）
5. 點擊「儲存」

### 登記繳交
1. 點擊右下角閃電按鈕或「繳交狀態」頁面
2. 選擇作業和學生
3. 填寫繳交日期
4. 點擊「儲存」

### 登記成績
1. 點擊右下角閃電按鈕或「成績登記」頁面
2. 選擇作業和學生
3. 填寫分數（系統自動計算等級）
4. 可選擇手動設定等級或新增評語
5. 點擊「儲存」

### 匯出/匯入資料
- 點擊右上角「匯出資料」可下載 JSON 檔案
- 點擊「匯入資料」可上傳之前匯出的 JSON 檔案

## 🛠️ 技術架構

| 技術 | 說明 |
|------|------|
| HTML5 | 語意化標籤 |
| CSS3 | Flexbox / Grid 響應式設計 |
| JavaScript | ES6+ 原生 JavaScript |
| Chart.js | 圖表繪製 |
| localStorage | 本地資料儲存 |
| Vercel | 部署平台 |

## 📁 專案結構

```
assignment-tracker/
├── index.html          # 主頁面
├── css/
│   └── style.css       # 樣式表
├── js/
│   ├── data.js         # 資料管理模組
│   ├── utils.js        # 工具函式
│   └── app.js          # 應用程式主邏輯
├── README.md
└── LICENSE
```

## 🎨 預設學生資料

系統預設包含 5 位學生：
- 王小明 (001)
- 李小華 (002)
- 陳大同 (003)
- 張小美 (004)
- 林小強 (005)

可在系統中新增、編輯、刪除學生資料。

## 🔧 自訂開發

### 修改預設科目
在 `index.html` 的「新增作業」表單中修改 select 選項：
```html
<select id="assignmentSubject">
    <option value="國文">國文</option>
    <option value="英文">英文</option>
    <!-- 新增或修改科目 -->
</select>
```

### 修改預設學生
在 `js/data.js` 中修改 `DEFAULT_STUDENTS` 陣列：
```javascript
const DEFAULT_STUDENTS = [
    { id: 'stu1', name: '王小明', number: '001' },
    // 新增或修改學生
];
```

## 📝 License

MIT License - 可自由使用於個人或商業專案

---

Made with ❤️ for teachers and educators