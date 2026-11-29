/* =========================================================
   FinPulse — State Store, Charts & Interactive Views
   ========================================================= */

(() => {
  "use strict";

  const STORAGE_KEY = "finpulse_budget_tracker_v1";

  const CURRENCIES = {
    INR: { symbol: "₹", locale: "en-IN", code: "INR", label: "Indian Rupee (₹)" },
    USD: { symbol: "$", locale: "en-US", code: "USD", label: "US Dollar ($)" },
    EUR: { symbol: "€", locale: "de-DE", code: "EUR", label: "Euro (€)" },
    GBP: { symbol: "£", locale: "en-GB", code: "GBP", label: "British Pound (£)" }
  };

  const THEMES = [
    {
      id: "neolime",
      name: "Neo-Bank Lime",
      desc: "Dribbble obsidian, neon lime & lavender",
      bg: "#070a12",
      dots: ["#a5e830", "#d4d1fa", "#30e8bd"]
    },
    {
      id: "bentocream",
      name: "Bento Pastel",
      desc: "Dribbble cream light, mint & iris",
      bg: "#f6f5f0",
      dots: ["#6366f1", "#10b981", "#fb7185"]
    },
    {
      id: "cobalt",
      name: "Cobalt Cyber",
      desc: "Dribbble sapphire glass & electric cyan",
      bg: "#060b19",
      dots: ["#3b82f6", "#22d3ee", "#f43f5e"]
    },
    {
      id: "aurora",
      name: "Aurora Midnight",
      desc: "Deep teal & luminous violet",
      bg: "#0b0e14",
      dots: ["#0ea5e9", "#7c5cff", "#22d3ee"]
    },
    {
      id: "velvet",
      name: "Velvet Rose",
      desc: "Plum dusk & soft magenta",
      bg: "#100b16",
      dots: ["#ec4899", "#a855f7", "#fb7185"]
    },
    {
      id: "sunset",
      name: "Sunset Obsidian",
      desc: "Warm amber & crimson glow",
      bg: "#120d10",
      dots: ["#f97316", "#f43f5e", "#fbbf24"]
    }
  ];

  const EXPENSE_CATEGORIES = [
    { id: "housing", name: "Housing", icon: "🏠", color: "#6C5CE7" },
    { id: "cash", name: "Cash", icon: "💵", color: "#F43F5E" },
    { id: "subscription", name: "Subscription", icon: "📅", color: "#FB7185" },
    { id: "loan", name: "Loan", icon: "🎯", color: "#EC4899" },
    { id: "food", name: "Food", icon: "🍽️", color: "#22D3EE" },
    { id: "utilities", name: "Utilities", icon: "💡", color: "#A855F7" },
    { id: "transportation", name: "Transportation", icon: "🚗", color: "#FB923C" },
    { id: "shopping", name: "Shopping", icon: "🛍️", color: "#38BDF8" },
    { id: "health", name: "Health", icon: "🩺", color: "#10B981" },
    { id: "entertainment", name: "Entertainment", icon: "🎬", color: "#FACC15" }
  ];

  const INCOME_CATEGORIES = [
    { id: "salary", name: "Salary", icon: "💼", color: "#34D399" },
    { id: "freelance", name: "Freelance", icon: "💻", color: "#2DD4BF" },
    { id: "gift", name: "Gift / Refund", icon: "🎁", color: "#60A5FA" },
    { id: "investment", name: "Investment", icon: "📈", color: "#A78BFA" }
  ];

  const DEFAULT_PRESETS = [
    { id: "p1", title: "Street Food", amount: 50, categoryId: "food", type: "expense" },
    { id: "p2", title: "Coffee & Snacks", amount: 140, categoryId: "food", type: "expense" },
    { id: "p3", title: "Metro / Cab", amount: 180, categoryId: "transportation", type: "expense" },
    { id: "p4", title: "Groceries", amount: 650, categoryId: "food", type: "expense" },
    { id: "p5", title: "Mobile / WiFi", amount: 499, categoryId: "utilities", type: "expense" },
    { id: "p6", title: "Streaming Plan", amount: 299, categoryId: "subscription", type: "expense" }
  ];

  // Helper: format YYYY-MM-DD in local timezone
  function toIsoDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function createSeedState() {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const maxDay = Math.min(now.getDate(), 28);

    const d = (dayOffset) => {
      const targetDay = Math.max(1, Math.min(maxDay, dayOffset));
      return toIsoDate(new Date(y, m, targetDay));
    };

    const prevMonthDate = (monthsAgo, day) => {
      return toIsoDate(new Date(y, m - monthsAgo, day));
    };

    const transactions = [
      // Current month inspired by user's interface screenshots
      { id: "t1", type: "expense", title: "Puchka", amount: 20, categoryId: "food", accountId: "acc_main", date: d(maxDay), note: "Evening snack" },
      { id: "t2", type: "expense", title: "Sweets", amount: 60, categoryId: "food", accountId: "acc_main", date: d(maxDay), note: "Dessert" },
      { id: "t3", type: "expense", title: "Admit Card", amount: 1710, categoryId: "cash", accountId: "acc_main", date: d(maxDay), note: "Exam registration" },
      { id: "t4", type: "expense", title: "Food", amount: 184, categoryId: "food", accountId: "acc_main", date: d(maxDay), note: "Dinner" },
      { id: "t5", type: "expense", title: "Monthly Rent", amount: 17082, categoryId: "housing", accountId: "acc_main", date: d(Math.min(3, maxDay)), note: "Apartment rent" },
      { id: "t6", type: "expense", title: "Cash Withdrawal", amount: 2500, categoryId: "cash", accountId: "acc_main", date: d(Math.min(2, maxDay)), note: "ATM cash" },
      { id: "t7", type: "expense", title: "Cloud & Streaming", amount: 2379, categoryId: "subscription", accountId: "acc_main", date: d(Math.min(4, maxDay)), note: "Monthly apps" },
      { id: "t8", type: "expense", title: "EMI Payment", amount: 1964, categoryId: "loan", accountId: "acc_main", date: d(Math.min(5, maxDay)), note: "Installment" },
      { id: "t9", type: "expense", title: "Lunch Bowl", amount: 310, categoryId: "food", accountId: "acc_cash", date: d(Math.min(6, maxDay)), note: "Office lunch" },
      { id: "t10", type: "expense", title: "Metro Pass", amount: 520, categoryId: "transportation", accountId: "acc_main", date: d(Math.min(7, maxDay)), note: "Commute" },
      { id: "t11", type: "expense", title: "Cafe Coffee", amount: 240, categoryId: "food", accountId: "acc_cash", date: d(Math.max(1, maxDay - 1)), note: "Iced latte" },
      { id: "t12", type: "expense", title: "Groceries", amount: 798, categoryId: "food", accountId: "acc_main", date: d(1), note: "Weekly essentials" },
      { id: "t13", type: "income", title: "Monthly Salary", amount: 38500, categoryId: "salary", accountId: "acc_main", date: d(1), note: "Direct deposit" },

      // Previous months for Analytics 6-month trend
      { id: "h1", type: "income", title: "Salary", amount: 38000, categoryId: "salary", accountId: "acc_main", date: prevMonthDate(1, 2), note: "" },
      { id: "h2", type: "expense", title: "Rent & Bills", amount: 18500, categoryId: "housing", accountId: "acc_main", date: prevMonthDate(1, 4), note: "" },
      { id: "h3", type: "expense", title: "Food & Travel", amount: 6400, categoryId: "food", accountId: "acc_main", date: prevMonthDate(1, 14), note: "" },

      { id: "h4", type: "income", title: "Salary", amount: 37500, categoryId: "salary", accountId: "acc_main", date: prevMonthDate(2, 2), note: "" },
      { id: "h5", type: "expense", title: "Rent & Bills", amount: 18200, categoryId: "housing", accountId: "acc_main", date: prevMonthDate(2, 5), note: "" },
      { id: "h6", type: "expense", title: "Shopping & Food", amount: 7900, categoryId: "shopping", accountId: "acc_main", date: prevMonthDate(2, 18), note: "" },

      { id: "h7", type: "income", title: "Salary + Bonus", amount: 42000, categoryId: "salary", accountId: "acc_main", date: prevMonthDate(3, 2), note: "" },
      { id: "h8", type: "expense", title: "Rent & Bills", amount: 17900, categoryId: "housing", accountId: "acc_main", date: prevMonthDate(3, 4), note: "" },
      { id: "h9", type: "expense", title: "Travel & Dining", amount: 8600, categoryId: "transportation", accountId: "acc_main", date: prevMonthDate(3, 20), note: "" },

      { id: "h10", type: "income", title: "Salary", amount: 36000, categoryId: "salary", accountId: "acc_main", date: prevMonthDate(4, 2), note: "" },
      { id: "h11", type: "expense", title: "Rent & Living", amount: 22400, categoryId: "housing", accountId: "acc_main", date: prevMonthDate(4, 6), note: "" },

      { id: "h12", type: "income", title: "Salary", amount: 36000, categoryId: "salary", accountId: "acc_main", date: prevMonthDate(5, 2), note: "" },
      { id: "h13", type: "expense", title: "Rent & Living", amount: 24100, categoryId: "housing", accountId: "acc_main", date: prevMonthDate(5, 7), note: "" }
    ];

    return {
      theme: "neolime",
      currency: "INR",
      budgetProfile: "Personal",
      totalBudgetCap: 30000,
      categoryBudgets: {
        housing: 14500,
        food: 4000,
        utilities: 1895,
        transportation: 2000,
        subscription: 2000,
        cash: 3500,
        loan: 2000,
        shopping: 2500,
        health: 1500,
        entertainment: 1500
      },
      accounts: [
        { id: "acc_main", name: "Main account", icon: "🏦", balance: 12450, type: "Bank" },
        { id: "acc_cash", name: "Cash wallet", icon: "👛", balance: 1850, type: "Cash" },
        { id: "acc_savings", name: "Savings vault", icon: "💎", balance: 25000, type: "Savings" }
      ],
      transactions,
      presets: DEFAULT_PRESETS
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.transactions) && Array.isArray(parsed.accounts)) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn("Could not load saved state, using defaults.", e);
    }
    const seed = createSeedState();
    saveState(seed);
    return seed;
  }

  function saveState(nextState) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch (e) {
      console.warn("Could not persist state.", e);
    }
  }

  let state = loadState();

  // Ephemeral UI State
  const ui = {
    activeTab: "activity",
    monthOffset: 0, // 0 = current month, -1 = last month, etc.
    activityType: "expense", // "expense" | "income" | "all"
    activityPeriod: "monthly", // "monthly" | "weekly" | "yearly"
    activityAccount: "all",
    selectedDayFilter: null,
    searchOpen: false,
    searchQuery: "",

    summaryType: "expense",
    summaryPeriod: "monthly",
    summaryAccount: "all",
    summarySort: "amount", // "amount" | "name"
    highlightedCategory: null,

    fabOpen: false
  };

  // Lookups
  function getAllCategories() {
    return [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];
  }

  function getCategory(id) {
    return (
      getAllCategories().find((c) => c.id === id) || {
        id: "other",
        name: "Other",
        icon: "🧾",
        color: "#94A3B8"
      }
    );
  }

  function getAccount(id) {
    return state.accounts.find((a) => a.id === id) || { id: "unknown", name: "Account", icon: "💳", balance: 0 };
  }

  function getCurrencyMeta() {
    return CURRENCIES[state.currency] || CURRENCIES.INR;
  }

  function formatMoney(amount, opts = {}) {
    const meta = getCurrencyMeta();
    const absVal = Math.abs(Math.round(amount));
    const formatted = absVal.toLocaleString(meta.locale);
    const sign = amount < 0 && !opts.unsigned ? "-" : opts.showPlus && amount > 0 ? "+" : "";
    return `${sign}${meta.symbol}${formatted}`;
  }

  function formatCompact(amount) {
    const abs = Math.abs(amount);
    if (abs >= 100000) return `${(abs / 1000).toFixed(0)}k`;
    if (abs >= 1000) return `${(abs / 1000).toFixed(abs >= 10000 ? 1 : 2).replace(/\.0+$/, "")}k`;
    return `${Math.round(abs)}`;
  }

  function getTargetMonthDate(offset = ui.monthOffset) {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() + offset, 1);
  }

  function getPeriodLabel(offset = ui.monthOffset, period = "monthly") {
    if (period === "weekly") return "Last 7 days";
    if (period === "yearly") return `${getTargetMonthDate(offset).getFullYear()}`;
    if (offset === 0) return "This month";
    if (offset === -1) return "Last month";
    return getTargetMonthDate(offset).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  }

  function filterTransactions({ type, period, accountId, monthOffset = ui.monthOffset, search = "" }) {
    const now = new Date();
    const target = getTargetMonthDate(monthOffset);
    const targetYear = target.getFullYear();
    const targetMonth = target.getMonth();

    const weekAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
    const weekAgoStr = toIsoDate(weekAgo);
    const todayStr = toIsoDate(now);

    return state.transactions
      .filter((tx) => {
        if (type !== "all" && tx.type !== type) return false;
        if (accountId !== "all" && tx.accountId !== accountId) return false;

        if (period === "monthly") {
          const [y, m] = tx.date.split("-").map(Number);
          if (y !== targetYear || m - 1 !== targetMonth) return false;
        } else if (period === "weekly") {
          if (tx.date < weekAgoStr || tx.date > todayStr) return false;
        } else if (period === "yearly") {
          const y = Number(tx.date.slice(0, 4));
          if (y !== targetYear) return false;
        }

        if (search.trim()) {
          const q = search.trim().toLowerCase();
          const cat = getCategory(tx.categoryId);
          const acc = getAccount(tx.accountId);
          const hay = `${tx.title} ${tx.note || ""} ${cat.name} ${acc.name}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }

        return true;
      })
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id.localeCompare(a.id)));
  }

  // Apply Theme
  function applyTheme(themeId) {
    const exists = THEMES.some((t) => t.id === themeId);
    state.theme = exists ? themeId : "neolime";
    document.documentElement.setAttribute("data-theme", state.theme);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const themeInfo = THEMES.find((t) => t.id === state.theme);
    if (themeMeta && themeInfo) themeMeta.setAttribute("content", themeInfo.bg);
    saveState(state);
    renderTopBar();
  }

  // Toast
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2400);
  }

  // Top Bar contextual controls
  function renderTopBar() {
    const center = document.getElementById("topBarCenter");
    const right = document.getElementById("topBarRight");
    center.innerHTML = "";
    right.innerHTML = "";

    if (ui.activeTab === "budget") {
      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = "profile-pill";
      pill.textContent = state.budgetProfile || "Personal";
      pill.onclick = openBudgetProfileModal;
      center.appendChild(pill);

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "icon-circle-btn";
      editBtn.title = "Edit Budgets";
      editBtn.setAttribute("aria-label", "Edit Budgets");
      editBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>`;
      editBtn.onclick = openEditBudgetsModal;
      right.appendChild(editBtn);
    } else if (ui.activeTab === "accounts") {
      const addAccBtn = document.createElement("button");
      addAccBtn.type = "button";
      addAccBtn.className = "icon-circle-btn";
      addAccBtn.title = "Add Account";
      addAccBtn.setAttribute("aria-label", "Add Account");
      addAccBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`;
      addAccBtn.onclick = () => openAccountModal();
      right.appendChild(addAccBtn);
    } else {
      const activeTheme = THEMES.find((t) => t.id === state.theme) || THEMES[0];
      const themePill = document.createElement("button");
      themePill.type = "button";
      themePill.className = "theme-quick-pill";
      themePill.title = "Switch Dribbble UI Theme";
      themePill.innerHTML = `
        <span class="theme-dot-trio">${activeTheme.dots.map((d) => `<span style="background:${d}"></span>`).join("")}</span>
        <span>${activeTheme.name.split(" ")[0]}</span>
      `;
      themePill.onclick = openSettingsModal;
      right.appendChild(themePill);
    }
  }

  // =========================================================
  // TAB 1: ACTIVITY
  // =========================================================
  function renderActivity() {
    const txs = filterTransactions({
      type: ui.activityType,
      period: ui.activityPeriod,
      accountId: ui.activityAccount,
      monthOffset: ui.monthOffset,
      search: ui.searchQuery
    });

    const total = txs.reduce((sum, t) => sum + (t.type === "income" && ui.activityType === "all" ? t.amount : t.type === "expense" && ui.activityType === "all" ? -t.amount : t.amount), 0);

    document.getElementById("activityPeriodLabel").textContent = getPeriodLabel(ui.monthOffset, ui.activityPeriod);
    document.getElementById("activityTotalAmount").textContent = formatMoney(total);

    const submetaEl = document.getElementById("activitySubmeta");
    if (ui.selectedDayFilter) {
      submetaEl.innerHTML = `Filtered to day ${ui.selectedDayFilter} · <button class="period-trigger" id="clearDayFilterLink" style="padding:2px 6px;color:var(--accent-secondary)">Reset</button>`;
      const link = document.getElementById("clearDayFilterLink");
      if (link) {
        link.onclick = () => {
          ui.selectedDayFilter = null;
          renderActivity();
        };
      }
    } else {
      submetaEl.textContent = `${txs.length} ${txs.length === 1 ? "entry" : "entries"}`;
    }

    // Update filter pills
    const typeLabels = { expense: "Expenses", income: "Income", all: "All" };
    const periodLabels = { monthly: "Monthly", weekly: "Weekly", yearly: "Yearly" };
    document.getElementById("filterTypeBtn").textContent = typeLabels[ui.activityType];
    document.getElementById("filterPeriodBtn").textContent = periodLabels[ui.activityPeriod];
    document.getElementById("filterAccountBtn").textContent =
      ui.activityAccount === "all" ? "All accounts" : getAccount(ui.activityAccount).name;
    document.getElementById("toggleSearchBtn").classList.toggle("active", ui.searchOpen);

    renderActivityChart(txs);

    // Date-filtered list if a bar was tapped
    const visibleTxs = ui.selectedDayFilter
      ? txs.filter((tx) => Number(tx.date.slice(8, 10)) === ui.selectedDayFilter)
      : txs;

    renderActivityFeed(visibleTxs);
  }

  function renderActivityChart(txs) {
    const wrap = document.getElementById("activityChartWrap");
    const tooltip = document.getElementById("chartTooltip");
    tooltip.hidden = true;

    const target = getTargetMonthDate(ui.monthOffset);
    const daysInMonth = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();

    let buckets = [];
    let xTicks = [];

    if (ui.activityPeriod === "yearly") {
      const mNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      buckets = mNames.map((label, idx) => ({ key: idx + 1, label, total: 0 }));
      txs.forEach((tx) => {
        const mIdx = Number(tx.date.slice(5, 7)) - 1;
        if (buckets[mIdx]) buckets[mIdx].total += tx.amount;
      });
      xTicks = ["Jan", "Apr", "Jul", "Oct", "Dec"];
    } else if (ui.activityPeriod === "weekly") {
      const now = new Date();
      for (let i = 6; i >= 0; i--) {
        const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const iso = toIsoDate(dt);
        buckets.push({
          key: dt.getDate(),
          iso,
          label: dt.toLocaleDateString("en-US", { weekday: "short" }),
          total: 0
        });
      }
      txs.forEach((tx) => {
        const b = buckets.find((x) => x.iso === tx.date);
        if (b) b.total += tx.amount;
      });
      xTicks = buckets.map((b) => b.label);
    } else {
      for (let d = 1; d <= daysInMonth; d++) {
        buckets.push({ key: d, label: `${d}`, total: 0 });
      }
      txs.forEach((tx) => {
        const dayNum = Number(tx.date.slice(8, 10));
        if (buckets[dayNum - 1]) buckets[dayNum - 1].total += tx.amount;
      });
      xTicks = ["1", "8", "16", "23", String(daysInMonth)];
    }

    const maxVal = Math.max(...buckets.map((b) => b.total), 100);
    const activeDays = buckets.filter((b) => b.total > 0);
    const avgVal = activeDays.length ? activeDays.reduce((s, b) => s + b.total, 0) / buckets.length : 0;
    const avgPct = Math.min(96, Math.max(4, (avgVal / maxVal) * 100));

    const isIncomeView = ui.activityType === "income";

    const colsHtml = buckets
      .map((b) => {
        const heightPct = b.total > 0 ? Math.max(8, (b.total / maxVal) * 100) : 0;
        const selectedClass = ui.selectedDayFilter === b.key ? "selected" : "";
        const incClass = isIncomeView ? "income-day" : "";
        return `
          <div class="day-col ${selectedClass} ${incClass}" data-key="${b.key}" data-label="${b.label}" data-total="${b.total}">
            <div class="day-track"></div>
            ${b.total > 0 ? `<div class="day-fill" style="height:${heightPct.toFixed(1)}%"></div>` : ""}
          </div>
        `;
      })
      .join("");

    wrap.innerHTML = `
      <div class="pill-chart-grid">
        <div class="pill-bars-area">
          ${avgVal > 0 ? `<div class="avg-dashed-line" style="bottom:${avgPct.toFixed(1)}%"></div>` : ""}
          ${colsHtml}
        </div>
        <div class="y-axis-labels">
          <span class="y-label-max">${formatCompact(maxVal)}</span>
          ${avgVal > 0 ? `<span class="y-label-avg" style="bottom:${avgPct.toFixed(1)}%">${formatCompact(avgVal)}</span>` : ""}
          <span class="y-label-zero">0</span>
        </div>
      </div>
      <div class="x-axis-labels">
        ${xTicks.map((t) => `<span>${t}</span>`).join("")}
      </div>
    `;

    // Interactive hover + tap filter
    wrap.querySelectorAll(".day-col").forEach((col) => {
      const showTip = () => {
        const total = Number(col.dataset.total);
        const label = col.dataset.label;
        const prefix = ui.activityPeriod === "monthly" ? `Day ${label}` : label;
        tooltip.textContent = `${prefix} · ${formatMoney(total)}`;
        tooltip.hidden = false;
      };
      col.addEventListener("mouseenter", showTip);
      col.addEventListener("mouseleave", () => {
        tooltip.hidden = true;
      });
      col.addEventListener("click", () => {
        if (ui.activityPeriod !== "monthly") {
          showTip();
          return;
        }
        const key = Number(col.dataset.key);
        ui.selectedDayFilter = ui.selectedDayFilter === key ? null : key;
        renderActivity();
      });
    });
  }

  function renderActivityFeed(txs) {
    const feed = document.getElementById("activityFeed");
    if (!txs.length) {
      feed.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">✨</div>
          <div>No transactions match this filter yet.</div>
          <div style="font-size:0.8rem;margin-top:6px;color:var(--text-muted)">Tap the + button below to add an expense or income.</div>
        </div>
      `;
      return;
    }

    const groups = new Map();
    txs.forEach((tx) => {
      if (!groups.has(tx.date)) groups.set(tx.date, []);
      groups.get(tx.date).push(tx);
    });

    feed.innerHTML = Array.from(groups.entries())
      .map(([dateStr, items]) => {
        const [y, m, d] = dateStr.split("-").map(Number);
        const dateObj = new Date(y, m - 1, d);
        const prettyDate = dateObj.toLocaleDateString("en-US", {
          weekday: "long",
          day: "numeric",
          month: "short"
        });
        const dayTotalDisplay =
          ui.activityType === "income"
            ? formatMoney(items.reduce((s, i) => s + i.amount, 0), { showPlus: true })
            : ui.activityType === "all"
            ? formatMoney(items.reduce((s, i) => s + (i.type === "income" ? i.amount : -i.amount), 0), { showPlus: true })
            : formatMoney(items.reduce((s, i) => s + i.amount, 0));

        const rowsHtml = items
          .map((tx) => {
            const cat = getCategory(tx.categoryId);
            const acc = getAccount(tx.accountId);
            const isInc = tx.type === "income";
            return `
              <div class="tx-row" data-tx-id="${tx.id}">
                <div class="cat-badge" style="border: 1px solid ${cat.color}44">${cat.icon}</div>
                <div class="tx-info">
                  <div class="tx-title">${escapeHtml(tx.title)}</div>
                  <div class="tx-meta">${cat.name} · ${escapeHtml(acc.name)}${tx.note ? ` · ${escapeHtml(tx.note)}` : ""}</div>
                </div>
                <div class="tx-amount ${isInc ? "income" : ""}">
                  ${isInc ? "+" : ""}${formatMoney(tx.amount)}
                </div>
              </div>
            `;
          })
          .join("");

        return `
          <div class="date-group">
            <div class="date-group-header">
              <span>${prettyDate}</span>
              <span class="date-group-total">${dayTotalDisplay}</span>
            </div>
            <div class="glass-list-card">${rowsHtml}</div>
          </div>
        `;
      })
      .join("");

    feed.querySelectorAll(".tx-row").forEach((row) => {
      row.addEventListener("click", () => {
        const tx = state.transactions.find((t) => t.id === row.dataset.txId);
        if (tx) openTransactionModal(tx);
      });
    });
  }

  // =========================================================
  // TAB 2: SUMMARY (Segmented Donut + Category Rings)
  // =========================================================
  function renderSummary() {
    const txs = filterTransactions({
      type: ui.summaryType,
      period: ui.summaryPeriod,
      accountId: ui.summaryAccount,
      monthOffset: ui.monthOffset
    });

    const total = txs.reduce((s, t) => s + t.amount, 0);
    document.getElementById("summaryPeriodLabel").textContent = getPeriodLabel(ui.monthOffset, ui.summaryPeriod);
    document.getElementById("summaryTotalAmount").textContent = formatMoney(total);
    document.getElementById("summaryCaption").textContent =
      txs.length ? `${txs.length} transactions` : "No activity";

    // Filter pills
    document.getElementById("summaryTypeBtn").textContent = ui.summaryType === "expense" ? "Expenses" : "Income";
    document.getElementById("summaryPeriodBtn").textContent =
      ui.summaryPeriod === "monthly" ? "Monthly" : ui.summaryPeriod === "weekly" ? "Weekly" : "Yearly";
    document.getElementById("summaryAccountBtn").textContent =
      ui.summaryAccount === "all" ? "All accounts" : getAccount(ui.summaryAccount).name;
    document.getElementById("summarySortBtn").textContent = ui.summarySort === "amount" ? "Amount" : "Name";

    // Group by category
    const catMap = new Map();
    txs.forEach((tx) => {
      const prev = catMap.get(tx.categoryId) || { categoryId: tx.categoryId, total: 0, count: 0 };
      prev.total += tx.amount;
      prev.count += 1;
      catMap.set(tx.categoryId, prev);
    });

    const rows = Array.from(catMap.values()).map((item) => {
      const cat = getCategory(item.categoryId);
      const pct = total > 0 ? (item.total / total) * 100 : 0;
      return { ...item, cat, pct };
    });

    if (ui.summarySort === "name") {
      rows.sort((a, b) => a.cat.name.localeCompare(b.cat.name));
    } else {
      rows.sort((a, b) => b.total - a.total);
    }

    renderSegmentedDonut(rows, total);
    renderSummaryCategoryList(rows, txs);
  }

  function renderSegmentedDonut(rows, total) {
    const svg = document.getElementById("summaryDonutSvg");
    const r = 108;
    const circ = 2 * Math.PI * r;

    if (!rows.length || total <= 0) {
      svg.innerHTML = `
        <circle cx="130" cy="130" r="${r}" fill="none" stroke="var(--ring-track)" stroke-width="14" />
      `;
      return;
    }

    const gapPx = rows.length > 1 ? 12 : 0;
    let offset = 0;

    const segments = rows
      .map((row) => {
        const rawLen = (row.total / total) * circ;
        const segLen = Math.max(4, rawLen - gapPx);
        const dashArray = `${segLen.toFixed(2)} ${(circ - segLen).toFixed(2)}`;
        const dashOffset = -offset;
        offset += rawLen;
        const activeClass = ui.highlightedCategory === row.categoryId ? "active" : "";

        return `
          <circle
            class="donut-segment ${activeClass}"
            data-cat="${row.categoryId}"
            cx="130"
            cy="130"
            r="${r}"
            fill="none"
            stroke="${row.cat.color}"
            stroke-width="14"
            stroke-linecap="round"
            stroke-dasharray="${dashArray}"
            stroke-dashoffset="${dashOffset.toFixed(2)}"
            style="color:${row.cat.color}"
          />
        `;
      })
      .join("");

    svg.innerHTML = `
      <circle cx="130" cy="130" r="${r}" fill="none" stroke="var(--ring-track)" stroke-width="14" />
      ${segments}
    `;

    svg.querySelectorAll(".donut-segment").forEach((seg) => {
      seg.addEventListener("click", () => {
        const cid = seg.dataset.cat;
        ui.highlightedCategory = ui.highlightedCategory === cid ? null : cid;
        renderSummary();
      });
    });
  }

  function renderSummaryCategoryList(rows, txs) {
    const list = document.getElementById("summaryCategoryList");
    if (!rows.length) {
      list.innerHTML = `<div class="empty-state">No category activity in this period.</div>`;
      return;
    }

    const miniR = 19;
    const miniCirc = 2 * Math.PI * miniR;

    list.innerHTML = rows
      .map((row) => {
        const fillLen = Math.max(6, (row.pct / 100) * miniCirc);
        const isHighlighted = ui.highlightedCategory === row.categoryId;
        return `
          <div class="cat-ring-row" data-cat="${row.categoryId}" style="${isHighlighted ? "background:var(--bg-card-hover);" : ""}">
            <div class="mini-ring-wrap">
              <svg class="mini-ring-svg" viewBox="0 0 44 44">
                <circle cx="22" cy="22" r="${miniR}" fill="none" stroke="var(--ring-track)" stroke-width="3" />
                <circle cx="22" cy="22" r="${miniR}" fill="none" stroke="${row.cat.color}" stroke-width="3" stroke-linecap="round"
                  stroke-dasharray="${fillLen.toFixed(2)} ${miniCirc.toFixed(2)}" />
              </svg>
              <div class="mini-ring-icon">${row.cat.icon}</div>
            </div>
            <div class="cat-row-main">
              <span class="cat-row-name">${row.cat.name}</span>
              <span class="count-pill">${row.count}</span>
            </div>
            <div class="cat-row-right">
              <span class="tx-amount">${formatMoney(row.total)}</span>
              <span class="pct-pill">${row.pct.toFixed(2)}%</span>
            </div>
          </div>
        `;
      })
      .join("");

    list.querySelectorAll(".cat-ring-row").forEach((el) => {
      el.addEventListener("click", () => {
        const cid = el.dataset.cat;
        const catTxs = txs.filter((t) => t.categoryId === cid);
        openCategoryDetailModal(getCategory(cid), catTxs);
      });
    });
  }

  // =========================================================
  // TAB 3: BUDGET
  // =========================================================
  function renderBudget() {
    const monthExpenses = filterTransactions({
      type: "expense",
      period: "monthly",
      accountId: "all",
      monthOffset: ui.monthOffset
    });

    const totalSpent = monthExpenses.reduce((s, t) => s + t.amount, 0);
    const totalCap = Math.max(1, Number(state.totalBudgetCap) || 30000);
    const remaining = totalCap - totalSpent;
    const isOver = remaining < 0;

    document.getElementById("budgetLeftLabel").textContent = isOver ? "Over this month" : "Left this month";
    const amountEl = document.getElementById("budgetLeftAmount");
    amountEl.textContent = formatMoney(Math.abs(remaining));
    amountEl.style.color = isOver ? "var(--danger)" : "var(--text-primary)";
    document.getElementById("budgetTotalCapLabel").textContent = `of ${formatMoney(totalCap)}`;

    // Progress Ring SVG
    const svg = document.getElementById("budgetDonutSvg");
    const r = 108;
    const circ = 2 * Math.PI * r;
    const ratio = isOver ? 1 : Math.max(0, Math.min(1, remaining / totalCap));
    const arcLen = ratio * circ;
    const strokeColor = isOver ? "url(#budgetOverGrad)" : "url(#budgetSafeGrad)";

    svg.innerHTML = `
      <defs>
        <linearGradient id="budgetSafeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="var(--accent-primary)" />
          <stop offset="100%" stop-color="var(--accent-secondary)" />
        </linearGradient>
        <linearGradient id="budgetOverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fb7185" />
          <stop offset="100%" stop-color="#f43f5e" />
        </linearGradient>
      </defs>
      <circle cx="130" cy="130" r="${r}" fill="none" stroke="var(--ring-track)" stroke-width="15" />
      <circle cx="130" cy="130" r="${r}" fill="none" stroke="${strokeColor}" stroke-width="15" stroke-linecap="round"
        stroke-dasharray="${arcLen.toFixed(2)} ${circ.toFixed(2)}" />
    `;

    // Health strip
    const now = new Date();
    const target = getTargetMonthDate(ui.monthOffset);
    const daysInMonth = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    const daysLeft = ui.monthOffset === 0 ? Math.max(1, daysInMonth - now.getDate() + 1) : daysInMonth;
    const dailySafe = Math.max(0, remaining / daysLeft);

    document.getElementById("budgetHealthStrip").innerHTML = `
      <div class="health-chip">
        <div class="health-chip-label">Spent</div>
        <div class="health-chip-val">${formatMoney(totalSpent)}</div>
      </div>
      <div class="health-chip">
        <div class="health-chip-label">Safe / Day</div>
        <div class="health-chip-val" style="color:${isOver ? "var(--danger)" : "var(--positive)"}">${formatMoney(dailySafe)}</div>
      </div>
      <div class="health-chip">
        <div class="health-chip-label">Days Left</div>
        <div class="health-chip-val">${daysLeft}d</div>
      </div>
    `;

    // Category budget rows
    const spentByCat = {};
    monthExpenses.forEach((tx) => {
      spentByCat[tx.categoryId] = (spentByCat[tx.categoryId] || 0) + tx.amount;
    });

    const miniR = 19;
    const miniCirc = 2 * Math.PI * miniR;

    const listEl = document.getElementById("budgetCategoryList");
    const catsToShow = EXPENSE_CATEGORIES.filter(
      (c) => (state.categoryBudgets[c.id] || 0) > 0 || (spentByCat[c.id] || 0) > 0
    );

    listEl.innerHTML = catsToShow
      .map((cat) => {
        const cap = Number(state.categoryBudgets[cat.id] || 0);
        const spent = spentByCat[cat.id] || 0;
        const diff = cap - spent;
        const catOver = diff < 0;
        const pctUsed = cap > 0 ? Math.min(1, spent / cap) : spent > 0 ? 1 : 0;
        const dashLen = pctUsed * miniCirc;
        const ringColor = catOver ? "#fb7185" : cat.color;

        return `
          <div class="cat-ring-row" data-budget-cat="${cat.id}">
            <div class="mini-ring-wrap">
              <svg class="mini-ring-svg" viewBox="0 0 44 44">
                <circle cx="22" cy="22" r="${miniR}" fill="none" stroke="var(--ring-track)" stroke-width="3" />
                <circle cx="22" cy="22" r="${miniR}" fill="none" stroke="${ringColor}" stroke-width="3" stroke-linecap="round"
                  stroke-dasharray="${dashLen.toFixed(2)} ${miniCirc.toFixed(2)}" />
              </svg>
              <div class="mini-ring-icon">${cat.icon}</div>
            </div>
            <div class="cat-row-main">
              <span class="cat-row-name">${cat.name}</span>
            </div>
            <div class="budget-right-col">
              <div class="budget-status-primary ${catOver ? "over" : "safe"}">
                ${formatMoney(Math.abs(diff))} ${catOver ? "over" : "left"}
              </div>
              <div class="budget-status-sub">of ${formatMoney(cap)}</div>
            </div>
          </div>
        `;
      })
      .join("");

    listEl.querySelectorAll(".cat-ring-row").forEach((row) => {
      row.addEventListener("click", () => {
        openSingleCategoryBudgetModal(row.dataset.budgetCat);
      });
    });
  }

  // =========================================================
  // TAB 4: ANALYTICS
  // =========================================================
  function renderAnalytics() {
    const monthExp = filterTransactions({ type: "expense", period: "monthly", accountId: "all", monthOffset: ui.monthOffset });
    const monthInc = filterTransactions({ type: "income", period: "monthly", accountId: "all", monthOffset: ui.monthOffset });

    const expTotal = monthExp.reduce((s, t) => s + t.amount, 0);
    const incTotal = monthInc.reduce((s, t) => s + t.amount, 0);
    const net = incTotal - expTotal;
    const savingsRate = incTotal > 0 ? ((net / incTotal) * 100).toFixed(1) : "0.0";

    const now = new Date();
    const daysElapsed = ui.monthOffset === 0 ? Math.max(1, now.getDate()) : 30;
    const avgDaily = expTotal / daysElapsed;

    const netEl = document.getElementById("analyticsNetFlow");
    netEl.textContent = `${net >= 0 ? "+" : "-"}${formatMoney(Math.abs(net))}`;
    netEl.style.color = net >= 0 ? "var(--positive)" : "var(--danger)";
    document.getElementById("analyticsPeriodCaption").textContent = `Net cash flow · ${getPeriodLabel(ui.monthOffset, "monthly")}`;

    document.getElementById("analyticsKpiGrid").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Total Income</div>
        <div class="kpi-value" style="color:var(--positive)">${formatMoney(incTotal)}</div>
        <div class="kpi-sub">${monthInc.length} deposits</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Total Expenses</div>
        <div class="kpi-value" style="color:var(--danger)">${formatMoney(expTotal)}</div>
        <div class="kpi-sub">${monthExp.length} outflows</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Savings Rate</div>
        <div class="kpi-value">${savingsRate}%</div>
        <div class="kpi-sub">${Number(savingsRate) >= 20 ? "Healthy buffer" : "Watch spending"}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Avg Daily Spend</div>
        <div class="kpi-value">${formatMoney(avgDaily)}</div>
        <div class="kpi-sub">Over ${daysElapsed} days</div>
      </div>
    `;

    // 6-Month Cashflow Chart
    const months = [];
    for (let offset = -5; offset <= 0; offset++) {
      const mDate = getTargetMonthDate(ui.monthOffset + offset);
      const exp = filterTransactions({ type: "expense", period: "monthly", accountId: "all", monthOffset: ui.monthOffset + offset })
        .reduce((s, t) => s + t.amount, 0);
      const inc = filterTransactions({ type: "income", period: "monthly", accountId: "all", monthOffset: ui.monthOffset + offset })
        .reduce((s, t) => s + t.amount, 0);
      months.push({
        label: mDate.toLocaleDateString("en-US", { month: "short" }),
        exp,
        inc
      });
    }
    const maxCash = Math.max(...months.flatMap((m) => [m.exp, m.inc]), 1000);

    document.getElementById("analyticsCashflowChart").innerHTML = months
      .map((m) => {
        const incH = Math.max(4, (m.inc / maxCash) * 100);
        const expH = Math.max(4, (m.exp / maxCash) * 100);
        return `
          <div class="month-pair-col" title="${m.label}: In ${formatMoney(m.inc)} / Out ${formatMoney(m.exp)}">
            <div class="pair-bars">
              <div class="pair-bar inc" style="height:${incH.toFixed(1)}%"></div>
              <div class="pair-bar exp" style="height:${expH.toFixed(1)}%"></div>
            </div>
            <span class="pair-label">${m.label}</span>
          </div>
        `;
      })
      .join("");

    // Top Spending Drivers
    const byCat = new Map();
    monthExp.forEach((tx) => {
      byCat.set(tx.categoryId, (byCat.get(tx.categoryId) || 0) + tx.amount);
    });
    const topDrivers = Array.from(byCat.entries())
      .map(([categoryId, total]) => ({ cat: getCategory(categoryId), total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    const driversEl = document.getElementById("analyticsTopDrivers");
    if (!topDrivers.length) {
      driversEl.innerHTML = `<div style="color:var(--text-secondary);font-size:0.86rem;">No expenses logged this month yet.</div>`;
    } else {
      driversEl.innerHTML = topDrivers
        .map((d) => {
          const pct = expTotal > 0 ? (d.total / expTotal) * 100 : 0;
          return `
            <div class="driver-row">
              <div class="driver-top">
                <span>${d.cat.icon} ${d.cat.name}</span>
                <span><strong>${formatMoney(d.total)}</strong> <span style="color:var(--text-secondary)">(${pct.toFixed(0)}%)</span></span>
              </div>
              <div class="driver-track">
                <div class="driver-fill" style="width:${pct.toFixed(1)}%;background:${d.cat.color}"></div>
              </div>
            </div>
          `;
        })
        .join("");
    }
  }

  // =========================================================
  // TAB 5: ACCOUNTS
  // =========================================================
  function renderAccounts() {
    const totalBalance = state.accounts.reduce((s, a) => s + Number(a.balance || 0), 0);
    document.getElementById("accountsTotalBalance").textContent = formatMoney(totalBalance);
    document.getElementById("accountsSummaryMeta").textContent =
      `${state.accounts.length} active ${state.accounts.length === 1 ? "account" : "accounts"}`;

    const list = document.getElementById("accountsList");
    list.innerHTML = state.accounts
      .map(
        (acc) => `
        <div class="account-card" data-acc-id="${acc.id}">
          <div class="account-icon-box">${acc.icon}</div>
          <div class="account-details">
            <div class="account-name">${escapeHtml(acc.name)} · ${escapeHtml(acc.type || "Account")}</div>
            <div class="account-balance">${formatMoney(acc.balance)}</div>
          </div>
          <div class="account-handle" aria-hidden="true">=</div>
        </div>
      `
      )
      .join("");

    list.querySelectorAll(".account-card").forEach((card) => {
      card.addEventListener("click", () => {
        const acc = state.accounts.find((a) => a.id === card.dataset.accId);
        if (acc) openAccountModal(acc);
      });
    });
  }

  // =========================================================
  // NAVIGATION & GLOBAL RENDER
  // =========================================================
  function switchTab(tabId) {
    ui.activeTab = tabId;
    document.querySelectorAll(".tab-view").forEach((v) => {
      v.classList.toggle("active", v.dataset.tab === tabId);
    });
    document.querySelectorAll(".dock-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabId);
    });
    renderAll();
  }

  function renderAll() {
    renderTopBar();
    if (ui.activeTab === "activity") renderActivity();
    if (ui.activeTab === "summary") renderSummary();
    if (ui.activeTab === "budget") renderBudget();
    if (ui.activeTab === "analytics") renderAnalytics();
    if (ui.activeTab === "accounts") renderAccounts();
  }

  // =========================================================
  // MODALS SYSTEM
  // =========================================================
  const backdrop = document.getElementById("modalBackdrop");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");

  function openModal(title, html) {
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    backdrop.hidden = false;
  }

  function closeModal() {
    backdrop.hidden = true;
    modalBody.innerHTML = "";
  }

  document.getElementById("modalCloseBtn").onclick = closeModal;
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !backdrop.hidden) closeModal();
  });

  // 1. Add / Edit Transaction Modal
  function openTransactionModal(existing = null, defaultType = "expense") {
    closeFab();
    const isEdit = Boolean(existing);
    let currentType = existing ? existing.type : defaultType;
    let selectedCategory = existing ? existing.categoryId : currentType === "income" ? "salary" : "food";
    const todayIso = toIsoDate(new Date());

    const renderForm = () => {
      const cats = currentType === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
      if (!cats.some((c) => c.id === selectedCategory)) {
        selectedCategory = cats[0].id;
      }

      openModal(
        isEdit ? "Edit Transaction" : "New Entry",
        `
          <div class="seg-control">
            <button type="button" class="seg-btn ${currentType === "expense" ? "active" : ""}" data-type="expense">Expense</button>
            <button type="button" class="seg-btn ${currentType === "income" ? "active" : ""}" data-type="income">Income</button>
            <button type="button" class="seg-btn ${currentType === "transfer" ? "active" : ""}" data-type="transfer">Transfer</button>
          </div>

          <form id="txForm">
            <div class="form-group">
              <label>Amount (${getCurrencyMeta().symbol})</label>
              <input type="number" step="0.01" min="0.01" required class="form-input amount-input-hero" id="txAmountInput"
                placeholder="0" value="${existing ? existing.amount : ""}" autofocus />
            </div>

            ${
              currentType === "transfer"
                ? state.accounts.length < 2
                  ? `<div class="smart-preview" style="color:var(--text-secondary)">Add at least two accounts in the <strong>Accounts</strong> tab to transfer funds between them.</div>`
                  : `
                  <div class="form-row-2">
                    <div class="form-group">
                      <label>From Account</label>
                      <select class="form-select" id="txFromAcc">
                        ${state.accounts.map((a) => `<option value="${a.id}">${a.icon} ${escapeHtml(a.name)}</option>`).join("")}
                      </select>
                    </div>
                    <div class="form-group">
                      <label>To Account</label>
                      <select class="form-select" id="txToAcc">
                        ${state.accounts
                          .map((a, idx) => `<option value="${a.id}" ${idx === 1 ? "selected" : ""}>${a.icon} ${escapeHtml(a.name)}</option>`)
                          .join("")}
                      </select>
                    </div>
                  </div>
                  <div class="form-group">
                    <label>Date</label>
                    <input type="date" class="form-input" id="txDateInput" value="${todayIso}" required />
                  </div>
                `
                : `
                  <div class="form-group">
                    <label>Title</label>
                    <input type="text" class="form-input" id="txTitleInput" required placeholder="e.g. Puchka, Groceries, Rent..."
                      value="${existing ? escapeHtml(existing.title) : ""}" />
                  </div>

                  <div class="form-group">
                    <label>Category</label>
                    <div class="cat-chip-grid" id="catPickerGrid">
                      ${cats
                        .map(
                          (c) => `
                          <button type="button" class="cat-select-chip ${selectedCategory === c.id ? "active" : ""}" data-cat="${c.id}">
                            <span>${c.icon}</span>
                            <span>${c.name}</span>
                          </button>
                        `
                        )
                        .join("")}
                    </div>
                  </div>

                  <div class="form-row-2">
                    <div class="form-group">
                      <label>Account</label>
                      <select class="form-select" id="txAccountSelect">
                        ${state.accounts
                          .map(
                            (a) =>
                              `<option value="${a.id}" ${existing && existing.accountId === a.id ? "selected" : ""}>${a.icon} ${escapeHtml(a.name)}</option>`
                          )
                          .join("")}
                      </select>
                    </div>
                    <div class="form-group">
                      <label>Date</label>
                      <input type="date" class="form-input" id="txDateInput" value="${existing ? existing.date : todayIso}" required />
                    </div>
                  </div>

                  <div class="form-group">
                    <label>Note (optional)</label>
                    <input type="text" class="form-input" id="txNoteInput" placeholder="Add a short note..."
                      value="${existing && existing.note ? escapeHtml(existing.note) : ""}" />
                  </div>
                `
            }

            <button type="submit" class="primary-btn">${isEdit ? "Save Changes" : currentType === "transfer" ? "Move Funds" : "Save Entry"}</button>
            ${isEdit ? `<button type="button" class="danger-btn" id="deleteTxBtn">Delete Entry</button>` : ""}
          </form>
        `
      );

      modalBody.querySelectorAll(".seg-btn").forEach((btn) => {
        btn.onclick = () => {
          if (isEdit && btn.dataset.type === "transfer") {
            showToast("Create a new transfer from + or Accounts");
            return;
          }
          currentType = btn.dataset.type;
          renderForm();
        };
      });

      modalBody.querySelectorAll(".cat-select-chip").forEach((chip) => {
        chip.onclick = () => {
          selectedCategory = chip.dataset.cat;
          modalBody.querySelectorAll(".cat-select-chip").forEach((c) => c.classList.remove("active"));
          chip.classList.add("active");
        };
      });

      const form = document.getElementById("txForm");
      form.onsubmit = (e) => {
        e.preventDefault();
        const amount = Number(document.getElementById("txAmountInput").value);
        if (!amount || amount <= 0) return;

        if (currentType === "transfer") {
          if (state.accounts.length < 2) {
            showToast("Add another account first");
            return;
          }
          const fromId = document.getElementById("txFromAcc").value;
          const toId = document.getElementById("txToAcc").value;
          if (fromId === toId) {
            showToast("Choose two different accounts");
            return;
          }
          const fromAcc = state.accounts.find((a) => a.id === fromId);
          const toAcc = state.accounts.find((a) => a.id === toId);
          if (fromAcc && toAcc) {
            fromAcc.balance -= amount;
            toAcc.balance += amount;
            saveState(state);
            closeModal();
            renderAll();
            showToast(`Transferred ${formatMoney(amount)}`);
          }
          return;
        }

        const title = document.getElementById("txTitleInput").value.trim();
        const accountId = document.getElementById("txAccountSelect").value;
        const date = document.getElementById("txDateInput").value;
        const note = document.getElementById("txNoteInput").value.trim();

        if (isEdit) {
          // Revert old balance impact
          const oldAcc = state.accounts.find((a) => a.id === existing.accountId);
          if (oldAcc) {
            oldAcc.balance += existing.type === "expense" ? existing.amount : -existing.amount;
          }
          existing.type = currentType;
          existing.title = title;
          existing.amount = amount;
          existing.categoryId = selectedCategory;
          existing.accountId = accountId;
          existing.date = date;
          existing.note = note;
        } else {
          state.transactions.unshift({
            id: `tx_${Date.now()}`,
            type: currentType,
            title,
            amount,
            categoryId: selectedCategory,
            accountId,
            date,
            note
          });
        }

        // Apply new balance impact
        const targetAcc = state.accounts.find((a) => a.id === accountId);
        if (targetAcc) {
          targetAcc.balance += currentType === "expense" ? -amount : amount;
        }

        saveState(state);
        closeModal();
        renderAll();
        showToast(isEdit ? "Transaction updated" : "Transaction added");
      };

      const delBtn = document.getElementById("deleteTxBtn");
      if (delBtn) {
        delBtn.onclick = () => {
          if (!confirm("Delete this entry?")) return;
          const acc = state.accounts.find((a) => a.id === existing.accountId);
          if (acc) {
            acc.balance += existing.type === "expense" ? existing.amount : -existing.amount;
          }
          state.transactions = state.transactions.filter((t) => t.id !== existing.id);
          saveState(state);
          closeModal();
          renderAll();
          showToast("Entry deleted");
        };
      }
    };

    renderForm();
  }

  // 2. Smart Quick-Text / Voice Entry Modal
  function parseSmartText(input) {
    const clean = input.trim();
    const numMatch = clean.match(/(\d+(?:\.\d+)?)/);
    const amount = numMatch ? Number(numMatch[1]) : 0;
    const textWithoutNum = clean.replace(/(\d+(?:\.\d+)?)/, "").trim();

    const lower = clean.toLowerCase();
    let type = "expense";
    let categoryId = "food";

    if (/salary|freelance|bonus|income|refund|dividend|received/.test(lower)) {
      type = "income";
      categoryId = /freelance/.test(lower) ? "freelance" : /refund|gift/.test(lower) ? "gift" : "salary";
    } else if (/rent|housing|flat|pg/.test(lower)) {
      categoryId = "housing";
    } else if (/uber|ola|metro|bus|cab|fuel|petrol|train|auto|travel/.test(lower)) {
      categoryId = "transportation";
    } else if (/netflix|spotify|prime|subscription|plan|youtube/.test(lower)) {
      categoryId = "subscription";
    } else if (/electricity|wifi|water|gas|bill|recharge|internet/.test(lower)) {
      categoryId = "utilities";
    } else if (/emi|loan|card/.test(lower)) {
      categoryId = "loan";
    } else if (/atm|cash/.test(lower)) {
      categoryId = "cash";
    } else if (/shirt|shoes|amazon|flipkart|shop|mall/.test(lower)) {
      categoryId = "shopping";
    } else if (/doctor|medicine|pharmacy|gym|health/.test(lower)) {
      categoryId = "health";
    } else if (/movie|cinema|game|party/.test(lower)) {
      categoryId = "entertainment";
    }

    const title = textWithoutNum
      ? textWithoutNum.charAt(0).toUpperCase() + textWithoutNum.slice(1)
      : getCategory(categoryId).name;

    return { amount, title, categoryId, type };
  }

  function openSmartEntryModal() {
    closeFab();
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;

    openModal(
      "Smart Quick Entry",
      `
        <p style="margin:0 0 12px;font-size:0.84rem;color:var(--text-secondary)">
          Type naturally like <strong>"Puchka 20"</strong>, <strong>"Metro 120"</strong>, or <strong>"Freelance 5000"</strong>.
        </p>
        <div class="form-group" style="display:flex;gap:8px;">
          <input type="text" class="form-input" id="smartInput" placeholder="e.g. Coffee 150" autofocus />
          ${
            SpeechRec
              ? `<button type="button" class="icon-circle-btn" id="voiceDictateBtn" title="Speak entry" style="flex-shrink:0">🎙️</button>`
              : ""
          }
        </div>
        <div class="smart-preview" id="smartPreview">Start typing to preview parsed transaction...</div>
        <button type="button" class="primary-btn" id="smartSaveBtn">Log Entry</button>
      `
    );

    const inputEl = document.getElementById("smartInput");
    const previewEl = document.getElementById("smartPreview");

    const updatePreview = () => {
      const parsed = parseSmartText(inputEl.value);
      const cat = getCategory(parsed.categoryId);
      if (!parsed.amount) {
        previewEl.innerHTML = `<span style="color:var(--text-secondary)">Include an amount to log instantly (e.g. <em>Dinner 250</em>).</span>`;
        return null;
      }
      previewEl.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <span>${cat.icon} <strong>${escapeHtml(parsed.title)}</strong> · <span style="color:var(--text-secondary)">${cat.name}</span></span>
          <strong style="color:${parsed.type === "income" ? "var(--positive)" : "var(--text-primary)"}">
            ${parsed.type === "income" ? "+" : ""}${formatMoney(parsed.amount)}
          </strong>
        </div>
      `;
      return parsed;
    };

    inputEl.addEventListener("input", updatePreview);

    const voiceBtn = document.getElementById("voiceDictateBtn");
    if (voiceBtn && SpeechRec) {
      voiceBtn.onclick = () => {
        const rec = new SpeechRec();
        rec.lang = "en-IN";
        voiceBtn.textContent = "⏺️";
        rec.onresult = (ev) => {
          inputEl.value = ev.results[0][0].transcript;
          updatePreview();
          voiceBtn.textContent = "🎙️";
        };
        rec.onerror = () => {
          voiceBtn.textContent = "🎙️";
          showToast("Voice input unavailable");
        };
        rec.start();
      };
    }

    document.getElementById("smartSaveBtn").onclick = () => {
      const parsed = updatePreview();
      if (!parsed) {
        showToast("Please include an amount");
        return;
      }
      const primaryAcc = state.accounts[0];
      state.transactions.unshift({
        id: `tx_${Date.now()}`,
        type: parsed.type,
        title: parsed.title,
        amount: parsed.amount,
        categoryId: parsed.categoryId,
        accountId: primaryAcc ? primaryAcc.id : "acc_main",
        date: toIsoDate(new Date()),
        note: "Quick entry"
      });
      if (primaryAcc) {
        primaryAcc.balance += parsed.type === "expense" ? -parsed.amount : parsed.amount;
      }
      saveState(state);
      closeModal();
      renderAll();
      showToast(`Logged ${parsed.title} (${formatMoney(parsed.amount)})`);
    };
  }

  // 3. Quick Presets Modal
  function openPresetsModal() {
    closeFab();
    openModal(
      "One-Tap Presets",
      `
        <p style="margin:0 0 12px;font-size:0.84rem;color:var(--text-secondary)">Tap any frequent expense to log it immediately for today.</p>
        <div class="preset-grid">
          ${state.presets
            .map((p) => {
              const cat = getCategory(p.categoryId);
              return `
                <button type="button" class="preset-card" data-preset="${p.id}">
                  <div style="font-size:1.35rem;margin-bottom:6px">${cat.icon}</div>
                  <div style="font-weight:700;font-size:0.9rem">${escapeHtml(p.title)}</div>
                  <div style="color:var(--accent-secondary);font-weight:700;font-size:0.85rem;margin-top:2px">${formatMoney(p.amount)}</div>
                </button>
              `;
            })
            .join("")}
        </div>
      `
    );

    modalBody.querySelectorAll(".preset-card").forEach((card) => {
      card.onclick = () => {
        const preset = state.presets.find((p) => p.id === card.dataset.preset);
        if (!preset) return;
        const acc = state.accounts[0];
        state.transactions.unshift({
          id: `tx_${Date.now()}`,
          type: preset.type,
          title: preset.title,
          amount: preset.amount,
          categoryId: preset.categoryId,
          accountId: acc ? acc.id : "acc_main",
          date: toIsoDate(new Date()),
          note: "Preset"
        });
        if (acc) acc.balance -= preset.amount;
        saveState(state);
        closeModal();
        renderAll();
        showToast(`Logged ${preset.title} (${formatMoney(preset.amount)})`);
      };
    });
  }

  // 4. Period Picker Modal
  function openPeriodPickerModal() {
    const options = [
      { offset: 0, label: "This month" },
      { offset: -1, label: "Last month" },
      { offset: -2, label: getPeriodLabel(-2, "monthly") },
      { offset: -3, label: getPeriodLabel(-3, "monthly") }
    ];
    openModal(
      "Select Month",
      `
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${options
            .map(
              (o) => `
              <button type="button" class="cat-select-chip ${ui.monthOffset === o.offset ? "active" : ""}" style="padding:14px;justify-content:space-between;font-size:0.94rem" data-offset="${o.offset}">
                <span>${o.label}</span>
                <span>${ui.monthOffset === o.offset ? "✓" : ""}</span>
              </button>
            `
            )
            .join("")}
        </div>
      `
    );
    modalBody.querySelectorAll("[data-offset]").forEach((btn) => {
      btn.onclick = () => {
        ui.monthOffset = Number(btn.dataset.offset);
        ui.selectedDayFilter = null;
        closeModal();
        renderAll();
      };
    });
  }

  // 5. Category Detail Modal (from Summary)
  function openCategoryDetailModal(cat, catTxs) {
    const total = catTxs.reduce((s, t) => s + t.amount, 0);
    openModal(
      `${cat.icon} ${cat.name}`,
      `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;padding:12px 14px;border-radius:16px;background:var(--bg-card);border:1px solid var(--border-subtle)">
          <span style="color:var(--text-secondary)">Total (${catTxs.length} entries)</span>
          <strong style="font-size:1.15rem">${formatMoney(total)}</strong>
        </div>
        <div class="glass-list-card">
          ${catTxs
            .map(
              (tx) => `
              <div class="tx-row" data-cat-tx="${tx.id}">
                <div class="tx-info">
                  <div class="tx-title">${escapeHtml(tx.title)}</div>
                  <div class="tx-meta">${tx.date} · ${escapeHtml(getAccount(tx.accountId).name)}</div>
                </div>
                <div class="tx-amount">${formatMoney(tx.amount)}</div>
              </div>
            `
            )
            .join("")}
        </div>
      `
    );
    modalBody.querySelectorAll("[data-cat-tx]").forEach((row) => {
      row.onclick = () => {
        const tx = state.transactions.find((t) => t.id === row.dataset.catTx);
        if (tx) openTransactionModal(tx);
      };
    });
  }

  // 6. Edit Budgets Modal
  function openEditBudgetsModal() {
    openModal(
      "Edit Monthly Budgets",
      `
        <form id="budgetsForm">
          <div class="form-group">
            <label>Overall Monthly Budget Cap (${getCurrencyMeta().symbol})</label>
            <input type="number" min="1" step="1" class="form-input amount-input-hero" id="totalBudgetInput" value="${state.totalBudgetCap}" required />
          </div>
          <div style="margin:16px 0 8px;font-size:0.8rem;font-weight:700;color:var(--text-secondary)">CATEGORY LIMITS</div>
          ${EXPENSE_CATEGORIES.map(
            (cat) => `
            <div class="form-group" style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
              <span style="font-size:0.9rem">${cat.icon} ${cat.name}</span>
              <input type="number" min="0" step="1" class="form-input" style="width:130px;text-align:right" data-cat-cap="${cat.id}"
                value="${state.categoryBudgets[cat.id] || 0}" />
            </div>
          `
          ).join("")}
          <button type="submit" class="primary-btn">Save Budgets</button>
        </form>
      `
    );

    document.getElementById("budgetsForm").onsubmit = (e) => {
      e.preventDefault();
      state.totalBudgetCap = Number(document.getElementById("totalBudgetInput").value) || 30000;
      modalBody.querySelectorAll("[data-cat-cap]").forEach((inp) => {
        state.categoryBudgets[inp.dataset.catCap] = Math.max(0, Number(inp.value) || 0);
      });
      saveState(state);
      closeModal();
      renderAll();
      showToast("Budgets updated");
    };
  }

  function openSingleCategoryBudgetModal(categoryId) {
    const cat = getCategory(categoryId);
    openModal(
      `${cat.icon} ${cat.name} Budget`,
      `
        <form id="singleCatBudgetForm">
          <div class="form-group">
            <label>Monthly Limit (${getCurrencyMeta().symbol})</label>
            <input type="number" min="0" step="1" class="form-input amount-input-hero" id="singleCapInput"
              value="${state.categoryBudgets[categoryId] || 0}" autofocus />
          </div>
          <button type="submit" class="primary-btn">Update Limit</button>
        </form>
      `
    );
    document.getElementById("singleCatBudgetForm").onsubmit = (e) => {
      e.preventDefault();
      state.categoryBudgets[categoryId] = Math.max(0, Number(document.getElementById("singleCapInput").value) || 0);
      saveState(state);
      closeModal();
      renderAll();
      showToast(`${cat.name} limit updated`);
    };
  }

  function openBudgetProfileModal() {
    const profiles = ["Personal", "Household", "Student", "Saver Mode"];
    openModal(
      "Budget Profile",
      `
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${profiles
            .map(
              (p) => `
              <button type="button" class="cat-select-chip ${state.budgetProfile === p ? "active" : ""}" style="padding:14px;justify-content:space-between;font-size:0.94rem" data-profile="${p}">
                <span>${p}</span>
                <span>${state.budgetProfile === p ? "✓" : ""}</span>
              </button>
            `
            )
            .join("")}
        </div>
      `
    );
    modalBody.querySelectorAll("[data-profile]").forEach((btn) => {
      btn.onclick = () => {
        state.budgetProfile = btn.dataset.profile;
        saveState(state);
        closeModal();
        renderTopBar();
      };
    });
  }

  // 7. Add / Edit Account Modal
  function openAccountModal(existing = null) {
    const isEdit = Boolean(existing);
    const icons = ["🏦", "👛", "💎", "💳", "🪙", "📱"];
    let pickedIcon = existing ? existing.icon : "🏦";

    openModal(
      isEdit ? "Edit Account" : "Add Account",
      `
        <form id="accountForm">
          <div class="form-group">
            <label>Icon</label>
            <div style="display:flex;gap:8px;">
              ${icons
                .map(
                  (ic) => `
                  <button type="button" class="cat-select-chip ${pickedIcon === ic ? "active" : ""}" style="flex:1;justify-content:center;font-size:1.25rem" data-acc-icon="${ic}">${ic}</button>
                `
                )
                .join("")}
            </div>
          </div>
          <div class="form-group">
            <label>Account Name</label>
            <input type="text" class="form-input" id="accNameInput" required value="${existing ? escapeHtml(existing.name) : ""}" placeholder="e.g. HDFC Bank, UPI Wallet" />
          </div>
          <div class="form-row-2">
            <div class="form-group">
              <label>Type</label>
              <select class="form-select" id="accTypeSelect">
                ${["Bank", "Cash", "UPI", "Savings", "Credit"]
                  .map((t) => `<option value="${t}" ${existing && existing.type === t ? "selected" : ""}>${t}</option>`)
                  .join("")}
              </select>
            </div>
            <div class="form-group">
              <label>Current Balance (${getCurrencyMeta().symbol})</label>
              <input type="number" step="0.01" class="form-input" id="accBalanceInput" required value="${existing ? existing.balance : 0}" />
            </div>
          </div>
          <button type="submit" class="primary-btn">${isEdit ? "Save Account" : "Create Account"}</button>
          ${
            isEdit && state.accounts.length > 1
              ? `<button type="button" class="danger-btn" id="deleteAccBtn">Delete Account</button>`
              : ""
          }
        </form>
      `
    );

    modalBody.querySelectorAll("[data-acc-icon]").forEach((btn) => {
      btn.onclick = () => {
        pickedIcon = btn.dataset.accIcon;
        modalBody.querySelectorAll("[data-acc-icon]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      };
    });

    document.getElementById("accountForm").onsubmit = (e) => {
      e.preventDefault();
      const name = document.getElementById("accNameInput").value.trim();
      const type = document.getElementById("accTypeSelect").value;
      const balance = Number(document.getElementById("accBalanceInput").value) || 0;

      if (isEdit) {
        existing.name = name;
        existing.type = type;
        existing.balance = balance;
        existing.icon = pickedIcon;
      } else {
        state.accounts.push({
          id: `acc_${Date.now()}`,
          name,
          type,
          balance,
          icon: pickedIcon
        });
      }
      saveState(state);
      closeModal();
      renderAll();
      showToast(isEdit ? "Account updated" : "Account created");
    };

    const delBtn = document.getElementById("deleteAccBtn");
    if (delBtn) {
      delBtn.onclick = () => {
        if (!confirm("Delete this account?")) return;
        state.accounts = state.accounts.filter((a) => a.id !== existing.id);
        saveState(state);
        closeModal();
        renderAll();
        showToast("Account removed");
      };
    }
  }

  // 8. Settings & Themes Modal — Dribbble Gallery
  function openSettingsModal() {
    openModal(
      "🎨 Themes & Settings",
      `
        <p style="margin:0 0 14px;font-size:0.82rem;color:var(--text-secondary);">
          Inspired by top Dribbble mobile UI templates. Tap a card to apply instantly.
        </p>

        <!-- Full-width theme gallery (3 cols) -->
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:20px;" id="themePicker">
          ${THEMES.map((t) => {
            const isActive = state.theme === t.id;
            return `
              <button type="button"
                data-theme-pick="${t.id}"
                style="
                  all:unset;
                  display:flex;
                  flex-direction:column;
                  gap:7px;
                  cursor:pointer;
                  border-radius:18px;
                  padding:10px;
                  border:2px solid ${isActive ? t.dots[0] : "transparent"};
                  background:${isActive ? t.bg + "cc" : "var(--bg-card)"};
                  box-shadow:${isActive ? "0 0 0 2px " + t.dots[0] + "55" : "none"};
                  transition:border 0.18s,box-shadow 0.18s;
                  position:relative;
                ">
                <!-- Mini mock-screen -->
                <div style="
                  border-radius:12px;
                  overflow:hidden;
                  background:${t.bg};
                  height:62px;
                  display:flex;
                  flex-direction:column;
                  justify-content:flex-end;
                  padding:6px;
                  position:relative;
                ">
                  <!-- Fake aura blob -->
                  <div style="position:absolute;top:-10px;left:50%;transform:translateX(-50%);width:70px;height:34px;border-radius:50%;background:${t.dots[0]};filter:blur(14px);opacity:0.45;pointer-events:none;"></div>
                  <!-- Fake balance text -->
                  <div style="font-size:9px;font-weight:800;letter-spacing:-0.3px;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,0.5);line-height:1;margin-bottom:5px;">
                    ₹27,767
                  </div>
                  <!-- Fake dock bar -->
                  <div style="display:flex;gap:3px;">
                    ${t.dots.map((d, i) => `
                      <div style="flex:1;height:5px;border-radius:4px;background:${i===0 ? d : "rgba(255,255,255,0.18)"};"></div>
                    `).join("")}
                    <div style="flex:1;height:5px;border-radius:4px;background:rgba(255,255,255,0.18);"></div>
                    <div style="flex:1;height:5px;border-radius:4px;background:rgba(255,255,255,0.18);"></div>
                  </div>
                </div>
                <!-- Accent dots -->
                <div style="display:flex;gap:4px;align-items:center;">
                  ${t.dots.map((d) => `<span style="width:10px;height:10px;border-radius:50%;background:${d};display:inline-block;flex-shrink:0;"></span>`).join("")}
                </div>
                <!-- Name + desc -->
                <div style="font-size:0.76rem;font-weight:700;color:var(--text-primary);line-height:1.2;">${t.name}</div>
                <div style="font-size:0.65rem;color:var(--text-secondary);line-height:1.3;">${t.desc}</div>
                ${isActive ? `<div style="position:absolute;top:8px;right:8px;width:16px;height:16px;border-radius:50%;background:${t.dots[0]};display:flex;align-items:center;justify-content:center;font-size:9px;color:#000;">✓</div>` : ""}
              </button>
            `;
          }).join("")}
        </div>

        <div style="height:1px;background:var(--border-subtle);margin:0 0 16px;"></div>

        <div class="form-group">
          <label>Currency</label>
          <select class="form-select" id="currencySelect">
            ${Object.values(CURRENCIES)
              .map((c) => `<option value="${c.code}" ${state.currency === c.code ? "selected" : ""}>${c.label}</option>`)
              .join("")}
          </select>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:4px;">
          <button type="button" class="secondary-pill-btn" style="justify-content:center" id="exportCsvBtn">⬇ Export CSV</button>
          <button type="button" class="secondary-pill-btn" style="justify-content:center" id="loadSampleBtn">↺ Demo Data</button>
        </div>

        <button type="button" class="danger-btn" id="clearAllDataBtn" style="margin-top:14px;">Clear All Transactions</button>
      `
    );

    modalBody.querySelectorAll("[data-theme-pick]").forEach((card) => {
      card.onclick = () => {
        applyTheme(card.dataset.themePick);
        modalBody.querySelectorAll("[data-theme-pick]").forEach((c) => c.classList.remove("active"));
        card.classList.add("active");
        showToast("Theme applied");
      };
    });

    document.getElementById("currencySelect").onchange = (e) => {
      state.currency = e.target.value;
      saveState(state);
      renderAll();
      showToast(`Currency switched to ${state.currency}`);
    };

    document.getElementById("exportCsvBtn").onclick = () => {
      const headers = ["Date", "Type", "Title", "Category", "Account", "Amount", "Note"];
      const rows = state.transactions.map((tx) => [
        tx.date,
        tx.type,
        `"${(tx.title || "").replace(/"/g, '""')}"`,
        `"${getCategory(tx.categoryId).name.replace(/"/g, '""')}"`,
        `"${getAccount(tx.accountId).name.replace(/"/g, '""')}"`,
        tx.amount,
        `"${(tx.note || "").replace(/"/g, '""')}"`
      ]);
      const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `finpulse-expenses-${toIsoDate(new Date())}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("CSV downloaded");
    };

    document.getElementById("loadSampleBtn").onclick = () => {
      if (!confirm("Replace ALL your data with demo data? This cannot be undone.")) return;
      const currentTheme = state.theme;
      const currentCurrency = state.currency;
      state = createSeedState();
      state.theme = currentTheme;
      state.currency = currentCurrency;
      saveState(state);
      closeModal();
      renderAll();
      showToast("Demo data restored");
    };

    document.getElementById("clearAllDataBtn").onclick = () => {
      if (!confirm("Delete all transactions and reset balances to 0? This cannot be undone.")) return;
      state.transactions = [];
      state.accounts.forEach((a) => (a.balance = 0));
      saveState(state);
      closeModal();
      renderAll();
      showToast("Ready for a fresh start!");
    };
  }

  // =========================================================
  // EVENT WIRING
  // =========================================================
  function closeFab() {
    ui.fabOpen = false;
    document.getElementById("fabCluster").classList.remove("open");
    document.getElementById("fabMainBtn").setAttribute("aria-expanded", "false");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function cycleAccountFilter(currentId) {
    const ids = ["all", ...state.accounts.map((a) => a.id)];
    const idx = ids.indexOf(currentId);
    return ids[(idx + 1) % ids.length];
  }

  function initEvents() {
    // Dock Navigation
    document.querySelectorAll(".dock-item").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    // Settings
    document.getElementById("openSettingsBtn").addEventListener("click", openSettingsModal);

    // Period Pickers
    document.getElementById("activityMonthBtn").addEventListener("click", openPeriodPickerModal);
    document.getElementById("summaryMonthBtn").addEventListener("click", openPeriodPickerModal);
    document.getElementById("budgetMonthBtn").addEventListener("click", openPeriodPickerModal);

    // Activity Filter Pills
    document.getElementById("filterTypeBtn").addEventListener("click", () => {
      const order = ["expense", "income", "all"];
      ui.activityType = order[(order.indexOf(ui.activityType) + 1) % order.length];
      ui.selectedDayFilter = null;
      renderActivity();
    });

    document.getElementById("filterPeriodBtn").addEventListener("click", () => {
      const order = ["monthly", "weekly", "yearly"];
      ui.activityPeriod = order[(order.indexOf(ui.activityPeriod) + 1) % order.length];
      ui.selectedDayFilter = null;
      renderActivity();
    });

    document.getElementById("filterAccountBtn").addEventListener("click", () => {
      ui.activityAccount = cycleAccountFilter(ui.activityAccount);
      renderActivity();
    });

    // Search
    const searchDrawer = document.getElementById("searchDrawer");
    const searchInput = document.getElementById("searchInput");
    const clearSearchBtn = document.getElementById("clearSearchBtn");

    document.getElementById("toggleSearchBtn").addEventListener("click", () => {
      ui.searchOpen = !ui.searchOpen;
      searchDrawer.hidden = !ui.searchOpen;
      if (ui.searchOpen) {
        searchInput.focus();
      } else {
        ui.searchQuery = "";
        searchInput.value = "";
        clearSearchBtn.hidden = true;
      }
      renderActivity();
    });

    searchInput.addEventListener("input", () => {
      ui.searchQuery = searchInput.value;
      clearSearchBtn.hidden = !ui.searchQuery;
      renderActivity();
    });

    clearSearchBtn.addEventListener("click", () => {
      ui.searchQuery = "";
      searchInput.value = "";
      clearSearchBtn.hidden = true;
      renderActivity();
    });

    // Summary Filter Pills
    document.getElementById("summaryTypeBtn").addEventListener("click", () => {
      ui.summaryType = ui.summaryType === "expense" ? "income" : "expense";
      ui.highlightedCategory = null;
      renderSummary();
    });

    document.getElementById("summaryPeriodBtn").addEventListener("click", () => {
      const order = ["monthly", "weekly", "yearly"];
      ui.summaryPeriod = order[(order.indexOf(ui.summaryPeriod) + 1) % order.length];
      renderSummary();
    });

    document.getElementById("summaryAccountBtn").addEventListener("click", () => {
      ui.summaryAccount = cycleAccountFilter(ui.summaryAccount);
      renderSummary();
    });

    document.getElementById("summarySortBtn").addEventListener("click", () => {
      ui.summarySort = ui.summarySort === "amount" ? "name" : "amount";
      renderSummary();
    });

    // Accounts Quick Transfer
    document.getElementById("quickTransferBtn").addEventListener("click", () => {
      openTransactionModal(null, "transfer");
    });

    // Floating Radial FAB
    document.getElementById("fabMainBtn").addEventListener("click", () => {
      ui.fabOpen = !ui.fabOpen;
      document.getElementById("fabCluster").classList.toggle("open", ui.fabOpen);
      document.getElementById("fabMainBtn").setAttribute("aria-expanded", String(ui.fabOpen));
    });

    document.getElementById("fabFormBtn").addEventListener("click", () => openTransactionModal(null, "expense"));
    document.getElementById("fabPresetBtn").addEventListener("click", openPresetsModal);
    document.getElementById("fabSmartBtn").addEventListener("click", openSmartEntryModal);
  }

  // Offline support + ask the browser to keep saved data permanently
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {});
  }

  // Boot
  applyTheme(state.theme || "neolime");
  initEvents();
  renderAll();
})();
