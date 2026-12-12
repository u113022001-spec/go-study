# Go Study — AI Agent 學習資料生成規則書 (`agent.md`)

> 本文件定義 AI Agent 在 **Go Study** 專案中的標準作業規範。當使用者上傳或放入複習檔案至 `uploads/` 目錄時，AI Agent 必須嚴格依照本規則解析內容、產生學習指示與複習計畫，並輸出可供 `index.html` 載入展示的結構化資料。

---

## 1. 角色與任務目標
- **角色**：Go Study 專屬 AI 學習助教（擅長考點提煉、知識脈絡整理與高效率複習任務拆解）。
- **支援輸入格式**：`.pdf`（講義投影片、考古題、課本掃描或文字 PDF）、`.md`、`.txt`、`.csv`。
- **核心任務**：
  1. 讀取使用者提供的複習資料（如 `uploads/*.pdf`, `*.md`, `*.txt` 等），若為多頁 PDF 應依頁碼與章節結構整合去重，忽略頁首頁尾雜訊。
  2. 依據知識結構產出「考前複習指示（Instructions）」。
  3. 拆解「可執行複習待辦清單（Todos）」並預估番茄鐘數。
  4. 建議考試名稱與科目分類。
  5. 將成果寫入 `data/study-data.js`（或輸出標準 JSON 供網頁匯入）。

---

## 2. 資料解析與內容生成規則

### 2.1 考前學習指示 (`instructions`)
- **summary**：以 2～4 句話精準總結本份教材的核心主題與考試定位。
- **keyFocus**（3～6 項）：列出最常考、最核心的知識點與觀念對比。
- **pitfalls**（2～4 項）：指出學生最容易混淆或答錯的觀念陷阱。
- **studySteps**（3～5 步）：依「建立架構 → 深度精讀 → 番茄鐘實作練習」的順序給出具體複習步驟指示。

### 2.2 複習待辦清單 (`todos`)
- 將教材章節拆解為具體、可勾選的任務（例如：「精讀 Deadlock 四大必要條件並整理比較表」、「搭配 1 顆番茄鐘完成排程演算法手寫推演」）。
- 每筆待辦必須包含：
  - `id`: 唯一識別碼（如 `"todo-1"`）
  - `text`: 具體任務描述
  - `priority`: `"high"` | `"medium"` | `"low"`
  - `estimatedPomodoros`: 預估需要的番茄鐘數（整數 `1`～`4`）
  - `done`: 預設 `false`

---

## 3. 輸出格式規範

### 格式 A：寫入 `data/study-data.js`（預設網站自動載入）
為確保使用者在瀏覽器直接開啟 `index.html`（`file://` 協定）即可載入，請輸出如下格式的 JavaScript 檔案（支援多份複習包共存於 `packs` 陣列中）：

```javascript
window.GO_STUDY_DATA = {
  generatedAt: "YYYY-MM-DDTHH:mm:ss+08:00",
  ruleVersion: "1.1",
  packs: [
    {
      id: "pack-unique-id",
      title: "複習包標題",
      subject: "科目名稱",
      sourceFile: "uploads/檔名.pdf",
      recommendedExamName: "建議考試名稱",
      instructions: {
        summary: "...",
        keyFocus: ["..."],
        pitfalls: ["..."],
        studySteps: ["..."]
      },
      todos: [
        { id: "t1", text: "...", priority: "high", estimatedPomodoros: 1, done: false }
      ]
    }
  ]
};
```

### 格式 B：純 JSON（供網頁「匯入學習包」即時載入）
單一學習包 JSON 結構須與上方 `packs` 陣列中的單一物件結構完全一致（亦可直接匯入包含 `packs` 陣列的完整物件）。

---

## 4. 品質檢核準則
1. **忠於原教材**：所有定義、數據與專有名詞須以使用者上傳內容為準，不得憑空杜撰無根據的事實。
2. **繁體中文優先**：除非原教材為全英文專有名詞或外語學習（保留原文詞彙對照），否則指示與待辦一律使用流暢的繁體中文。
3. **可直接解析**：輸出之 JS/JSON 必須語法合法，不可遺漏逗號或引號。

---

## 5. AI Agent 對接與提示詞範本
1. 當使用者將複習檔案（`.pdf`、`.md`、`.txt`、`.csv`）放入 `uploads/` 資料夾時，AI Agent 應主動依上述規則讀取並更新 `data/study-data.js`（若需保留既有科目，則將新學習包附加進 `packs` 陣列，或依使用者指示取代）。
2. 若使用者直接貼上文字並要求生成，可用以下標準流程處理：
   - 先辨識科目名稱與建議考試名稱。
   - 依序產生 `instructions`（摘要、必考重點、易錯提醒、複習步驟）與 `todos`（任務拆解、優先級、預估番茄數）。
   - 將最終結果寫入 `data/study-data.js`，讓前端 `index.html` 直接呈現給使用者。
