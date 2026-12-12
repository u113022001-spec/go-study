// 由 AI Agent 依據 agent.md 規則解析 uploads/sample-notes.md 所產出之結構化資料
window.GO_STUDY_DATA = {
  generatedAt: "2026-12-12T15:50:00+08:00",
  ruleVersion: "1.1",
  packs: [
    {
      id: "os-scheduling-deadlock",
      title: "作業系統：CPU 排程與死結核心考點",
      subject: "作業系統 (Operating Systems)",
      sourceFile: "uploads/sample-notes.md",
      recommendedExamName: "作業系統期中考",
      instructions: {
        summary: "本份教材聚焦作業系統三大考點：CPU 排程演算法特性與指標、臨界區間同步三大條件，以及死結的四大必要條件與四大處理策略。考試常以觀念比較與情境計算題出現。",
        keyFocus: [
          "熟記各排程演算法（FCFS、SJF/SRTF、RR、Priority）是否具搶佔性、優缺點與極端退化條件。",
          "區分 Critical Section 三大條件：Mutual Exclusion、Progress、Bounded Waiting 的精確定義。",
          "背熟 Deadlock 四大必要條件，並對應每種 Deadlock Prevention 手段分別破壞哪一個條件。",
          "理解 Banker's Algorithm 確保系統維持 Safe State（注意：Unsafe State 不等於一定會發生 Deadlock）。"
        ],
        pitfalls: [
          "常混淆陷阱：Unsafe State 只是「可能」導致死結，並不代表當下已經處於死結狀態。",
          "Round-Robin 的 Time Quantum 並非越小越好；過小會導致頻繁 Context Switch，反而拖垮系統吞吐量。",
          "解決 Priority Scheduling 飢餓 (Starvation) 的標準作法是 Aging（老化），而不是增加 Time Quantum。"
        ],
        studySteps: [
          "步驟 1：先閱讀「AI 學習指示」建立排程、同步與死結的整體心智地圖。",
          "步驟 2：在待辦清單挑選高優先任務並「綁定番茄鐘」，開啟 25 分鐘深度專注。",
          "步驟 3：動手整理四種排程演算法比較表，並手寫驗證一次死結預防對應條件。",
          "步驟 4：對照統計儀表板檢視剩餘番茄鐘預估量，安排考前最後衝刺排程。"
        ]
      },
      todos: [
        {
          id: "os-todo-1",
          text: "精讀 CPU 排程四種演算法並整理優缺點比較表",
          priority: "high",
          estimatedPomodoros: 1,
          done: false
        },
        {
          id: "os-todo-2",
          text: "默寫臨界區間三大條件與死結四大必要條件",
          priority: "high",
          estimatedPomodoros: 1,
          done: false
        },
        {
          id: "os-todo-3",
          text: "演練 Banker's Algorithm 安全序列計算例題",
          priority: "medium",
          estimatedPomodoros: 2,
          done: false
        },
        {
          id: "os-todo-4",
          text: "整理常見易錯觀念（Unsafe vs Deadlock、Aging）考前筆記",
          priority: "low",
          estimatedPomodoros: 1,
          done: false
        }
      ]
    }
  ]
};
