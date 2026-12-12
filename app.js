/**
 * Go Study — 專注複習與考前規劃應用邏輯
 */
(() => {
  "use strict";

  const STORAGE_KEY = "go_study_state_v2";
  const RING_CIRCUMFERENCE = 2 * Math.PI * 52; // 326.7256
  const DEFAULT_TITLE = "Go Study — 專注複習與考前規劃";

  const DRINK_MENU = [
    {
      id: "drink-01",
      name: "珍珠奶茶",
      tag: "經典必喝",
      desc: "香醇紅茶撞擊鮮奶與 Q 彈黑糖珍珠，讀書必備能量來源。",
      img: "assets/drinks/drink-01.jpg"
    },
    {
      id: "drink-02",
      name: "四季春青茶",
      tag: "清爽茶香",
      desc: "清冽回甘的高山青茶，無負擔提神首選。",
      img: "assets/drinks/drink-02.jpg"
    },
    {
      id: "drink-03",
      name: "翡翠檸檬綠",
      tag: "酸甜解膩",
      desc: "翠綠茉莉綠茶搭配現榨青檸片，瞬間喚醒昏沉思緒。",
      img: "assets/drinks/drink-03.jpg"
    },
    {
      id: "drink-04",
      name: "黑糖珍珠鮮奶",
      tag: "濃郁幸福",
      desc: "手炒黑糖掛杯虎紋搭配濃厚鮮乳，考前衝刺最療癒的慰勞。",
      img: "assets/drinks/drink-04.jpg"
    },
    {
      id: "drink-05",
      name: "薄荷奶綠",
      tag: "沁涼招牌",
      desc: "清新薄荷結合溫潤奶綠與綿密奶霜，呼應計時器的清爽滋味。",
      img: "assets/drinks/drink-05.jpg"
    },
    {
      id: "drink-06",
      name: "多多綠茶",
      tag: "懷舊人氣",
      desc: "酸甜養樂多融入清香綠茶，記憶中最順口的讀書搭檔。",
      img: "assets/drinks/drink-06.jpg"
    },
    {
      id: "drink-07",
      name: "芒果楊枝甘露",
      tag: "夏日特調",
      desc: "香甜芒果泥、西米露與紅柚果粒層層堆疊，滿口果香驚喜。",
      img: "assets/drinks/drink-07.jpg"
    },
    {
      id: "drink-08",
      name: "草莓芝士奶蓋",
      tag: "粉嫩奶蓋",
      desc: "酸甜草莓果茶鋪上微鹹濃郁芝士奶蓋，視覺味覺雙重享受。",
      img: "assets/drinks/drink-08.jpg"
    },
    {
      id: "drink-09",
      name: "芋泥波波鮮奶",
      tag: "綿密飽足",
      desc: "手作紫芋泥搭配晶瑩脆波波與香濃鮮奶，深夜複習最佳補給。",
      img: "assets/drinks/drink-09.jpg"
    },
    {
      id: "drink-10",
      name: "百香雙響炮",
      tag: "咀嚼系推",
      desc: "酸香百香果茶加上珍珠與椰果雙重口感，越嚼越有精神。",
      img: "assets/drinks/drink-10.jpg"
    }
  ];

  // =========================================================
  // 狀態管理
  // =========================================================
  function getDefaultExamDateISO(daysAhead = 12) {
    const d = new Date(Date.now() + daysAhead * 86400 * 1000);
    d.setHours(9, 0, 0, 0);
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function createInitialState() {
    return {
      theme: "light",
      sidebarCollapsed: false,
      scratchpad: "",
      exams: [
        {
          id: "exam-default-1",
          name: "期中重要考試",
          date: getDefaultExamDateISO(12),
          note: "目標 90 分以上"
        }
      ],
      activeExamId: "exam-default-1",
      pomo: {
        focusMin: 25,
        shortMin: 5,
        longMin: 15,
        autoStartBreak: false,
        desktopNotify: false,
        completedToday: 0,
        totalFocusMinutes: 0,
        lastDate: new Date().toDateString(),
        linkedTodoId: null
      },
      todos: [
        {
          id: "todo-init-1",
          text: "整理核心章節重點筆記",
          priority: "high",
          estimatedPomodoros: 2,
          done: false
        },
        {
          id: "todo-init-2",
          text: "完成重點題型練習並檢討錯題",
          priority: "medium",
          estimatedPomodoros: 1,
          done: false
        }
      ],
      drinkShop: {
        expanded: false,
        tickets: 1,
        selectedId: "drink-01",
        counts: {},
        rewardedTodoIds: []
      }
    };
  }

  function loadState() {
    const fallback = createInitialState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      const merged = { ...fallback, ...parsed };
      merged.pomo = { ...fallback.pomo, ...(parsed.pomo || {}) };
      merged.drinkShop = { ...fallback.drinkShop, ...(parsed.drinkShop || {}) };
      if (!Array.isArray(merged.drinkShop.rewardedTodoIds)) merged.drinkShop.rewardedTodoIds = [];
      if (!merged.drinkShop.counts || typeof merged.drinkShop.counts !== "object") merged.drinkShop.counts = {};
      if (!Array.isArray(merged.todos)) merged.todos = fallback.todos;
      if (!Array.isArray(merged.exams)) merged.exams = fallback.exams;
      if (merged.pomo.lastDate !== new Date().toDateString()) {
        merged.pomo.completedToday = 0;
        merged.pomo.lastDate = new Date().toDateString();
      }
      return merged;
    } catch {
      return fallback;
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // 忽略私有瀏覽模式配額限制
    }
  }

  // =========================================================
  // DOM 參照與工具函式
  // =========================================================
  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const container = $("toastContainer");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 2800);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function playChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + idx * 0.14 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.14 + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.14);
        osc.stop(ctx.currentTime + idx * 0.14 + 0.48);
      });
    } catch {
      // 忽略瀏覽器音效阻擋
    }
  }

  // =========================================================
  // 主題切換
  // =========================================================
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const isDark = state.theme === "dark";
    $("themeIcon").textContent = isDark ? "☀️" : "🌙";
    $("themeLabel").textContent = isDark ? "淺色模式" : "深色模式";
    $("immThemeToggleBtn").textContent = isDark ? "☀️ 淺色模式" : "🌙 深色模式";
  }

  function toggleTheme() {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme();
    saveState();
  }

  $("themeToggleBtn").addEventListener("click", toggleTheme);
  $("immThemeToggleBtn").addEventListener("click", toggleTheme);

  // =========================================================
  // 左側待辦欄收合／展開控制
  // =========================================================
  function applySidebarState() {
    const collapsed = Boolean(state.sidebarCollapsed);
    $("workspaceShell").classList.toggle("sidebar-collapsed", collapsed);
    $("topbarTodoToggleBtn").setAttribute("aria-expanded", String(!collapsed));
  }

  function toggleSidebar(forceCollapsed) {
    state.sidebarCollapsed = typeof forceCollapsed === "boolean" ? forceCollapsed : !state.sidebarCollapsed;
    applySidebarState();
    saveState();
  }

  $("collapseSidebarBtn").addEventListener("click", () => toggleSidebar(true));
  $("expandSidebarBtn").addEventListener("click", () => toggleSidebar(false));
  $("topbarTodoToggleBtn").addEventListener("click", () => toggleSidebar());

  // =========================================================
  // 考試倒計時模組
  // =========================================================
  let countdownInterval = null;

  function renderExamSelector() {
    const select = $("examSelect");
    select.innerHTML = "";
    if (!state.exams.length) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "尚未設定考試";
      select.appendChild(opt);
      updateCountdownDigits();
      return;
    }

    state.exams.forEach((ex) => {
      const opt = document.createElement("option");
      opt.value = ex.id;
      opt.textContent = ex.name;
      select.appendChild(opt);
    });

    if (!state.exams.some((e) => e.id === state.activeExamId)) {
      state.activeExamId = state.exams[0].id;
    }
    select.value = state.activeExamId;
    updateCountdownDigits();
  }

  function updateCountdownDigits() {
    const exam = state.exams.find((e) => e.id === state.activeExamId);
    if (!exam) {
      $("activeExamMeta").textContent = "點擊「管理考試」新增目標";
      $("cdDays").textContent = "00";
      $("cdHours").textContent = "00";
      $("cdMinutes").textContent = "00";
      $("cdSeconds").textContent = "00";
      $("examTargetDateText").textContent = "目標日期：--";
      $("examNoteText").textContent = "";
      $("examUrgencyBadge").textContent = "未設定";
      $("examUrgencyBadge").className = "badge badge-info";
      return;
    }

    const targetTime = new Date(exam.date).getTime();
    const diff = targetTime - Date.now();
    $("activeExamMeta").textContent = exam.name;
    $("examTargetDateText").textContent = `目標：${exam.date.replace("T", " ")}`;
    $("examNoteText").textContent = exam.note || "";

    if (Number.isNaN(targetTime) || diff <= 0) {
      $("cdDays").textContent = "00";
      $("cdHours").textContent = "00";
      $("cdMinutes").textContent = "00";
      $("cdSeconds").textContent = "00";
      $("examUrgencyBadge").textContent = "已到達／結束";
      $("examUrgencyBadge").className = "badge badge-danger";
      return;
    }

    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    $("cdDays").textContent = String(days).padStart(2, "0");
    $("cdHours").textContent = String(hours).padStart(2, "0");
    $("cdMinutes").textContent = String(minutes).padStart(2, "0");
    $("cdSeconds").textContent = String(seconds).padStart(2, "0");

    const badge = $("examUrgencyBadge");
    if (days <= 3) {
      badge.textContent = "🔥 最後衝刺";
      badge.className = "badge badge-danger";
    } else if (days <= 14) {
      badge.textContent = "⚡ 倒數備戰";
      badge.className = "badge badge-warn";
    } else {
      badge.textContent = "📘 穩步複習";
      badge.className = "badge badge-success";
    }
  }

  function renderExamManagerList() {
    const list = $("examManagerList");
    list.innerHTML = "";
    if (!state.exams.length) {
      list.innerHTML = `<li class="muted-text">目前沒有考試項目</li>`;
      return;
    }
    state.exams.forEach((ex) => {
      const li = document.createElement("li");
      li.innerHTML = `
        <div>
          <strong>${escapeHtml(ex.name)}</strong>
          <div class="muted-text">${escapeHtml(ex.date.replace("T", " "))} ${ex.note ? "· " + escapeHtml(ex.note) : ""}</div>
        </div>
        <button class="btn btn-sm btn-ghost text-danger" data-del-exam="${ex.id}" type="button">刪除</button>
      `;
      list.appendChild(li);
    });
  }

  $("examSelect").addEventListener("change", (e) => {
    state.activeExamId = e.target.value;
    saveState();
    updateCountdownDigits();
  });

  $("manageExamsBtn").addEventListener("click", () => {
    renderExamManagerList();
    $("examModal").showModal();
  });

  $("addExamForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("examNameInput").value.trim();
    const date = $("examDateInput").value;
    const note = $("examNoteInput").value.trim();
    if (!name || !date) return;
    const newExam = { id: `exam-${Date.now()}`, name, date, note };
    state.exams.push(newExam);
    state.activeExamId = newExam.id;
    saveState();
    e.target.reset();
    renderExamManagerList();
    renderExamSelector();
    renderDashboardStats();
    showToast("已新增考試倒計時");
  });

  $("examManagerList").addEventListener("click", (e) => {
    const id = e.target.dataset.delExam;
    if (!id) return;
    state.exams = state.exams.filter((ex) => ex.id !== id);
    saveState();
    renderExamManagerList();
    renderExamSelector();
    renderDashboardStats();
  });

  // =========================================================
  // 番茄鐘模組（主面板與沉浸式讀書模式同步）
  // =========================================================
  let pomoMode = "focus"; // "focus" | "shortBreak" | "longBreak"
  let pomoRunning = false;
  let pomoTimerId = null;
  let pomoRemainingSec = state.pomo.focusMin * 60;

  function getModeTotalSeconds(mode) {
    if (mode === "shortBreak") return state.pomo.shortMin * 60;
    if (mode === "longBreak") return state.pomo.longMin * 60;
    return state.pomo.focusMin * 60;
  }

  function renderPomodoroUI() {
    const total = getModeTotalSeconds(pomoMode);
    const min = Math.floor(pomoRemainingSec / 60);
    const sec = pomoRemainingSec % 60;
    const formatted = `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;

    const ratio = total > 0 ? pomoRemainingSec / total : 0;
    const offset = RING_CIRCUMFERENCE * (1 - ratio);
    const strokeColor = pomoMode === "focus" ? "var(--mint)" : "var(--mint-break)";
    const startText = pomoRunning ? "⏸ 暫停" : pomoMode === "focus" ? "▶ 開始專注" : "▶ 開始休息";
    const statusText = pomoRunning
      ? pomoMode === "focus" ? "深度專注中..." : "放鬆休息中..."
      : "準備就緒";

    // 更新一般模式與沉浸式模式計時器
    ["pomoTimeDisplay", "immTimeDisplay"].forEach((id) => {
      $(id).textContent = formatted;
    });

    ["pomoRingProgress", "immRingProgress"].forEach((id) => {
      const ring = $(id);
      ring.style.strokeDasharray = String(RING_CIRCUMFERENCE);
      ring.style.strokeDashoffset = String(offset);
      ring.style.stroke = strokeColor;
    });

    ["pomoStartBtn", "immStartBtn"].forEach((id) => {
      $(id).textContent = startText;
    });

    ["pomoStatusText", "immStatusText"].forEach((id) => {
      $(id).textContent = statusText;
    });

    const linked = state.todos.find((t) => t.id === state.pomo.linkedTodoId);
    const linkedLabel = linked ? `🎯 專注中：${linked.text}` : "自由專注中";
    $("pomoLinkedTask").textContent = linkedLabel;
    $("immLinkedTask").textContent = linkedLabel;

    // 瀏覽器分頁標題即時倒數
    if (pomoRunning) {
      const modeText = pomoMode === "focus" ? "專注中" : "休息中";
      document.title = `${formatted} · ${modeText} - Go Study`;
    } else {
      document.title = DEFAULT_TITLE;
    }
  }

  function sendDesktopNotification(title, body) {
    if (!state.pomo.desktopNotify) return;
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    try {
      new Notification(title, { body });
    } catch {
      // 忽略瀏覽器通知限制
    }
  }

  function switchPomoMode(mode) {
    if (pomoTimerId) {
      clearInterval(pomoTimerId);
      pomoTimerId = null;
    }
    pomoRunning = false;
    pomoMode = mode;
    pomoRemainingSec = getModeTotalSeconds(mode);
    document.querySelectorAll(".pomo-mode-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.mode === mode);
    });
    renderPomodoroUI();
  }

  document.querySelectorAll(".pomo-mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchPomoMode(btn.dataset.mode));
  });

  function startPomoTimer() {
    if (pomoRunning) return;
    pomoRunning = true;
    renderPomodoroUI();
    pomoTimerId = setInterval(() => {
      if (pomoRemainingSec > 0) {
        pomoRemainingSec -= 1;
        renderPomodoroUI();
        return;
      }

      clearInterval(pomoTimerId);
      pomoTimerId = null;
      pomoRunning = false;
      playChime();

      if (pomoMode === "focus") {
        state.pomo.completedToday += 1;
        state.pomo.totalFocusMinutes += state.pomo.focusMin;
        saveState();
        renderDashboardStats();
        showToast(`🎉 完成 1 顆番茄鐘（+${state.pomo.focusMin} 分鐘專注）！`);
        sendDesktopNotification(
          "番茄鐘專注完成 🎉",
          `已完成 ${state.pomo.focusMin} 分鐘專注，${state.pomo.autoStartBreak ? "已自動進入休息時間！" : "記得起來喝口水休息一下。"}`
        );
        switchPomoMode("shortBreak");
        if (state.pomo.autoStartBreak) {
          startPomoTimer();
        }
      } else {
        showToast("休息結束，準備進入下一輪專注！");
        sendDesktopNotification("休息時間結束 ⏰", "準備好開始下一輪專注了嗎？");
        switchPomoMode("focus");
      }
    }, 1000);
  }

  function togglePomoRun() {
    if (pomoRunning) {
      clearInterval(pomoTimerId);
      pomoTimerId = null;
      pomoRunning = false;
      renderPomodoroUI();
      return;
    }
    startPomoTimer();
  }

  $("pomoStartBtn").addEventListener("click", togglePomoRun);
  $("immStartBtn").addEventListener("click", togglePomoRun);

  $("pomoResetBtn").addEventListener("click", () => switchPomoMode(pomoMode));
  $("immResetBtn").addEventListener("click", () => switchPomoMode(pomoMode));

  function openPomoSettings() {
    $("setFocusMin").value = state.pomo.focusMin;
    $("setShortMin").value = state.pomo.shortMin;
    $("setLongMin").value = state.pomo.longMin;
    $("setAutoBreak").checked = Boolean(state.pomo.autoStartBreak);
    $("setDesktopNotify").checked = Boolean(state.pomo.desktopNotify);
    $("pomoModal").showModal();
  }

  $("pomoSettingsBtn").addEventListener("click", openPomoSettings);
  $("immSettingsBtn").addEventListener("click", openPomoSettings);

  $("pomoSettingsForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    state.pomo.focusMin = Math.max(1, Number($("setFocusMin").value) || 25);
    state.pomo.shortMin = Math.max(1, Number($("setShortMin").value) || 5);
    state.pomo.longMin = Math.max(1, Number($("setLongMin").value) || 15);
    state.pomo.autoStartBreak = $("setAutoBreak").checked;

    let wantNotify = $("setDesktopNotify").checked;
    if (wantNotify) {
      if (!("Notification" in window)) {
        showToast("目前瀏覽器不支援桌面通知功能");
        wantNotify = false;
      } else if (Notification.permission === "default") {
        const perm = await Notification.requestPermission();
        if (perm !== "granted") {
          showToast("未取得瀏覽器通知權限，已維持靜音提醒");
          wantNotify = false;
        }
      } else if (Notification.permission === "denied") {
        showToast("瀏覽器已封鎖通知權限，請至網址列權限設定開啟");
        wantNotify = false;
      }
    }
    state.pomo.desktopNotify = wantNotify;
    saveState();
    $("pomoModal").close();
    switchPomoMode(pomoMode);
    showToast("已更新番茄鐘設定");
  });

  // =========================================================
  // 沉浸式讀書模式
  // =========================================================
  let isImmersiveOpen = false;

  function enterImmersiveMode() {
    isImmersiveOpen = true;
    document.body.classList.add("is-immersive");
    $("immersiveOverlay").classList.remove("hidden");
    renderPomodoroUI();
  }

  function exitImmersiveMode() {
    isImmersiveOpen = false;
    document.body.classList.remove("is-immersive");
    $("immersiveOverlay").classList.add("hidden");
  }

  $("enterImmersiveBtn").addEventListener("click", enterImmersiveMode);
  $("pomoImmersiveShortcutBtn").addEventListener("click", enterImmersiveMode);
  $("exitImmersiveBtn").addEventListener("click", exitImmersiveMode);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isImmersiveOpen && !document.querySelector("dialog[open]")) {
      exitImmersiveMode();
    }
  });

  // =========================================================
  // 學習進度總覽
  // =========================================================
  function renderDashboardStats() {
    $("statPomoCount").textContent = `${state.pomo.completedToday} 顆 · ${state.pomo.totalFocusMinutes}m`;

    const todos = state.todos;
    const doneCount = todos.filter((t) => t.done).length;
    const openCount = todos.length - doneCount;
    const highOpenCount = todos.filter((t) => !t.done && t.priority === "high").length;
    const otherOpenCount = todos.filter((t) => !t.done && t.priority !== "high").length;
    const remainPomos = todos
      .filter((t) => !t.done)
      .reduce((sum, t) => sum + (Number(t.estimatedPomodoros) || 1), 0);

    const todoRate = todos.length ? Math.round((doneCount / todos.length) * 100) : 0;
    $("statTodoRate").textContent = `${todoRate}% (${doneCount}/${todos.length})`;
    $("statRemainPomos").textContent = `${remainPomos} 顆`;

    const upcomingDays = state.exams
      .map((e) => Math.ceil((new Date(e.date).getTime() - Date.now()) / 86400000))
      .filter((d) => !Number.isNaN(d) && d >= 0)
      .sort((a, b) => a - b);
    $("statNextExamDays").textContent = upcomingDays.length ? `${upcomingDays[0]} 天` : "--";

    $("statTodoBreakdownDetail").textContent = `共 ${todos.length} 項`;
    $("cntTodoDone").textContent = doneCount;
    $("cntTodoHigh").textContent = highOpenCount;
    $("cntTodoOther").textContent = otherOpenCount;

    const total = todos.length || 1;
    $("barTodoDone").style.width = `${(doneCount / total) * 100}%`;
    $("barTodoHigh").style.width = `${(highOpenCount / total) * 100}%`;
    $("barTodoOther").style.width = `${(otherOpenCount / total) * 100}%`;

    // 同步更新左側待辦欄計數
    $("topbarTodoCount").textContent = openCount;
    $("railTodoCount").textContent = openCount;
    $("sidebarTodoSummary").textContent = `${openCount} 項進行中`;
  }

  // =========================================================
  // 左側待辦清單模組
  // =========================================================
  let todoFilter = "all";

  function renderTodoList() {
    const list = $("todoList");
    list.innerHTML = "";

    const filtered = state.todos.filter((t) => {
      if (todoFilter === "active") return !t.done;
      if (todoFilter === "done") return t.done;
      return true;
    });

    if (!filtered.length) {
      list.innerHTML = `<li class="todo-item"><span class="muted-text">目前沒有符合條件的待辦任務</span></li>`;
      return;
    }

    const priorityLabel = {
      high: { text: "高優先", cls: "badge-danger" },
      medium: { text: "中優先", cls: "badge-warn" },
      low: { text: "低優先", cls: "badge-info" }
    };

    filtered.forEach((todo) => {
      const li = document.createElement("li");
      const isLinked = state.pomo.linkedTodoId === todo.id;
      li.className = `todo-item ${todo.done ? "is-done" : ""} ${isLinked ? "linked-active" : ""}`;
      const pInfo = priorityLabel[todo.priority] || priorityLabel.medium;

      li.innerHTML = `
        <div class="todo-left">
          <input type="checkbox" class="todo-checkbox" data-toggle-todo="${todo.id}" ${todo.done ? "checked" : ""} aria-label="完成任務" />
          <span class="todo-text">${escapeHtml(todo.text)}</span>
        </div>
        <div class="todo-right">
          <div class="todo-badges">
            <span class="badge ${pInfo.cls}">${pInfo.text}</span>
            <span class="badge badge-info">🍅 ×${todo.estimatedPomodoros || 1}</span>
          </div>
          <div class="todo-actions">
            <button class="btn btn-sm ${isLinked ? "btn-primary" : "btn-outline"}" data-link-todo="${todo.id}" type="button">
              ${isLinked ? "專注中" : "綁定番茄"}
            </button>
            <button class="btn-icon text-danger" data-del-todo="${todo.id}" type="button" aria-label="刪除待辦">✕</button>
          </div>
        </div>
      `;
      list.appendChild(li);
    });
  }

  document.querySelectorAll("[data-todo-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      todoFilter = btn.dataset.todoFilter;
      document.querySelectorAll("[data-todo-filter]").forEach((b) => b.classList.toggle("active", b === btn));
      renderTodoList();
    });
  });

  $("clearDoneTodosBtn").addEventListener("click", () => {
    const before = state.todos.length;
    state.todos = state.todos.filter((t) => !t.done);
    if (state.pomo.linkedTodoId && !state.todos.some((t) => t.id === state.pomo.linkedTodoId)) {
      state.pomo.linkedTodoId = null;
    }
    if (state.todos.length === before) {
      showToast("目前沒有已完成的任務可清除");
      return;
    }
    saveState();
    renderTodoList();
    renderPomodoroUI();
    renderDashboardStats();
    showToast("已清除已完成任務");
  });

  $("addTodoForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const text = $("newTodoInput").value.trim();
    if (!text) return;
    state.todos.unshift({
      id: `todo-${Date.now()}`,
      text,
      priority: $("newTodoPriority").value,
      estimatedPomodoros: Math.max(1, Number($("newTodoPomos").value) || 1),
      done: false
    });
    saveState();
    e.target.reset();
    $("newTodoPomos").value = 1;
    renderTodoList();
    renderDashboardStats();
  });

  $("todoList").addEventListener("click", (e) => {
    const toggleId = e.target.dataset.toggleTodo;
    if (toggleId) {
      const target = state.todos.find((t) => t.id === toggleId);
      if (target) {
        target.done = !target.done;
        if (target.done && !state.drinkShop.rewardedTodoIds.includes(target.id)) {
          state.drinkShop.rewardedTodoIds.push(target.id);
          state.drinkShop.tickets += 1;
          showToast("🧋 完成任務！獲得 1 張手搖飲料製作券！");
        }
      }
      saveState();
      renderTodoList();
      renderDashboardStats();
      renderDrinkShop();
      return;
    }

    const linkId = e.target.dataset.linkTodo;
    if (linkId) {
      state.pomo.linkedTodoId = state.pomo.linkedTodoId === linkId ? null : linkId;
      saveState();
      renderTodoList();
      renderPomodoroUI();
      return;
    }

    const delId = e.target.dataset.delTodo;
    if (delId) {
      state.todos = state.todos.filter((t) => t.id !== delId);
      if (state.pomo.linkedTodoId === delId) state.pomo.linkedTodoId = null;
      saveState();
      renderTodoList();
      renderPomodoroUI();
      renderDashboardStats();
    }
  });

  // =========================================================
  // 考前靈感便條模組（主畫面與沉浸模式雙向同步）
  // =========================================================
  function renderScratchpad(sourceId) {
    const val = state.scratchpad || "";
    if (sourceId !== "scratchpadInput") $("scratchpadInput").value = val;
    if (sourceId !== "immScratchInput") $("immScratchInput").value = val;
    $("scratchCharCount").textContent = `${val.length} 字`;
  }

  function handleScratchInput(e) {
    state.scratchpad = e.target.value;
    saveState();
    renderScratchpad(e.target.id);
    $("scratchSavedHint").textContent = "已自動儲存";
  }

  $("scratchpadInput").addEventListener("input", handleScratchInput);
  $("immScratchInput").addEventListener("input", handleScratchInput);

  $("clearScratchBtn").addEventListener("click", () => {
    if (!state.scratchpad.trim()) return;
    state.scratchpad = "";
    saveState();
    renderScratchpad();
    showToast("已清空靈感便條");
  });

  function convertScratchToTodo(textareaEl) {
    const start = textareaEl.selectionStart || 0;
    const end = textareaEl.selectionEnd || 0;
    const selected = start !== end ? textareaEl.value.slice(start, end).trim() : "";
    const lines = textareaEl.value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const taskText = selected || (lines.length ? lines[lines.length - 1] : "");

    if (!taskText) {
      showToast("請先在便條中輸入內容（或反白選取想轉為待辦的一行）");
      return;
    }

    state.todos.unshift({
      id: `todo-${Date.now()}`,
      text: taskText,
      priority: "medium",
      estimatedPomodoros: 1,
      done: false
    });
    saveState();
    renderTodoList();
    renderDashboardStats();
    showToast(`✅ 已將「${taskText.slice(0, 18)}${taskText.length > 18 ? "..." : ""}」加入待辦清單`);
  }

  $("scratchToTodoBtn").addEventListener("click", () => convertScratchToTodo($("scratchpadInput")));
  $("immScratchToTodoBtn").addEventListener("click", () => convertScratchToTodo($("immScratchInput")));

  $("immScratchToggleBtn").addEventListener("click", () => {
    $("immScratchDrawer").classList.toggle("hidden");
    if (!$("immScratchDrawer").classList.contains("hidden")) {
      $("immScratchInput").focus();
    }
  });
  $("immScratchCloseBtn").addEventListener("click", () => {
    $("immScratchDrawer").classList.add("hidden");
  });

  // =========================================================
  // Go Study 手搖飲料店 & 專屬冰櫃模組（純隨機抽杯＋神秘剪影）
  // =========================================================
  const CUP_SILHOUETTE_SVG = `
    <svg class="silhouette-svg" viewBox="0 0 100 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="52" y="6" width="9" height="28" rx="4" transform="rotate(10 56 20)" fill="#1c1612"/>
      <rect x="20" y="28" width="60" height="10" rx="5" fill="#1c1612"/>
      <path d="M24 38 L76 38 L68 106 C67 110 64 113 59 113 L41 113 C36 113 33 110 32 106 Z" fill="#1c1612"/>
      <text x="50" y="84" text-anchor="middle" font-size="30" font-weight="800" fill="#f9f4ed" font-family="sans-serif">?</text>
    </svg>
  `;

  function renderDrinkShop() {
    const shop = state.drinkShop;
    const card = $("drinkShopCard");
    const isExpanded = Boolean(shop.expanded);
    card.classList.toggle("is-collapsed", !isExpanded);
    $("toggleDrinkShopBtn").textContent = isExpanded ? "收合 ▲" : "展開飲料店 ▼";
    $("toggleDrinkShopBtn").setAttribute("aria-expanded", String(isExpanded));

    const unlockedCount = DRINK_MENU.filter((d) => (shop.counts[d.id] || 0) > 0).length;
    const totalCups = DRINK_MENU.reduce((sum, d) => sum + (shop.counts[d.id] || 0), 0);
    $("drinkShopSummary").textContent = `完成 1 個待辦任務隨機抽 1 杯 · 冰櫃已收藏 ${unlockedCount} / ${DRINK_MENU.length} 款`;
    $("drinkTicketBadge").textContent = `🥤 製作券 ${shop.tickets} 張`;
    $("fridgeInventoryText").textContent = `冰櫃庫存：${totalCups} 杯 · 已解鎖 ${unlockedCount} / ${DRINK_MENU.length} 款`;

    // 若選中或剛抽中的飲品已解鎖，展示真實插畫；否則維持黑色神秘輪廓
    const selected = DRINK_MENU.find((d) => d.id === shop.selectedId) || DRINK_MENU[0];
    shop.selectedId = selected.id;
    const selectedCount = shop.counts[selected.id] || 0;

    if (selectedCount > 0) {
      $("featuredDrinkImg").src = selected.img;
      $("featuredDrinkImg").alt = selected.name;
      $("featuredDrinkImg").classList.remove("hidden");
      $("featuredMysteryCup").classList.add("hidden");
      $("featuredDrinkName").textContent = selected.name;
      $("featuredDrinkTag").textContent = selected.tag;
      $("featuredDrinkDesc").textContent = selected.desc;
      $("featuredDrinkCountBadge").textContent = `冰櫃庫存 ${selectedCount} 杯`;
      $("featuredDrinkCountBadge").className = "badge badge-success";
    } else {
      $("featuredDrinkImg").classList.add("hidden");
      $("featuredMysteryCup").innerHTML = CUP_SILHOUETTE_SVG;
      $("featuredMysteryCup").classList.remove("hidden");
      $("featuredDrinkName").textContent = "??? 神秘手搖飲";
      $("featuredDrinkTag").textContent = "尚未解鎖";
      $("featuredDrinkDesc").textContent = "每次點擊下方隨機搖杯，將從 10 款手搖中隨機抽出一杯放進冰櫃！";
      $("featuredDrinkCountBadge").textContent = "神秘剪影";
      $("featuredDrinkCountBadge").className = "badge badge-info";
    }

    // 渲染雙層冷藏玻璃展示冰櫃（上層 5 格、下層 5 格）
    const fridge = $("drinkFridgeGrid");
    fridge.innerHTML = "";
    const shelves = [DRINK_MENU.slice(0, 5), DRINK_MENU.slice(5, 10)];

    shelves.forEach((shelfDrinks, shelfIdx) => {
      const shelfRow = document.createElement("div");
      shelfRow.className = "fridge-shelf-row";

      shelfDrinks.forEach((drink, slotIdx) => {
        const globalNum = shelfIdx * 5 + slotIdx + 1;
        const cnt = shop.counts[drink.id] || 0;
        const isUnlocked = cnt > 0;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.dataset.drinkId = drink.id;
        btn.className = `fridge-slot ${isUnlocked ? "is-unlocked" : "is-locked"} ${drink.id === selected.id ? "is-selected" : ""}`;

        btn.innerHTML = `
          ${isUnlocked ? `<span class="fridge-slot-count">×${cnt}</span>` : ""}
          <div class="drink-thumb-wrap">
            ${isUnlocked
              ? `<img src="${drink.img}" alt="${escapeHtml(drink.name)}" loading="lazy" />`
              : CUP_SILHOUETTE_SVG}
          </div>
          <div class="drink-item-name">${isUnlocked ? escapeHtml(drink.name) : `??? (#${String(globalNum).padStart(2, "0")})`}</div>
        `;
        shelfRow.appendChild(btn);
      });

      fridge.appendChild(shelfRow);
    });
  }

  function randomBrewDrink() {
    if (state.drinkShop.tickets <= 0) {
      showToast("製作券不足！先去左側完成 1 個待辦任務吧 🧋");
      return;
    }
    const picked = DRINK_MENU[Math.floor(Math.random() * DRINK_MENU.length)];
    const wasNew = !(state.drinkShop.counts[picked.id] > 0);
    state.drinkShop.tickets -= 1;
    state.drinkShop.selectedId = picked.id;
    state.drinkShop.counts[picked.id] = (state.drinkShop.counts[picked.id] || 0) + 1;
    saveState();
    renderDrinkShop();
    playChime();

    const visual = $("drinkStageVisual");
    visual.classList.remove("is-shaking");
    void visual.offsetWidth;
    visual.classList.add("is-shaking");

    showToast(wasNew
      ? `🎉 驚喜解鎖新品項「${picked.name}」！已冰入冰櫃！`
      : `🧋 搖出「${picked.name}」1 杯，已放入冰櫃（共 ${state.drinkShop.counts[picked.id]} 杯）！`);
  }

  $("toggleDrinkShopBtn").addEventListener("click", () => {
    state.drinkShop.expanded = !state.drinkShop.expanded;
    saveState();
    renderDrinkShop();
  });

  $("drinkFridgeGrid").addEventListener("click", (e) => {
    const cardBtn = e.target.closest("[data-drink-id]");
    if (!cardBtn) return;
    state.drinkShop.selectedId = cardBtn.dataset.drinkId;
    saveState();
    renderDrinkShop();
  });

  $("randomShakeBtn").addEventListener("click", randomBrewDrink);

  // =========================================================
  // 共用 Modal 關閉
  // =========================================================
  document.querySelectorAll(".close-modal").forEach((btn) => {
    btn.addEventListener("click", () => {
      const modal = $(btn.dataset.close);
      if (modal) modal.close();
    });
  });

  document.querySelectorAll("dialog.modal").forEach((dlg) => {
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) dlg.close();
    });
  });

  // =========================================================
  // 初始化渲染
  // =========================================================
  applyTheme();
  applySidebarState();
  renderExamSelector();
  renderTodoList();
  renderPomodoroUI();
  renderDashboardStats();
  renderScratchpad();
  renderDrinkShop();

  if (countdownInterval) clearInterval(countdownInterval);
  countdownInterval = setInterval(updateCountdownDigits, 1000);
})();
