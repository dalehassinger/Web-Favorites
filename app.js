(function () {
  "use strict";

  const STORAGE_KEY = "startpage_state_v1";
  const BACKUP_KEY = "startpage_backup_v1";
  const CACHE_KEY = "startpage_cache_v1";
  const SYNC_DB_NAME = "startpage_sync_db";
  const SYNC_STORE_NAME = "handles";
  const SYNC_HANDLE_KEY = "sync_file";

  const WALLPAPER_PRESETS = [
    {
      id: "aurora",
      name: "Aurora",
      value:
        "radial-gradient(circle at 15% 20%, #0ea5e9 0%, transparent 45%), radial-gradient(circle at 85% 25%, #8b5cf6 0%, transparent 45%), radial-gradient(circle at 50% 85%, #10b981 0%, transparent 50%), linear-gradient(135deg, #090d16 0%, #111827 100%)",
    },
    {
      id: "sunset",
      name: "Sunset Glass",
      value:
        "radial-gradient(circle at 20% 25%, #f43f5e 0%, transparent 45%), radial-gradient(circle at 80% 30%, #f59e0b 0%, transparent 45%), linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #0f172a 100%)",
    },
    {
      id: "ocean",
      name: "Deep Ocean",
      value:
        "radial-gradient(circle at 25% 15%, #06b6d4 0%, transparent 45%), radial-gradient(circle at 80% 75%, #3b82f6 0%, transparent 50%), linear-gradient(160deg, #020617 0%, #0f172a 100%)",
    },
    {
      id: "mist",
      name: "Nordic Mist",
      value:
        "radial-gradient(circle at 20% 20%, #93c5fd 0%, transparent 45%), radial-gradient(circle at 80% 70%, #c4b5fd 0%, transparent 45%), linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%)",
    },
    {
      id: "grey",
      name: "Neutral Grey",
      value:
        "radial-gradient(circle at 20% 25%, #71717a 0%, transparent 45%), radial-gradient(circle at 80% 75%, #52525b 0%, transparent 50%), linear-gradient(135deg, #27272a 0%, #3f3f46 100%)",
    },
    {
      id: "vcf",
      name: "VCF Operations",
      value:
        "radial-gradient(circle at 18% 20%, rgba(0, 145, 218, 0.28) 0%, transparent 45%), radial-gradient(circle at 85% 75%, rgba(73, 175, 217, 0.18) 0%, transparent 48%), linear-gradient(145deg, #0d1117 0%, #161d26 55%, #1b242f 100%)",
    },
  ];

  const DEFAULT_NEWS_TOPICS = [
    "AI & Tech",
    "Semiconductors",
    "Finance",
    "World",
    "Science",
    "Apple",
  ];

  const WIDGET_COLORS = [
    { id: "auto", name: "Auto", dot: "linear-gradient(135deg, #38bdf8, #a78bfa)" },
    { id: "none", name: "Neutral", dot: "rgba(148, 163, 184, 0.35)" },
    { id: "blue", name: "Blue", dot: "#38bdf8" },
    { id: "indigo", name: "Indigo", dot: "#818cf8" },
    { id: "teal", name: "Teal", dot: "#2dd4bf" },
    { id: "emerald", name: "Emerald", dot: "#34d399" },
    { id: "amber", name: "Amber", dot: "#fbbf24" },
    { id: "rose", name: "Rose", dot: "#fb7185" },
    { id: "violet", name: "Violet", dot: "#a78bfa" },
  ];

  const AUTO_WIDGET_COLOR_CYCLE = ["blue", "teal", "indigo", "amber", "emerald", "rose", "violet"];

  function uid(prefix) {
    return prefix + "_" + Math.random().toString(36).slice(2, 9);
  }

  function createDefaultState() {
    const homeTabId = uid("tab");
    const workTabId = uid("tab");
    return {
      version: 1,
      updatedAt: new Date().toISOString(),
      lastSyncedAt: null,
      activeTabId: homeTabId,
      settings: {
        title: "StartPage",
        theme: "auto",
        glassOpacity: 0.58,
        glassBlur: 18,
        wallpaperType: "preset",
        wallpaperPreset: "aurora",
        finnhubApiKey: "",
        searchEngine: "filter",
        syncFilePath: "",
        newsRefreshMinutes: 15,
      },
      tabs: [
        {
          id: homeTabId,
          name: "Home",
          columns: 3,
          widgets: [
            {
              id: uid("w"),
              type: "weather",
              title: "Local Weather",
              icon: "🌤",
              column: 0,
              config: {
                unit: "F",
                city: "",
                lat: null,
                lon: null,
              },
            },
            {
              id: uid("w"),
              type: "clock",
              title: "Clock",
              icon: "🕒",
              column: 0,
              config: {
                use24h: false,
              },
            },
            {
              id: uid("w"),
              type: "bookmarks",
              title: "Daily Favorites",
              icon: "★",
              column: 0,
              config: {
                openInNewTab: true,
                items: [
                  { id: uid("b"), name: "Google", url: "https://www.google.com" },
                  { id: uid("b"), name: "Gmail", url: "https://mail.google.com" },
                  { id: uid("b"), name: "iCloud", url: "https://www.icloud.com" },
                  { id: uid("b"), name: "YouTube", url: "https://www.youtube.com" },
                  { id: uid("b"), name: "GitHub", url: "https://github.com" },
                ],
              },
            },
            {
              id: uid("w"),
              type: "stocks",
              title: "Markets & AVGO",
              icon: "📈",
              column: 1,
              config: {
                mode: "cards",
                symbols: [
                  { symbol: "AVGO", label: "Broadcom Inc." },
                  { symbol: "AAPL", label: "Apple Inc." },
                  { symbol: "NVDA", label: "NVIDIA Corp." },
                  { symbol: "SPY", label: "S&P 500 ETF" },
                  { symbol: "BTC-USD", label: "Bitcoin" },
                ],
              },
            },
            {
              id: uid("w"),
              type: "notes",
              title: "Quick Notes",
              icon: "📝",
              column: 1,
              config: {
                text: "Welcome to your personal StartPage!\n\n• Click ✎ to adjust columns & reorder widgets\n• Click ☁️ iCloud Sync to save/load across Mac, iPhone & iPad",
              },
            },
            {
              id: uid("w"),
              type: "news",
              title: "Custom News",
              icon: "📰",
              column: 2,
              config: {
                topics: ["AI & Tech", "Semiconductors", "Finance"],
                activeTopic: "AI & Tech",
                customRssUrl: "",
                maxItems: 7,
              },
            },
          ],
        },
        {
          id: workTabId,
          name: "Tech & Dev",
          columns: 3,
          widgets: [
            {
              id: uid("w"),
              type: "bookmarks",
              title: "Developer Docs",
              icon: "⚡",
              column: 0,
              config: {
                openInNewTab: true,
                items: [
                  { id: uid("b"), name: "MDN Web Docs", url: "https://developer.mozilla.org" },
                  { id: uid("b"), name: "Stack Overflow", url: "https://stackoverflow.com" },
                  { id: uid("b"), name: "Cloudflare", url: "https://dash.cloudflare.com" },
                ],
              },
            },
            {
              id: uid("w"),
              type: "bookmarks",
              title: "AI & Research",
              icon: "🤖",
              column: 1,
              config: {
                openInNewTab: true,
                items: [
                  { id: uid("b"), name: "Hacker News", url: "https://news.ycombinator.com" },
                  { id: uid("b"), name: "Hugging Face", url: "https://huggingface.co" },
                  { id: uid("b"), name: "arXiv", url: "https://arxiv.org" },
                ],
              },
            },
            {
              id: uid("w"),
              type: "news",
              title: "Tech Headlines",
              icon: "📡",
              column: 2,
              config: {
                topics: ["AI & Tech", "Semiconductors", "Apple"],
                activeTopic: "Semiconductors",
                customRssUrl: "",
                maxItems: 8,
              },
            },
          ],
        },
      ],
    };
  }

  let state = loadState();
  let editMode = false;
  let searchQuery = "";
  let draggedWidgetId = null;
  let draggedBookmark = null; // { widgetId, bookmarkId }
  let draggedTabId = null;
  let fileHandle = null; // Optional File System Access handle for Chromium desktop
  let localServerInfo = null; // Populated when served by local server.py
  let localServerReady = null;
  let serverSyncTimer = null;
  let runtimeCache = loadCache();
  let clockTimer = null;
  let filterDebounceTimer = null;
  let lastStockCheckTs = 0;

  function normalizeState(s) {
    if (!s.settings) s.settings = {};
    let cleaned = false;
    if ("wallpaperCustom" in s.settings) {
      delete s.settings.wallpaperCustom;
      cleaned = true;
    }
    if (s.settings.wallpaperType !== "preset") {
      s.settings.wallpaperType = "preset";
      cleaned = true;
    }
    if (!s.settings.wallpaperPreset) {
      s.settings.wallpaperPreset = "aurora";
      cleaned = true;
    }
    if (typeof s.settings.syncFilePath !== "string") {
      s.settings.syncFilePath = "";
      cleaned = true;
    }
    if (s.settings.newsRefreshMinutes === undefined) {
      s.settings.newsRefreshMinutes = 15;
      cleaned = true;
    }
    return cleaned;
  }

  function openSyncDb() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error("IndexedDB unavailable"));
      const req = indexedDB.open(SYNC_DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(SYNC_STORE_NAME)) {
          req.result.createObjectStore(SYNC_STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveStoredFileHandle(handle) {
    try {
      const db = await openSyncDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(SYNC_STORE_NAME, "readwrite");
        tx.objectStore(SYNC_STORE_NAME).put(handle, SYNC_HANDLE_KEY);
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
    } catch (e) {
      // Ignore IndexedDB errors
    }
  }

  async function loadStoredFileHandle() {
    try {
      const db = await openSyncDb();
      return await new Promise((resolve) => {
        const tx = db.transaction(SYNC_STORE_NAME, "readonly");
        const req = tx.objectStore(SYNC_STORE_NAME).get(SYNC_HANDLE_KEY);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch (e) {
      return null;
    }
  }

  async function clearStoredFileHandle() {
    try {
      const db = await openSyncDb();
      await new Promise((resolve) => {
        const tx = db.transaction(SYNC_STORE_NAME, "readwrite");
        tx.objectStore(SYNC_STORE_NAME).delete(SYNC_HANDLE_KEY);
        tx.oncomplete = resolve;
        tx.onerror = resolve;
      });
    } catch (e) {
      // Ignore IndexedDB errors
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.tabs) || parsed.tabs.length === 0) {
        return createDefaultState();
      }
      if (normalizeState(parsed)) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        } catch (e) {
          // Ignore quota errors during cleanup
        }
      }
      return parsed;
    } catch (e) {
      return createDefaultState();
    }
  }

  function loadCache() {
    try {
      return JSON.parse(localStorage.getItem(CACHE_KEY) || "{}");
    } catch (e) {
      return {};
    }
  }

  function saveCache() {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(runtimeCache));
    } catch (e) {
      // Ignore storage quota errors for cache
    }
  }

  function scheduleServerSync() {
    if (!localServerInfo) return;
    clearTimeout(serverSyncTimer);
    serverSyncTimer = setTimeout(pushStateToLocalServer, 800);
  }

  async function pushStateToLocalServer() {
    if (!localServerInfo) return;
    try {
      const syncTime = new Date().toISOString();
      const payload = { ...state, lastSyncedAt: syncTime };
      const res = await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        state.lastSyncedAt = syncTime;
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) {
          // Ignore storage error
        }
        updateSyncIndicator();
      }
    } catch (e) {
      // Ignore transient local server errors
    }
  }

  async function detectLocalServer() {
    if (window.location.protocol === "file:") return;
    if (!isPrivateOrLocalHost(window.location.href)) return;
    try {
      const res = await fetch("/api/server-info", { cache: "no-store" });
      if (!res.ok) return;
      const info = await res.json();
      if (!info || !info.ok) return;
      localServerInfo = info;
      document.querySelectorAll("a[data-file-href]").forEach((a) => {
        a.href = resolveBookmarkHref(a.dataset.fileHref);
      });
      if (info.sync_file && !state.settings.syncFilePath) {
        state.settings.syncFilePath = info.sync_file;
      }

      const hasLocalData = Boolean(localStorage.getItem(STORAGE_KEY));
      const syncRes = await fetch("/api/sync", { cache: "no-store" });
      const syncJson = await syncRes.json().catch(() => null);
      if (!syncRes.ok) {
        showToast("Sync server read error: " + (syncJson?.error || syncRes.status));
        return;
      }
      if (syncJson && syncJson.exists && syncJson.data && Array.isArray(syncJson.data.tabs) && syncJson.data.tabs.length > 0) {
        const remoteTs = syncJson.data.updatedAt ? new Date(syncJson.data.updatedAt).getTime() : 0;
        const localTs = state.updatedAt ? new Date(state.updatedAt).getTime() : 0;
        if (!hasLocalData || remoteTs > localTs) {
          if (hasLocalData) {
            try {
              localStorage.setItem(BACKUP_KEY, JSON.stringify(state));
            } catch (e) {
              // Ignore backup error
            }
          }
          normalizeState(syncJson.data);
          syncJson.data.lastSyncedAt = new Date().toISOString();
          state = syncJson.data;
          saveState(false);
          applyAppearance();
          renderAll();
          showToast("Loaded favorites from iCloud Drive!");
        }
      } else if (hasLocalData) {
        pushStateToLocalServer();
      }
    } catch (e) {
      // Not running under server.py
    }
  }

  function saveState(markDirty = true) {
    if (markDirty) {
      state.updatedAt = new Date().toISOString();
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      showToast("Warning: Could not save to browser storage.");
    }
    updateSyncIndicator();
    if (markDirty) {
      scheduleServerSync();
    }
  }

  function getActiveTab() {
    let tab = state.tabs.find((t) => t.id === state.activeTabId);
    if (!tab) {
      tab = state.tabs[0];
      state.activeTabId = tab.id;
    }
    return tab;
  }

  // ==========================================================================
  // DOM Helpers & Toast
  // ==========================================================================
  const $ = (sel) => document.querySelector(sel);

  const ICONS = {
    chevron: '<svg class="ui-icon sm chevron-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    plus: '<svg class="ui-icon sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    refresh: '<svg class="ui-icon sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>',
    external: '<svg class="ui-icon sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    more: '<svg class="ui-icon sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>',
    close: '<svg class="ui-icon sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    edit: '<svg class="ui-icon sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>',
  };

  function showToast(msg) {
    const container = $("#toast-container");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3200);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function decodeHtmlEntities(str) {
    const raw = String(str || "");
    if (!raw.includes("&")) return raw;
    const ta = document.createElement("textarea");
    ta.innerHTML = raw;
    return ta.value;
  }

  function sanitizeUrl(url) {
    const trimmed = String(url || "").trim().replace(/^https?:\/\/(?=file:\/\/)/i, "");
    if (!trimmed) return "https://example.com";
    if (/^(https?:\/\/|file:\/\/|mailto:)/i.test(trimmed)) return trimmed;
    if (trimmed.startsWith("/")) return "file://" + trimmed;
    return "https://" + trimmed;
  }

  function getDomain(url) {
    try {
      const u = new URL(sanitizeUrl(url));
      if (u.protocol === "file:") {
        return u.pathname.split("/").filter(Boolean).pop() || "Local File";
      }
      return u.hostname.replace(/^www\./, "") || url;
    } catch (e) {
      return url;
    }
  }

  function resolveBookmarkHref(cleanHref) {
    if (localServerInfo && /^file:\/\//i.test(cleanHref)) {
      try {
        const u = new URL(cleanHref);
        return "/local-file" + u.pathname + u.search + u.hash;
      } catch (e) {
        return cleanHref;
      }
    }
    return cleanHref;
  }

  // ==========================================================================
  // Appearance & Theme Application
  // ==========================================================================
  function applyAppearance() {
    const s = state.settings;
    document.documentElement.setAttribute("data-theme", s.theme || "auto");
    document.documentElement.style.setProperty("--glass-opacity", String(s.glassOpacity ?? 0.58));
    document.documentElement.style.setProperty("--glass-blur", (s.glassBlur ?? 18) + "px");
    $("#brand-title").textContent = s.title || "StartPage";

    const wpLayer = $("#wallpaper-layer");
    const preset = WALLPAPER_PRESETS.find((p) => p.id === s.wallpaperPreset) || WALLPAPER_PRESETS[0];
    wpLayer.style.backgroundImage = preset.value;

    const searchEngineSelect = $("#search-engine");
    if (searchEngineSelect && s.searchEngine) {
      searchEngineSelect.value = s.searchEngine;
    }

    applyMenuCollapsed();
  }

  function applyMenuCollapsed() {
    const collapsed = Boolean(state.settings.menuCollapsed);
    const topBar = $(".top-bar");
    const btn = $("#toggle-menu-btn");
    if (topBar) topBar.classList.toggle("menu-collapsed", collapsed);
    if (btn) {
      btn.setAttribute("aria-expanded", String(!collapsed));
      btn.title = collapsed ? "Show controls" : "Hide controls";
    }
  }

  function updateSyncIndicator() {
    const dot = $("#sync-dot");
    if (!dot) return;
    const dirty =
      !state.lastSyncedAt ||
      new Date(state.updatedAt).getTime() > new Date(state.lastSyncedAt).getTime();
    dot.classList.toggle("hidden", !dirty);
  }

  // ==========================================================================
  // Render Tabs & Grid
  // ==========================================================================
  function renderTabs() {
    const list = $("#tabs-list");
    list.innerHTML = "";
    const activeTab = getActiveTab();
    const activeIdx = state.tabs.findIndex((t) => t.id === activeTab.id);

    state.tabs.forEach((tab) => {
      const btn = document.createElement("button");
      btn.className = "tab-btn" + (tab.id === activeTab.id ? " active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", tab.id === activeTab.id ? "true" : "false");
      btn.textContent = tab.name;
      btn.draggable = state.tabs.length > 1;
      btn.title = state.tabs.length > 1 ? "Click to switch · Drag to reorder" : tab.name;

      btn.addEventListener("click", () => {
        state.activeTabId = tab.id;
        saveState(false);
        renderAll();
      });

      btn.addEventListener("dragstart", (e) => {
        draggedTabId = tab.id;
        btn.classList.add("tab-dragging");
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", tab.id);
        }
      });

      btn.addEventListener("dragend", () => {
        draggedTabId = null;
        btn.classList.remove("tab-dragging");
        document.querySelectorAll(".tab-drop-target").forEach((el) => el.classList.remove("tab-drop-target"));
      });

      btn.addEventListener("dragover", (e) => {
        if (!draggedTabId || draggedTabId === tab.id) return;
        e.preventDefault();
        btn.classList.add("tab-drop-target");
      });

      btn.addEventListener("dragleave", () => {
        btn.classList.remove("tab-drop-target");
      });

      btn.addEventListener("drop", (e) => {
        if (!draggedTabId || draggedTabId === tab.id) return;
        e.preventDefault();
        btn.classList.remove("tab-drop-target");
        const fromIdx = state.tabs.findIndex((t) => t.id === draggedTabId);
        const origTargetIdx = state.tabs.findIndex((t) => t.id === tab.id);
        draggedTabId = null;
        if (fromIdx === -1 || origTargetIdx === -1) return;
        const [moved] = state.tabs.splice(fromIdx, 1);
        const newTargetIdx = state.tabs.findIndex((t) => t.id === tab.id);
        const insertIdx = fromIdx < origTargetIdx ? newTargetIdx + 1 : newTargetIdx;
        state.tabs.splice(insertIdx, 0, moved);
        saveState();
        renderTabs();
      });

      list.appendChild(btn);
    });

    $("#active-tab-name-display").textContent = activeTab.name;
    $("#tab-columns-range").value = String(activeTab.columns || 3);
    $("#tab-columns-value").textContent = String(activeTab.columns || 3);
    $("#delete-tab-btn").disabled = state.tabs.length <= 1;
    const moveLeftBtn = $("#move-tab-left-btn");
    const moveRightBtn = $("#move-tab-right-btn");
    if (moveLeftBtn) moveLeftBtn.disabled = activeIdx <= 0;
    if (moveRightBtn) moveRightBtn.disabled = activeIdx === -1 || activeIdx >= state.tabs.length - 1;
  }

  function renderGrid() {
    const grid = $("#dashboard-grid");
    const tab = getActiveTab();
    const colCount = Math.max(1, Math.min(6, Number(tab.columns) || 3));
    document.documentElement.style.setProperty("--grid-columns", String(colCount));
    grid.innerHTML = "";

    const spannedWidgets = [];
    const columnWidgets = [];
    tab.widgets.forEach((widget) => {
      const span =
        widget.type === "embed" || widget.type === "stockchart"
          ? Math.max(1, Math.min(colCount, Number(widget.config.colSpan) || 1))
          : 1;
      if (span > 1) {
        spannedWidgets.push({ widget, span });
      } else {
        columnWidgets.push(widget);
      }
    });

    spannedWidgets.forEach(({ widget, span }) => {
      const idx = tab.widgets.indexOf(widget);
      const card = buildWidgetCard(widget, tab, idx);
      card.classList.add("embed-spanned");
      card.style.gridColumn = `span ${span}`;
      grid.appendChild(card);
    });

    const columns = [];
    for (let c = 0; c < colCount; c++) {
      const colEl = document.createElement("div");
      colEl.className = "grid-column";
      colEl.dataset.column = String(c);

      colEl.addEventListener("dragover", (e) => {
        if (!editMode) return;
        e.preventDefault();
        colEl.classList.add("drag-over");
      });
      colEl.addEventListener("dragleave", () => {
        colEl.classList.remove("drag-over");
      });
      colEl.addEventListener("drop", (e) => {
        e.preventDefault();
        colEl.classList.remove("drag-over");
        if (!editMode || !draggedWidgetId) return;
        moveWidgetToLocation(draggedWidgetId, c, null);
        draggedWidgetId = null;
      });

      columns.push(colEl);
      grid.appendChild(colEl);
    }

    columnWidgets.forEach((widget) => {
      const targetCol = Math.min(Math.max(0, widget.column || 0), colCount - 1);
      const idx = tab.widgets.indexOf(widget);
      const card = buildWidgetCard(widget, tab, idx);
      columns[targetCol].appendChild(card);
    });

    if (editMode) {
      columns.forEach((colEl, idx) => {
        if (colEl.children.length === 0) {
          const hint = document.createElement("div");
          hint.className = "column-drop-hint";
          hint.textContent = `Column ${idx + 1} — Drag widgets here`;
          colEl.appendChild(hint);
        }
      });
    }
  }

  function moveWidgetToLocation(widgetId, newCol, targetWidgetId = null) {
    const tab = getActiveTab();
    const fromIdx = tab.widgets.findIndex((item) => item.id === widgetId);
    if (fromIdx === -1) return;
    const [moved] = tab.widgets.splice(fromIdx, 1);
    moved.column = newCol;

    if (targetWidgetId) {
      const targetIdx = tab.widgets.findIndex((item) => item.id === targetWidgetId);
      if (targetIdx !== -1) {
        tab.widgets.splice(targetIdx, 0, moved);
      } else {
        tab.widgets.push(moved);
      }
    } else {
      tab.widgets.push(moved);
    }

    saveState();
    renderGrid();
  }

  function buildWidgetCard(widget, tab, widgetIndex = 0) {
    const card = document.createElement("section");
    card.className = "widget-card glass-surface" + (widget.collapsed ? " collapsed" : "");
    card.dataset.widgetId = widget.id;
    const explicitColor = widget.color;
    const resolvedColor =
      explicitColor === "none"
        ? "none"
        : explicitColor && explicitColor !== "auto"
          ? explicitColor
          : AUTO_WIDGET_COLOR_CYCLE[Math.max(0, widgetIndex) % AUTO_WIDGET_COLOR_CYCLE.length];
    card.dataset.color = resolvedColor;
    card.draggable = editMode;

    card.addEventListener("dragstart", (e) => {
      if (!editMode || draggedBookmark) return;
      draggedWidgetId = widget.id;
      card.classList.add("dragging");
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", widget.id);
      }
    });
    card.addEventListener("dragend", () => {
      card.classList.remove("dragging");
      draggedWidgetId = null;
      document.querySelectorAll(".widget-insert-before, .drag-over").forEach((el) => {
        el.classList.remove("widget-insert-before", "drag-over");
      });
    });

    card.addEventListener("dragover", (e) => {
      if (!editMode || !draggedWidgetId || draggedWidgetId === widget.id) return;
      e.preventDefault();
      e.stopPropagation();
      card.classList.add("widget-insert-before");
    });
    card.addEventListener("dragleave", () => {
      card.classList.remove("widget-insert-before");
    });
    card.addEventListener("drop", (e) => {
      if (!editMode || !draggedWidgetId || draggedWidgetId === widget.id) return;
      e.preventDefault();
      e.stopPropagation();
      card.classList.remove("widget-insert-before");
      const targetCol = Math.min(Math.max(0, widget.column || 0), (tab.columns || 3) - 1);
      const sourceId = draggedWidgetId;
      draggedWidgetId = null;
      moveWidgetToLocation(sourceId, targetCol, widget.id);
    });

    const header = document.createElement("div");
    header.className = "widget-header";

    const titleWrap = document.createElement("div");
    titleWrap.className = "widget-title-wrap";
    titleWrap.title = "Click to collapse or expand";
    titleWrap.innerHTML = `<span class="widget-drag-grip edit-only" title="Drag widget to new location">⋮⋮</span><span class="widget-icon">${escapeHtml(widget.icon || "✦")}</span><h3 class="widget-title">${escapeHtml(widget.title)}</h3>`;

    const actions = document.createElement("div");
    actions.className = "widget-actions";

    const collapseBtn = document.createElement("button");
    collapseBtn.className = "icon-btn tiny collapse-btn";
    collapseBtn.title = widget.collapsed ? "Expand widget" : "Collapse widget";
    collapseBtn.setAttribute("aria-expanded", String(!widget.collapsed));
    collapseBtn.innerHTML = ICONS.chevron;

    const toggleCollapse = () => {
      widget.collapsed = !widget.collapsed;
      saveState();
      card.classList.toggle("collapsed", widget.collapsed);
      collapseBtn.title = widget.collapsed ? "Expand widget" : "Collapse widget";
      collapseBtn.setAttribute("aria-expanded", String(!widget.collapsed));
    };

    collapseBtn.addEventListener("click", toggleCollapse);
    titleWrap.addEventListener("click", (e) => {
      if (e.target.closest(".widget-drag-grip")) return;
      toggleCollapse();
    });
    actions.appendChild(collapseBtn);

    if (widget.type === "bookmarks") {
      const addLinkBtn = document.createElement("button");
      addLinkBtn.className = "icon-btn tiny";
      addLinkBtn.title = "Add favorite link";
      addLinkBtn.setAttribute("aria-label", "Add favorite link");
      addLinkBtn.innerHTML = ICONS.plus;
      addLinkBtn.addEventListener("click", () => openBookmarkModal(widget.id));
      actions.appendChild(addLinkBtn);
    }

    if (widget.type === "weather" || widget.type === "sun" || widget.type === "stocks" || widget.type === "stockchart" || widget.type === "news" || widget.type === "urlstatus") {
      const refreshBtn = document.createElement("button");
      refreshBtn.className = "icon-btn tiny";
      refreshBtn.title = "Refresh";
      refreshBtn.setAttribute("aria-label", "Refresh");
      refreshBtn.innerHTML = ICONS.refresh;
      refreshBtn.addEventListener("click", () => {
        delete runtimeCache[widget.id];
        delete runtimeCache["sun_" + widget.id];
        delete runtimeCache["urlstatus_" + widget.id];
        Object.keys(runtimeCache).forEach((k) => {
          if (k.startsWith("weather_" + widget.id + "_")) delete runtimeCache[k];
        });
        if (widget.type === "stocks" && Array.isArray(widget.config.symbols)) {
          widget.config.symbols.forEach((s) => delete runtimeCache["quote_" + s.symbol]);
        }
        if (widget.type === "stockchart") {
          const activeSym = (widget.config.activeSymbol || widget.config.symbol || "").toUpperCase();
          Object.keys(runtimeCache).forEach((k) => {
            if (k.startsWith("stockchart_" + activeSym + "_") || k.startsWith("stockchart_")) {
              delete runtimeCache[k];
            }
          });
        }
        if (widget.type === "news") {
          Object.keys(runtimeCache).forEach((k) => {
            if (k.startsWith("news_")) delete runtimeCache[k];
          });
        }
        saveCache();
        renderGrid();
      });
      actions.appendChild(refreshBtn);
    }

    if (widget.type === "embed" && widget.config.url) {
      const openTabBtn = document.createElement("a");
      openTabBtn.className = "icon-btn tiny";
      openTabBtn.title = "Open in New Tab";
      openTabBtn.setAttribute("aria-label", "Open in New Tab");
      openTabBtn.href = sanitizeUrl(widget.config.url);
      openTabBtn.target = "_blank";
      openTabBtn.rel = "noopener noreferrer";
      openTabBtn.innerHTML = ICONS.external;
      openTabBtn.style.textDecoration = "none";
      actions.appendChild(openTabBtn);
    }

    const cfgBtn = document.createElement("button");
    cfgBtn.className = "icon-btn tiny";
    cfgBtn.title = "Widget settings";
    cfgBtn.setAttribute("aria-label", "Widget settings");
    cfgBtn.innerHTML = ICONS.more;
    cfgBtn.addEventListener("click", () => openWidgetSettingsModal(widget.id));

    const delBtn = document.createElement("button");
    delBtn.className = "icon-btn tiny edit-only";
    delBtn.title = "Remove widget";
    delBtn.setAttribute("aria-label", "Remove widget");
    delBtn.innerHTML = ICONS.close;
    delBtn.addEventListener("click", () => {
      if (!confirm(`Delete widget "${widget.title}"?`)) return;
      tab.widgets = tab.widgets.filter((w) => w.id !== widget.id);
      saveState();
      renderGrid();
    });

    actions.append(cfgBtn, delBtn);
    header.append(titleWrap, actions);
    card.appendChild(header);

    const body = document.createElement("div");
    body.className = "widget-body";
    card.appendChild(body);

    switch (widget.type) {
      case "bookmarks":
        renderBookmarksWidget(widget, body);
        break;
      case "weather":
        renderWeatherWidget(widget, body);
        break;
      case "sun":
        renderSunWidget(widget, body);
        break;
      case "stocks":
        renderStocksWidget(widget, body);
        break;
      case "stockchart":
        renderStockChartWidget(widget, body);
        break;
      case "news":
        renderNewsWidget(widget, body);
        break;
      case "clock":
        renderClockWidget(widget, body);
        break;
      case "notes":
        renderNotesWidget(widget, body);
        break;
      case "embed":
        renderEmbedWidget(widget, body);
        break;
      case "urlstatus":
        renderUrlStatusWidget(widget, body);
        break;
      default:
        body.innerHTML = `<div class="widget-status">Unknown widget type</div>`;
    }

    return card;
  }

  // ==========================================================================
  // Widget: Bookmarks / Favorites
  // ==========================================================================
  function getBookmarkSections(widget) {
    if (Array.isArray(widget.config.sections) && widget.config.sections.length > 0) {
      return widget.config.sections;
    }
    const sec = {
      id: uid("sec"),
      name: "General",
      items: Array.isArray(widget.config.items) ? widget.config.items : [],
    };
    widget.config.sections = [sec];
    widget.config.activeSectionId = sec.id;
    return widget.config.sections;
  }

  function getActiveBookmarkSection(widget) {
    const sections = getBookmarkSections(widget);
    const active = sections.find((s) => s.id === widget.config.activeSectionId) || sections[0];
    widget.config.activeSectionId = active.id;
    active.items = Array.isArray(active.items) ? active.items : [];
    widget.config.items = active.items;
    return active;
  }

  let draggedBookmarkSection = null;

  function moveBookmarkBetweenGroups(fromWidgetId, bookmarkId, toWidgetId, targetBookmarkId = null) {
    const tab = getActiveTab();
    const fromWidget = tab.widgets.find((w) => w.id === fromWidgetId && w.type === "bookmarks");
    const toWidget = tab.widgets.find((w) => w.id === toWidgetId && w.type === "bookmarks");
    if (!fromWidget || !toWidget) return;

    const fromSec = getActiveBookmarkSection(fromWidget);
    const toSec = getActiveBookmarkSection(toWidget);
    const fromItems = fromSec.items;
    const idx = fromItems.findIndex((b) => b.id === bookmarkId);
    if (idx === -1) return;

    const [moved] = fromItems.splice(idx, 1);

    if (targetBookmarkId) {
      const targetIdx = toSec.items.findIndex((b) => b.id === targetBookmarkId);
      if (targetIdx !== -1) {
        toSec.items.splice(targetIdx, 0, moved);
      } else {
        toSec.items.push(moved);
      }
    } else {
      toSec.items.push(moved);
    }

    saveState();
    renderGrid();
  }

  function renderBookmarksWidget(widget, container) {
    container.innerHTML = "";
    const sections = getBookmarkSections(widget);
    const activeSec = getActiveBookmarkSection(widget);

    if (sections.length > 1) {
      const bar = document.createElement("div");
      bar.className = "news-topics-bar";
      bar.style.marginBottom = "10px";
      sections.forEach((sec) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "topic-chip" + (sec.id === activeSec.id ? " active" : "");
        chip.textContent = sec.name || "Untitled";
        chip.draggable = true;
        chip.title = "Click to view · Drag to reorder";

        chip.addEventListener("click", () => {
          widget.config.activeSectionId = sec.id;
          widget.config.items = sec.items || [];
          saveState();
          renderBookmarksWidget(widget, container);
        });

        chip.addEventListener("dragstart", (e) => {
          e.stopPropagation();
          draggedBookmarkSection = { widgetId: widget.id, secId: sec.id };
          chip.classList.add("tab-dragging");
          if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("text/plain", sec.id);
          }
        });

        chip.addEventListener("dragend", () => {
          draggedBookmarkSection = null;
          chip.classList.remove("tab-dragging");
          bar.querySelectorAll(".tab-drop-target").forEach((el) => el.classList.remove("tab-drop-target"));
        });

        chip.addEventListener("dragover", (e) => {
          if (!draggedBookmarkSection || draggedBookmarkSection.widgetId !== widget.id || draggedBookmarkSection.secId === sec.id) return;
          e.preventDefault();
          e.stopPropagation();
          chip.classList.add("tab-drop-target");
        });

        chip.addEventListener("dragleave", () => {
          chip.classList.remove("tab-drop-target");
        });

        chip.addEventListener("drop", (e) => {
          if (!draggedBookmarkSection || draggedBookmarkSection.widgetId !== widget.id || draggedBookmarkSection.secId === sec.id) return;
          e.preventDefault();
          e.stopPropagation();
          chip.classList.remove("tab-drop-target");
          const fromIdx = sections.findIndex((s) => s.id === draggedBookmarkSection.secId);
          const origTargetIdx = sections.findIndex((s) => s.id === sec.id);
          draggedBookmarkSection = null;
          if (fromIdx === -1 || origTargetIdx === -1) return;
          const [moved] = sections.splice(fromIdx, 1);
          const newTargetIdx = sections.findIndex((s) => s.id === sec.id);
          const insertIdx = fromIdx < origTargetIdx ? newTargetIdx + 1 : newTargetIdx;
          sections.splice(insertIdx, 0, moved);
          saveState();
          renderBookmarksWidget(widget, container);
        });

        bar.appendChild(chip);
      });
      container.appendChild(bar);
    }

    const items = activeSec.items || [];
    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? items.filter(
          (b) =>
            b.name.toLowerCase().includes(q) ||
            b.url.toLowerCase().includes(q)
        )
      : items;

    const list = document.createElement("div");
    list.className = "bookmarks-list";

    // Allow dropping a favorite onto any Favorites Group (including empty ones)
    list.addEventListener("dragover", (e) => {
      if (!draggedBookmark) return;
      e.preventDefault();
      e.stopPropagation();
      list.classList.add("bm-drop-target");
    });
    list.addEventListener("dragleave", (e) => {
      if (!list.contains(e.relatedTarget)) {
        list.classList.remove("bm-drop-target");
      }
    });
    list.addEventListener("drop", (e) => {
      if (!draggedBookmark) return;
      e.preventDefault();
      e.stopPropagation();
      list.classList.remove("bm-drop-target");
      const { widgetId: fromId, bookmarkId } = draggedBookmark;
      draggedBookmark = null;
      moveBookmarkBetweenGroups(fromId, bookmarkId, widget.id, null);
    });

    if (filtered.length === 0) {
      const empty = document.createElement("div");
      empty.className = "widget-status";
      empty.textContent = q
        ? "No matching favorites."
        : "No favorites yet. Click ＋ to add or drag a favorite here.";
      list.appendChild(empty);
      container.appendChild(list);
      return;
    }

    filtered.forEach((bm) => {
      const row = document.createElement("div");
      row.className = "bookmark-item";
      row.draggable = true;

      row.addEventListener("dragstart", (e) => {
        e.stopPropagation();
        draggedBookmark = { widgetId: widget.id, bookmarkId: bm.id };
        row.classList.add("bm-dragging");
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", bm.id);
        }
      });

      row.addEventListener("dragend", () => {
        row.classList.remove("bm-dragging");
        draggedBookmark = null;
        document.querySelectorAll(".bm-drop-target, .bm-insert-before").forEach((el) => {
          el.classList.remove("bm-drop-target", "bm-insert-before");
        });
      });

      row.addEventListener("dragover", (e) => {
        if (!draggedBookmark || draggedBookmark.bookmarkId === bm.id) return;
        e.preventDefault();
        e.stopPropagation();
        row.classList.add("bm-insert-before");
      });

      row.addEventListener("dragleave", () => {
        row.classList.remove("bm-insert-before");
      });

      row.addEventListener("drop", (e) => {
        if (!draggedBookmark || draggedBookmark.bookmarkId === bm.id) return;
        e.preventDefault();
        e.stopPropagation();
        row.classList.remove("bm-insert-before");
        list.classList.remove("bm-drop-target");
        const { widgetId: fromId, bookmarkId } = draggedBookmark;
        draggedBookmark = null;
        moveBookmarkBetweenGroups(fromId, bookmarkId, widget.id, bm.id);
      });

      const handle = document.createElement("span");
      handle.className = "bm-drag-handle";
      handle.title = "Drag to reorder or move to another group";
      handle.textContent = "⋮⋮";

      const cleanHref = sanitizeUrl(bm.url);
      const isFileLink = /^file:\/\//i.test(cleanHref);
      const link = document.createElement("a");
      link.className = "bookmark-link";
      link.draggable = false;
      link.href = resolveBookmarkHref(cleanHref);
      if (isFileLink) {
        link.dataset.fileHref = cleanHref;
        link.addEventListener("click", (e) => {
          if (localServerInfo) {
            link.href = resolveBookmarkHref(cleanHref);
          } else if (window.location.protocol !== "file:") {
            e.preventDefault();
            showToast("Local server not detected — open StartPage via http://127.0.0.1:8088 to open file:// links.");
          }
        });
      }
      if (widget.config.openInNewTab !== false) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }

      const domain = getDomain(cleanHref);
      let iconEl;
      if (isFileLink) {
        iconEl = document.createElement("span");
        iconEl.className = "bookmark-fallback-icon";
        iconEl.textContent = "📄";
      } else {
        const img = document.createElement("img");
        img.className = "bookmark-favicon";
        img.alt = "";
        img.loading = "lazy";
        img.draggable = false;
        img.src = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`;
        img.addEventListener("error", () => {
          const fallback = document.createElement("span");
          fallback.className = "bookmark-fallback-icon";
          fallback.textContent = (bm.name || domain || "?").charAt(0).toUpperCase();
          img.replaceWith(fallback);
        });
        iconEl = img;
      }

      const meta = document.createElement("div");
      meta.className = "bookmark-meta";
      meta.innerHTML = `<span class="bookmark-name">${escapeHtml(bm.name)}</span><span class="bookmark-url">${escapeHtml(domain)}</span>`;

      link.append(iconEl, meta);
      row.append(handle, link);

      const controls = document.createElement("div");
      controls.className = "bookmark-item-controls edit-only";

      const editBtn = document.createElement("button");
      editBtn.className = "icon-btn tiny";
      editBtn.title = "Edit favorite";
      editBtn.setAttribute("aria-label", "Edit favorite");
      editBtn.innerHTML = ICONS.edit;
      editBtn.addEventListener("click", () => openBookmarkModal(widget.id, bm.id));

      const delBtn = document.createElement("button");
      delBtn.className = "icon-btn tiny";
      delBtn.title = "Delete favorite";
      delBtn.setAttribute("aria-label", "Delete favorite");
      delBtn.innerHTML = ICONS.close;
      delBtn.addEventListener("click", () => {
        activeSec.items = activeSec.items.filter((x) => x.id !== bm.id);
        widget.config.items = activeSec.items;
        saveState();
        renderGrid();
      });

      controls.append(editBtn, delBtn);
      row.appendChild(controls);
      list.appendChild(row);
    });

    container.appendChild(list);
  }

  // ==========================================================================
  // Widget: Local Weather (Open-Meteo, no API key required)
  // ==========================================================================
  function weatherCodeInfo(code) {
    const map = {
      0: ["☀️", "Clear sky"],
      1: ["🌤", "Mainly clear"],
      2: ["⛅", "Partly cloudy"],
      3: ["☁️", "Overcast"],
      45: ["🌫", "Foggy"],
      48: ["🌫", "Rime fog"],
      51: ["🌦", "Light drizzle"],
      53: ["🌦", "Drizzle"],
      55: ["🌧", "Heavy drizzle"],
      61: ["🌧", "Light rain"],
      63: ["🌧", "Rain"],
      65: ["⛈", "Heavy rain"],
      71: ["🌨", "Light snow"],
      73: ["🌨", "Snow"],
      75: ["❄️", "Heavy snow"],
      80: ["🌦", "Rain showers"],
      95: ["⛈", "Thunderstorm"],
    };
    return map[code] || ["🌡", "Weather"];
  }

  function getWeatherLocations(widget) {
    if (Array.isArray(widget.config.locations) && widget.config.locations.length > 0) {
      return widget.config.locations;
    }
    const loc = {
      id: uid("loc"),
      city: widget.config.city || "",
      lat: widget.config.lat ?? null,
      lon: widget.config.lon ?? null,
    };
    widget.config.locations = [loc];
    widget.config.activeLocationId = loc.id;
    return widget.config.locations;
  }

  let draggedWeatherLoc = null;

  function renderWeatherWidget(widget, container) {
    const locations = getWeatherLocations(widget);
    let activeLoc = locations.find((l) => l.id === widget.config.activeLocationId) || locations[0];
    widget.config.activeLocationId = activeLoc.id;

    if (locations.length > 1) {
      const bar = document.createElement("div");
      bar.className = "news-topics-bar";
      bar.style.marginBottom = "10px";
      locations.forEach((loc) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "topic-chip" + (loc.id === activeLoc.id ? " active" : "");
        chip.textContent = loc.city || "Current Location";
        chip.draggable = true;
        chip.title = "Click to view · Drag to reorder";

        chip.addEventListener("click", () => {
          widget.config.activeLocationId = loc.id;
          saveState();
          container.innerHTML = "";
          renderWeatherWidget(widget, container);
        });

        chip.addEventListener("dragstart", (e) => {
          e.stopPropagation();
          draggedWeatherLoc = { widgetId: widget.id, locId: loc.id };
          chip.classList.add("tab-dragging");
          if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("text/plain", loc.id);
          }
        });

        chip.addEventListener("dragend", () => {
          draggedWeatherLoc = null;
          chip.classList.remove("tab-dragging");
          bar.querySelectorAll(".tab-drop-target").forEach((el) => el.classList.remove("tab-drop-target"));
        });

        chip.addEventListener("dragover", (e) => {
          if (!draggedWeatherLoc || draggedWeatherLoc.widgetId !== widget.id || draggedWeatherLoc.locId === loc.id) return;
          e.preventDefault();
          e.stopPropagation();
          chip.classList.add("tab-drop-target");
        });

        chip.addEventListener("dragleave", () => {
          chip.classList.remove("tab-drop-target");
        });

        chip.addEventListener("drop", (e) => {
          if (!draggedWeatherLoc || draggedWeatherLoc.widgetId !== widget.id || draggedWeatherLoc.locId === loc.id) return;
          e.preventDefault();
          e.stopPropagation();
          chip.classList.remove("tab-drop-target");
          const fromIdx = locations.findIndex((l) => l.id === draggedWeatherLoc.locId);
          const origTargetIdx = locations.findIndex((l) => l.id === loc.id);
          draggedWeatherLoc = null;
          if (fromIdx === -1 || origTargetIdx === -1) return;
          const [moved] = locations.splice(fromIdx, 1);
          const newTargetIdx = locations.findIndex((l) => l.id === loc.id);
          const insertIdx = fromIdx < origTargetIdx ? newTargetIdx + 1 : newTargetIdx;
          locations.splice(insertIdx, 0, moved);
          saveState();
          container.innerHTML = "";
          renderWeatherWidget(widget, container);
        });

        bar.appendChild(chip);
      });
      container.appendChild(bar);
    }

    const contentEl = document.createElement("div");
    container.appendChild(contentEl);

    const cacheKey = `weather_${widget.id}_${activeLoc.id}`;
    const cached = runtimeCache[cacheKey];
    const isFresh = cached && cached.data && cached.data.hourly && Date.now() - cached.ts < 15 * 60 * 1000;

    if (isFresh) {
      drawWeatherData(widget, contentEl, cached.data, cached.ts);
      return;
    }

    contentEl.innerHTML = `<div class="widget-status">Loading ${escapeHtml(activeLoc.city || "local")} weather…</div>`;

    const fetchByCoords = (lat, lon, cityLabel) => {
      const unit = widget.config.unit === "C" ? "celsius" : "fahrenheit";
      const windUnit = widget.config.unit === "C" ? "kmh" : "mph";
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min&temperature_unit=${unit}&wind_speed_unit=${windUnit}&timezone=auto&forecast_days=4`;

      fetch(url)
        .then((r) => r.json())
        .then((data) => {
          const payload = { ...data, cityLabel: cityLabel || "Local Weather" };
          const ts = Date.now();
          runtimeCache[cacheKey] = { ts, data: payload };
          saveCache();
          if (document.body.contains(contentEl)) {
            drawWeatherData(widget, contentEl, payload, ts);
          }
        })
        .catch(() => {
          if (document.body.contains(contentEl)) {
            contentEl.innerHTML = `<div class="widget-status">Unable to fetch weather. Check internet or set a city in ⋯ settings.</div>`;
          }
        });
    };

    if (activeLoc.lat != null && activeLoc.lon != null) {
      fetchByCoords(activeLoc.lat, activeLoc.lon, activeLoc.city);
    } else if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          fetchByCoords(pos.coords.latitude.toFixed(4), pos.coords.longitude.toFixed(4), "Current Location");
        },
        () => {
          // Fallback to New York if location permission declined
          fetchByCoords(40.7128, -74.006, "New York (Set city in ⋯)");
        },
        { timeout: 6000 }
      );
    } else {
      fetchByCoords(40.7128, -74.006, "New York (Set city in ⋯)");
    }
  }

  function parseOpenMeteoEpochMs(isoStr, utcOffsetSeconds = 0) {
    const [datePart, timePart = "00:00"] = String(isoStr).split("T");
    const [y, m, d] = datePart.split("-").map(Number);
    const [hh, mm] = timePart.split(":").map(Number);
    return Date.UTC(y, (m || 1) - 1, d || 1, hh || 0, mm || 0) - (Number(utcOffsetSeconds) || 0) * 1000;
  }

  function formatOpenMeteoTime(isoStr, includeMinutes = true) {
    const [datePart, timePart = "00:00"] = String(isoStr).split("T");
    const [y, m, d] = datePart.split("-").map(Number);
    const [hh, mm] = timePart.split(":").map(Number);
    const utcDt = new Date(Date.UTC(y, (m || 1) - 1, d || 1, hh || 0, mm || 0));
    return utcDt.toLocaleTimeString([], {
      timeZone: "UTC",
      hour: "numeric",
      ...(includeMinutes ? { minute: "2-digit" } : {}),
    });
  }

  function drawWeatherData(widget, container, data, updatedTs = null) {
    const cur = data.current || {};
    const daily = data.daily || {};
    const unitSymbol = widget.config.unit === "C" ? "°C" : "°F";
    const windSymbol = widget.config.unit === "C" ? "km/h" : "mph";
    const [emoji, desc] = weatherCodeInfo(cur.weather_code);

    let forecastHtml = "";
    if (daily.time && daily.time.length >= 4) {
      for (let i = 1; i <= 3; i++) {
        const d = new Date(daily.time[i] + "T12:00:00");
        const dayName = d.toLocaleDateString(undefined, { weekday: "short" });
        const [dEmoji] = weatherCodeInfo(daily.weather_code[i]);
        const hi = Math.round(daily.temperature_2m_max[i]);
        const lo = Math.round(daily.temperature_2m_min[i]);
        forecastHtml += `
          <div class="forecast-day">
            <span class="day-name">${escapeHtml(dayName)}</span>
            <span>${dEmoji}</span>
            <span><strong>${hi}°</strong> / ${lo}°</span>
          </div>`;
      }
    }

    let hourlyHtml = "";
    const hourly = data.hourly || {};
    const utcOffsetSec = data.utc_offset_seconds || 0;
    if (hourly.time && hourly.time.length) {
      const nowMs = Date.now();
      let startIdx = hourly.time.findIndex((t) => parseOpenMeteoEpochMs(t, utcOffsetSec) >= nowMs - 30 * 60 * 1000);
      if (startIdx < 0) startIdx = 0;
      const endIdx = Math.min(startIdx + 12, hourly.time.length);
      for (let i = startIdx; i < endIdx; i++) {
        const hourLabel = i === startIdx
          ? "Now"
          : formatOpenMeteoTime(hourly.time[i], false);
        const [hEmoji] = weatherCodeInfo(hourly.weather_code[i]);
        const hTemp = Math.round(hourly.temperature_2m[i]);
        const pop = hourly.precipitation_probability ? hourly.precipitation_probability[i] : 0;
        hourlyHtml += `
          <div class="forecast-hour">
            <span class="hour-label">${escapeHtml(hourLabel)}</span>
            <span>${hEmoji}</span>
            <strong>${hTemp}°</strong>
            <span class="hour-pop">${pop > 0 ? "💧" + pop + "%" : ""}</span>
          </div>`;
      }
    }

    const updatedStr = updatedTs
      ? new Date(updatedTs).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      : "";

    container.innerHTML = `
      <div class="weather-main">
        <div class="weather-temp-wrap">
          <span class="weather-emoji">${emoji}</span>
          <div>
            <div class="weather-temp">${Math.round(cur.temperature_2m ?? 0)}${unitSymbol}</div>
            <div class="weather-desc">${escapeHtml(desc)} · ${escapeHtml(data.cityLabel || "Local")}</div>
          </div>
        </div>
        <div class="weather-stats">
          <div>Humidity: ${cur.relative_humidity_2m ?? "—"}%</div>
          <div>Wind: ${Math.round(cur.wind_speed_10m ?? 0)} ${windSymbol}</div>
        </div>
      </div>
      <div class="weather-forecast">${forecastHtml}</div>
      ${hourlyHtml ? `<div class="weather-hourly-wrap"><div class="weather-section-label">Hourly</div><div class="weather-hourly">${hourlyHtml}</div></div>` : ""}
      <div class="form-hint" style="margin-top:8px;">
        ${updatedStr ? `Updated ${updatedStr} · ` : ""}Auto-updates every 15 min
      </div>
    `;
  }

  // ==========================================================================
  // Widget: Sun (Sunrise, Sunset & Daylight via Open-Meteo)
  // ==========================================================================
  function renderSunWidget(widget, container) {
    const cacheKey = "sun_" + widget.id;
    const cached = runtimeCache[cacheKey];
    const isFresh = cached && cached.data && cached.data.daily && Date.now() - cached.ts < 60 * 60 * 1000;

    if (isFresh) {
      drawSunData(container, cached.data);
      return;
    }

    container.innerHTML = `<div class="widget-status">Loading sunrise &amp; sunset…</div>`;

    const fetchSunByCoords = (lat, lon, cityLabel) => {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=sunrise,sunset,daylight_duration&timezone=auto&forecast_days=2`;
      fetch(url)
        .then((r) => r.json())
        .then((data) => {
          const payload = { ...data, cityLabel: cityLabel || "Local" };
          runtimeCache[cacheKey] = { ts: Date.now(), data: payload };
          saveCache();
          if (document.body.contains(container)) {
            drawSunData(container, payload);
          }
        })
        .catch(() => {
          if (document.body.contains(container)) {
            container.innerHTML = `<div class="widget-status">Unable to fetch sun times. Check internet or set a city in ⋯ settings.</div>`;
          }
        });
    };

    if (widget.config.lat != null && widget.config.lon != null) {
      fetchSunByCoords(widget.config.lat, widget.config.lon, widget.config.city);
    } else if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          fetchSunByCoords(pos.coords.latitude.toFixed(4), pos.coords.longitude.toFixed(4), "Current Location");
        },
        () => {
          fetchSunByCoords(40.7128, -74.006, "New York (Set city in ⋯)");
        },
        { timeout: 6000 }
      );
    } else {
      fetchSunByCoords(40.7128, -74.006, "New York (Set city in ⋯)");
    }
  }

  function computeSunStatus(daily, utcOffsetSeconds = 0, nowMs = Date.now()) {
    const sunriseStr = daily.sunrise && daily.sunrise[0];
    const sunsetStr = daily.sunset && daily.sunset[0];
    const nextSunriseStr = daily.sunrise && daily.sunrise[1];
    if (!sunriseStr || !sunsetStr) return { pct: 0, statusText: "" };

    const sunriseMs = parseOpenMeteoEpochMs(sunriseStr, utcOffsetSeconds);
    const sunsetMs = parseOpenMeteoEpochMs(sunsetStr, utcOffsetSeconds);
    const totalMs = sunsetMs - sunriseMs;
    const elapsedMs = nowMs - sunriseMs;
    const pct = totalMs > 0 ? Math.max(0, Math.min(100, (elapsedMs / totalMs) * 100)) : 0;

    let statusText = "";
    if (nowMs < sunriseMs) {
      const diffMin = Math.max(0, Math.round((sunriseMs - nowMs) / 60000));
      statusText = `Sunrise in ${Math.floor(diffMin / 60)}h ${diffMin % 60}m`;
    } else if (nowMs <= sunsetMs) {
      const diffMin = Math.max(0, Math.round((sunsetMs - nowMs) / 60000));
      statusText = `Sunset in ${Math.floor(diffMin / 60)}h ${diffMin % 60}m`;
    } else if (nextSunriseStr) {
      const nextSunriseMs = parseOpenMeteoEpochMs(nextSunriseStr, utcOffsetSeconds);
      const diffMin = Math.max(0, Math.round((nextSunriseMs - nowMs) / 60000));
      statusText = `Sunrise in ${Math.floor(diffMin / 60)}h ${diffMin % 60}m`;
    } else {
      statusText = "After sunset";
    }
    return { pct, statusText };
  }

  function drawSunData(container, data) {
    const daily = data.daily || {};
    const utcOffsetSec = data.utc_offset_seconds || 0;
    const sunriseStr = daily.sunrise && daily.sunrise[0];
    const sunsetStr = daily.sunset && daily.sunset[0];
    const daylightSec = daily.daylight_duration && daily.daylight_duration[0];

    if (!sunriseStr || !sunsetStr) {
      container.innerHTML = `<div class="widget-status">Sun data unavailable.</div>`;
      return;
    }

    const hrs = Math.floor((daylightSec || 0) / 3600);
    const mins = Math.round(((daylightSec || 0) % 3600) / 60);
    const daylightLabel = daylightSec ? `${hrs}h ${mins}m daylight` : "";

    const { pct, statusText } = computeSunStatus(daily, utcOffsetSec);

    container.innerHTML = `
      <div class="sun-grid">
        <div class="sun-card">
          <span class="sun-label">🌅 Sunrise</span>
          <strong class="sun-time">${escapeHtml(formatOpenMeteoTime(sunriseStr, true))}</strong>
        </div>
        <div class="sun-card">
          <span class="sun-label">🌇 Sunset</span>
          <strong class="sun-time">${escapeHtml(formatOpenMeteoTime(sunsetStr, true))}</strong>
        </div>
      </div>
      <div class="sun-progress-wrap">
        <div class="sun-progress-bar">
          <div class="sun-progress-fill" style="width:${pct.toFixed(1)}%"></div>
        </div>
        <div class="sun-meta">
          <span>${escapeHtml(daylightLabel)}</span>
          <span class="sun-status-text">${escapeHtml(statusText)}</span>
        </div>
      </div>
      <div class="form-hint">${escapeHtml(data.cityLabel || "Local")}</div>
    `;
  }

  // ==========================================================================
  // Widget: Stocks & Custom Tickers (AVGO, etc.)
  // ==========================================================================
  function renderStocksWidget(widget, container) {
    const symbols = widget.config.symbols || [];
    if (symbols.length === 0) {
      container.innerHTML = `<div class="widget-status">No symbols added. Click ⋯ to add AVGO or others.</div>`;
      return;
    }

    if (widget.config.mode === "tradingview") {
      const tvSymbols = symbols.map((s) => ({
        proName: s.symbol.includes("-USD") ? "COINBASE:" + s.symbol.replace("-USD", "USD") : s.symbol,
        title: s.label || s.symbol,
      }));
      const isDark =
        state.settings.theme === "dark" ||
        state.settings.theme === "grey" ||
        state.settings.theme === "vcf-dark" ||
        (state.settings.theme === "auto" && window.matchMedia("(prefers-color-scheme: dark)").matches);
      const tvConfig = encodeURIComponent(
        JSON.stringify({
          symbols: tvSymbols,
          colorTheme: isDark ? "dark" : "light",
          isTransparent: true,
          showSymbolLogo: true,
          locale: "en",
        })
      );
      container.innerHTML = `<iframe class="embed-frame" style="height: 290px;" src="https://s.tradingview.com/embed-widget/market-overview/?locale=en#${tvConfig}" loading="lazy"></iframe>
        <div class="form-hint">Tip: Switch to "Glass Cards" mode in ⋯ settings for native translucent rows.</div>`;
      return;
    }

    const list = document.createElement("div");
    list.className = "stocks-list";
    container.appendChild(list);

    const refreshMinutes = widget.config.refreshMinutes !== undefined ? Number(widget.config.refreshMinutes) : 15;
    const cacheMs = refreshMinutes > 0 ? refreshMinutes * 60 * 1000 : 24 * 60 * 60 * 1000;
    const apiKey = (state.settings.finnhubApiKey || "").trim();

    const footerEl = document.createElement("div");
    footerEl.className = "form-hint";
    footerEl.style.marginTop = "8px";
    footerEl.textContent = refreshMinutes > 0 ? `Auto-updates every ${refreshMinutes} min` : "Manual refresh";
    container.appendChild(footerEl);

    symbols.forEach((item) => {
      const row = document.createElement("a");
      row.className = "stock-row";
      row.href = `https://finance.yahoo.com/quote/${encodeURIComponent(item.symbol)}`;
      row.target = "_blank";
      row.rel = "noopener noreferrer";
      row.innerHTML = `
        <div>
          <div class="stock-symbol">${escapeHtml(item.symbol)}</div>
          <div class="stock-label">${escapeHtml(item.label || "Quote")}</div>
        </div>
        <div class="stock-price-wrap">
          <div class="stock-price">Loading…</div>
          <div class="stock-change"></div>
        </div>
      `;
      list.appendChild(row);

      fetchTickerQuote(item.symbol, apiKey, cacheMs).then((quote) => {
        if (!document.body.contains(row)) return;
        const priceEl = row.querySelector(".stock-price");
        const changeEl = row.querySelector(".stock-change");
        if (!quote) {
          priceEl.textContent = "Unavailable";
          changeEl.textContent = "Click to view ↗";
          return;
        }
        priceEl.textContent = "$" + Number(quote.price).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        const pct = Number(quote.changePct || 0);
        const sign = pct >= 0 ? "+" : "";
        changeEl.textContent = `${sign}${pct.toFixed(2)}%`;
        changeEl.classList.add(pct >= 0 ? "up" : "down");

        const cachedEntry = runtimeCache["quote_" + item.symbol];
        if (cachedEntry && cachedEntry.ts) {
          const timeStr = new Date(cachedEntry.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
          footerEl.textContent =
            refreshMinutes > 0
              ? `Updated ${timeStr} · Auto-updates every ${refreshMinutes} min`
              : `Updated ${timeStr} · Manual refresh`;
        }
      });
    });
  }

  async function fetchTickerQuote(symbol, finnhubKey, cacheMs = 15 * 60 * 1000) {
    const cacheKey = "quote_" + symbol;
    const cached = runtimeCache[cacheKey];
    if (cached && Date.now() - cached.ts < cacheMs) {
      return cached.data;
    }

    const saveQuote = (data) => {
      runtimeCache[cacheKey] = { ts: Date.now(), data };
      saveCache();
      return data;
    };

    try {
      // 1. Crypto via CoinGecko (free, no key needed)
      if (symbol.toUpperCase() === "BTC-USD" || symbol.toUpperCase() === "ETH-USD") {
        const id = symbol.toUpperCase().startsWith("BTC") ? "bitcoin" : "ethereum";
        const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${id}&vs_currencies=usd&include_24hr_change=true`);
        const json = await res.json();
        if (json[id]) {
          return saveQuote({ price: json[id].usd, changePct: json[id].usd_24h_change });
        }
      }

      // 2. Stocks via Finnhub (if user configured a free API key)
      if (finnhubKey) {
        const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${encodeURIComponent(finnhubKey)}`);
        const json = await res.json();
        if (json && json.c) {
          return saveQuote({ price: json.c, changePct: json.dp || 0 });
        }
      }

      // 3. Stocks via Yahoo Finance Chart API (no API key needed, CORS-proxied)
      const yahooUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=2d`;
      const proxyUrls = [
        `https://corsproxy.io/?${encodeURIComponent(yahooUrl)}`,
        `https://api.allorigins.win/raw?url=${encodeURIComponent(yahooUrl)}`,
      ];

      for (const pUrl of proxyUrls) {
        try {
          const res = await fetch(pUrl);
          if (!res.ok) continue;
          const json = await res.json();
          const meta = json?.chart?.result?.[0]?.meta;
          if (meta && typeof meta.regularMarketPrice === "number") {
            const price = meta.regularMarketPrice;
            const prevClose = meta.chartPreviousClose || meta.previousClose || price;
            const changePct = prevClose ? ((price - prevClose) / prevClose) * 100 : 0;
            return saveQuote({ price, changePct });
          }
        } catch (innerErr) {
          // Try next proxy
        }
      }
    } catch (e) {
      return cached ? cached.data : null;
    }
    return cached ? cached.data : null;
  }

  // ==========================================================================
  // Widget: Stock Detail & Chart (Apple Stocks Style)
  // ==========================================================================
  const STOCK_CHART_RANGES = {
    "1D": { range: "1d", interval: "5m" },
    "1W": { range: "5d", interval: "30m" },
    "1M": { range: "1mo", interval: "1d" },
    "3M": { range: "3mo", interval: "1d" },
    "6M": { range: "6mo", interval: "1d" },
    YTD: { range: "ytd", interval: "1d" },
    "1Y": { range: "1y", interval: "1d" },
    "5Y": { range: "5y", interval: "1wk" },
  };

  function formatCompactVolume(val) {
    const n = Number(val);
    if (!Number.isFinite(n) || n <= 0) return "—";
    if (n >= 1e12) return (n / 1e12).toFixed(2) + "T";
    if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
    if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
    if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
    return String(Math.round(n));
  }

  async function fetchStockChartDetail(symbol, rangeKey = "1D", cacheMs = 15 * 60 * 1000) {
    const sym = (symbol || "AVGO").trim().toUpperCase();
    const spec = STOCK_CHART_RANGES[rangeKey] || STOCK_CHART_RANGES["1D"];
    const cacheKey = `stockchart_${sym}_${rangeKey}`;
    const cached = runtimeCache[cacheKey];
    if (cached && Date.now() - cached.ts < cacheMs) {
      return { data: cached.data, ts: cached.ts };
    }

    const saveDetail = (json) => {
      const result = json?.chart?.result?.[0];
      if (!result || !result.meta) return null;
      const ts = Date.now();
      runtimeCache[cacheKey] = { ts, data: result };
      saveCache();
      return { data: result, ts };
    };

    try {
      if (localServerReady) await localServerReady;
      if (localServerInfo) {
        const res = await fetch(
          `/api/stock-detail?symbol=${encodeURIComponent(sym)}&range=${encodeURIComponent(spec.range)}&interval=${encodeURIComponent(spec.interval)}`,
          { cache: "no-store" }
        );
        if (res.ok) {
          const json = await res.json();
          const saved = saveDetail(json?.data);
          if (saved) return saved;
        }
      }

      const yahooUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=${spec.range}&interval=${spec.interval}&includePrePost=true`;
      const proxyUrls = [
        `https://corsproxy.io/?${encodeURIComponent(yahooUrl)}`,
        `https://api.allorigins.win/raw?url=${encodeURIComponent(yahooUrl)}`,
      ];
      for (const pUrl of proxyUrls) {
        try {
          const res = await fetch(pUrl);
          if (!res.ok) continue;
          const json = await res.json();
          const saved = saveDetail(json);
          if (saved) return saved;
        } catch (err) {
          // Try next proxy
        }
      }
    } catch (e) {
      // Fall back to stale cache if available
    }
    return cached ? { data: cached.data, ts: cached.ts } : { data: null, ts: null };
  }

  function getStockChartSymbols(widget) {
    if (Array.isArray(widget.config.symbols) && widget.config.symbols.length > 0) {
      return widget.config.symbols;
    }
    const sym = (widget.config.symbol || "AVGO").trim().toUpperCase();
    widget.config.symbols = [sym];
    widget.config.activeSymbol = sym;
    return widget.config.symbols;
  }

  let draggedStockSym = null;

  function renderStockChartWidget(widget, container) {
    container.innerHTML = "";
    const symbols = getStockChartSymbols(widget);
    let symbol = (widget.config.activeSymbol || widget.config.symbol || symbols[0] || "AVGO").trim().toUpperCase();
    if (!symbols.includes(symbol)) symbol = symbols[0];
    widget.config.activeSymbol = symbol;
    widget.config.symbol = symbol;

    if (symbols.length > 1) {
      const bar = document.createElement("div");
      bar.className = "news-topics-bar";
      bar.style.marginBottom = "10px";
      symbols.forEach((sym) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "topic-chip" + (sym === symbol ? " active" : "");
        chip.textContent = sym;
        chip.draggable = true;
        chip.title = "Click to view · Drag to reorder";

        chip.addEventListener("click", () => {
          widget.config.activeSymbol = sym;
          widget.config.symbol = sym;
          saveState();
          container.innerHTML = "";
          renderStockChartWidget(widget, container);
        });

        chip.addEventListener("dragstart", (e) => {
          e.stopPropagation();
          draggedStockSym = { widgetId: widget.id, sym };
          chip.classList.add("tab-dragging");
          if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("text/plain", sym);
          }
        });

        chip.addEventListener("dragend", () => {
          draggedStockSym = null;
          chip.classList.remove("tab-dragging");
          bar.querySelectorAll(".tab-drop-target").forEach((el) => el.classList.remove("tab-drop-target"));
        });

        chip.addEventListener("dragover", (e) => {
          if (!draggedStockSym || draggedStockSym.widgetId !== widget.id || draggedStockSym.sym === sym) return;
          e.preventDefault();
          e.stopPropagation();
          chip.classList.add("tab-drop-target");
        });

        chip.addEventListener("dragleave", () => {
          chip.classList.remove("tab-drop-target");
        });

        chip.addEventListener("drop", (e) => {
          if (!draggedStockSym || draggedStockSym.widgetId !== widget.id || draggedStockSym.sym === sym) return;
          e.preventDefault();
          e.stopPropagation();
          chip.classList.remove("tab-drop-target");
          const fromIdx = symbols.indexOf(draggedStockSym.sym);
          const origTargetIdx = symbols.indexOf(sym);
          draggedStockSym = null;
          if (fromIdx === -1 || origTargetIdx === -1) return;
          const [moved] = symbols.splice(fromIdx, 1);
          const newTargetIdx = symbols.indexOf(sym);
          const insertIdx = fromIdx < origTargetIdx ? newTargetIdx + 1 : newTargetIdx;
          symbols.splice(insertIdx, 0, moved);
          saveState();
          container.innerHTML = "";
          renderStockChartWidget(widget, container);
        });

        bar.appendChild(chip);
      });
      container.appendChild(bar);
    }

    const contentEl = document.createElement("div");
    container.appendChild(contentEl);

    const activeRange = STOCK_CHART_RANGES[widget.config.range] ? widget.config.range : "1D";
    const refreshMinutes = widget.config.refreshMinutes !== undefined ? Number(widget.config.refreshMinutes) : 15;
    const cacheMs = refreshMinutes > 0 ? refreshMinutes * 60 * 1000 : 24 * 60 * 60 * 1000;

    contentEl.innerHTML = `<div class="widget-status">Loading ${escapeHtml(symbol)} chart…</div>`;

    fetchStockChartDetail(symbol, activeRange, cacheMs).then(({ data, ts }) => {
      if (!document.body.contains(contentEl)) return;
      if (!data || !data.meta) {
        contentEl.innerHTML = `<div class="widget-status">Unable to load ${escapeHtml(symbol)} chart right now.</div>`;
        return;
      }

      const meta = data.meta;
      const timestamps = Array.isArray(data.timestamp) ? data.timestamp : [];
      const quote = data.indicators?.quote?.[0] || {};
      const closes = Array.isArray(quote.close) ? quote.close : [];
      const opens = Array.isArray(quote.open) ? quote.open : [];
      const highs = Array.isArray(quote.high) ? quote.high : [];
      const lows = Array.isArray(quote.low) ? quote.low : [];

      const points = [];
      for (let i = 0; i < Math.min(timestamps.length, closes.length); i++) {
        if (typeof closes[i] === "number" && Number.isFinite(closes[i])) {
          points.push({ t: timestamps[i] * 1000, v: closes[i] });
        }
      }

      const price = Number(meta.regularMarketPrice ?? (points.length ? points[points.length - 1].v : 0));
      const baseClose = Number(
        activeRange === "1D"
          ? (meta.chartPreviousClose ?? meta.previousClose ?? (points[0]?.v || price))
          : (points[0]?.v || meta.chartPreviousClose || price)
      );
      const pct = baseClose ? ((price - baseClose) / baseClose) * 100 : 0;
      const isUp = pct >= 0;
      const sign = isUp ? "+" : "";

      const extPrice =
        typeof meta.postMarketPrice === "number"
          ? meta.postMarketPrice
          : typeof meta.preMarketPrice === "number"
            ? meta.preMarketPrice
            : null;
      const extLabel = typeof meta.postMarketPrice === "number" ? "After Hours" : "Pre-Market";
      const extPct = extPrice && price ? ((extPrice - price) / price) * 100 : 0;
      const extUp = extPct >= 0;

      const dayOpen = opens.find((v) => typeof v === "number") ?? meta.regularMarketPrice;
      const validHighs = highs.filter((v) => typeof v === "number");
      const validLows = lows.filter((v) => typeof v === "number");
      const dayHigh = meta.regularMarketDayHigh ?? (validHighs.length ? Math.max(...validHighs) : null);
      const dayLow = meta.regularMarketDayLow ?? (validLows.length ? Math.min(...validLows) : null);

      const fmtPrice = (n) => (typeof n === "number" && Number.isFinite(n) ? n.toFixed(2) : "—");
      const exchange = [meta.fullExchangeName || meta.exchangeName, meta.currency].filter(Boolean).join(" · ");

      const rangeButtonsHtml = Object.keys(STOCK_CHART_RANGES)
        .map(
          (r) =>
            `<button type="button" class="stock-range-btn ${r === activeRange ? "active" : ""}" data-range="${r}">${r}</button>`
        )
        .join("");

      const stats = [
        ["Open", fmtPrice(dayOpen)],
        ["High", fmtPrice(dayHigh)],
        ["Low", fmtPrice(dayLow)],
        ["Vol", formatCompactVolume(meta.regularMarketVolume)],
        ["52W H", fmtPrice(meta.fiftyTwoWeekHigh)],
        ["52W L", fmtPrice(meta.fiftyTwoWeekLow)],
        ["Prev Close", fmtPrice(meta.chartPreviousClose ?? meta.previousClose)],
      ];
      const statsHtml = stats
        .map(
          ([k, v]) => `
            <div class="stock-stat-item">
              <span class="stock-stat-label">${k}</span>
              <span class="stock-stat-val">${v}</span>
            </div>`
        )
        .join("");

      const updatedStr = ts ? new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";

      contentEl.innerHTML = `
        <div class="stock-detail-header">
          <div>
            <div class="stock-detail-title-row">
              <span class="stock-detail-sym">${escapeHtml(meta.symbol || symbol)}</span>
              <span class="stock-detail-name">${escapeHtml(meta.shortName || meta.longName || "")}</span>
            </div>
            <div class="stock-detail-exchange">${escapeHtml(exchange)}</div>
          </div>
          <div class="stock-detail-quotes">
            <div class="stock-quote-block">
              <div class="stock-quote-main">
                <span class="stock-quote-price">$${fmtPrice(price)}</span>
                <span class="stock-quote-pct ${isUp ? "up" : "down"}">${sign}${pct.toFixed(2)}%</span>
              </div>
              <div class="stock-quote-sub">${activeRange === "1D" ? "Regular / Close" : activeRange + " Change"}</div>
            </div>
            ${
              extPrice
                ? `
            <div class="stock-quote-block">
              <div class="stock-quote-main">
                <span class="stock-quote-price">$${fmtPrice(extPrice)}</span>
                <span class="stock-quote-pct ${extUp ? "up" : "down"}">${extUp ? "+" : ""}${extPct.toFixed(2)}%</span>
              </div>
              <div class="stock-quote-sub">${extLabel}</div>
            </div>`
                : ""
            }
          </div>
        </div>
        <div class="stock-range-bar">${rangeButtonsHtml}</div>
        <div class="stock-chart-wrap">
          <div class="stock-chart-tooltip"></div>
        </div>
        <div class="stock-stats-grid">${statsHtml}</div>
        <div class="form-hint" style="margin-top:8px;">
          ${updatedStr ? `Updated ${updatedStr} · ` : ""}${refreshMinutes > 0 ? `Auto-updates every ${refreshMinutes} min` : "Manual refresh"}
        </div>
      `;

      contentEl.querySelectorAll(".stock-range-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          widget.config.range = btn.dataset.range;
          saveState();
          container.innerHTML = "";
          renderStockChartWidget(widget, container);
        });
      });

      const chartWrap = contentEl.querySelector(".stock-chart-wrap");
      const tooltipEl = contentEl.querySelector(".stock-chart-tooltip");
      drawStockAreaSvg(chartWrap, tooltipEl, points, baseClose, isUp, activeRange, widget.id);
    });
  }

  function drawStockAreaSvg(chartWrap, tooltipEl, points, baselineVal, isUp, activeRange, widgetId) {
    if (!points || points.length < 2) {
      const msg = document.createElement("div");
      msg.className = "widget-status";
      msg.textContent = "Not enough chart data for this timeframe.";
      chartWrap.appendChild(msg);
      return;
    }

    const W = 560;
    const H = 190;
    const padL = 4;
    const padR = 46;
    const padT = 10;
    const padB = 22;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const vals = points.map((p) => p.v);
    let minV = Math.min(...vals, baselineVal || vals[0]);
    let maxV = Math.max(...vals, baselineVal || vals[0]);
    if (maxV === minV) {
      maxV += 1;
      minV -= 1;
    }
    const padRange = (maxV - minV) * 0.08;
    minV -= padRange;
    maxV += padRange;

    const xFor = (i) => padL + (i / (points.length - 1)) * plotW;
    const yFor = (v) => padT + ((maxV - v) / (maxV - minV)) * plotH;

    const lineCoords = points.map((p, i) => `${xFor(i).toFixed(1)},${yFor(p.v).toFixed(1)}`);
    const linePath = "M " + lineCoords.join(" L ");
    const areaPath = `${linePath} L ${xFor(points.length - 1).toFixed(1)},${(padT + plotH).toFixed(1)} L ${xFor(0).toFixed(1)},${(padT + plotH).toFixed(1)} Z`;

    const strokeColor = isUp ? "var(--positive)" : "var(--negative)";
    const gradId = `scGrad_${widgetId}_${activeRange}`;

    const yTicks = [maxV - padRange, (maxV + minV) / 2, minV + padRange];
    const gridLines = yTicks
      .map((val) => {
        const y = yFor(val).toFixed(1);
        return `
          <line x1="${padL}" y1="${y}" x2="${padL + plotW}" y2="${y}" stroke="var(--glass-border)" stroke-width="0.8" />
          <text x="${padL + plotW + 6}" y="${Number(y) + 3}" fill="var(--text-muted)" font-size="10" font-weight="600">${val.toFixed(2)}</text>
        `;
      })
      .join("");

    const baseY = yFor(baselineVal);
    const baselineLine =
      baselineVal >= minV && baselineVal <= maxV
        ? `<line x1="${padL}" y1="${baseY.toFixed(1)}" x2="${padL + plotW}" y2="${baseY.toFixed(1)}" stroke="var(--text-muted)" stroke-dasharray="3,3" stroke-width="1" opacity="0.7" />`
        : "";

    const xTickCount = 4;
    const xLabels = [];
    for (let k = 0; k < xTickCount; k++) {
      const idx = Math.round((k / (xTickCount - 1)) * (points.length - 1));
      const dt = new Date(points[idx].t);
      const label =
        activeRange === "1D"
          ? dt.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
          : activeRange === "5Y"
            ? dt.toLocaleDateString([], { month: "short", year: "2-digit" })
            : dt.toLocaleDateString([], { month: "short", day: "numeric" });
      const x = xFor(idx).toFixed(1);
      const anchor = k === 0 ? "start" : k === xTickCount - 1 ? "end" : "middle";
      xLabels.push(
        `<text x="${x}" y="${H - 4}" text-anchor="${anchor}" fill="var(--text-muted)" font-size="10" font-weight="600">${escapeHtml(label)}</text>`
      );
    }

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.classList.add("stock-chart-svg");
    svg.innerHTML = `
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${strokeColor}" stop-opacity="0.38" />
          <stop offset="100%" stop-color="${strokeColor}" stop-opacity="0.02" />
        </linearGradient>
      </defs>
      ${gridLines}
      ${baselineLine}
      <path d="${areaPath}" fill="url(#${gradId})" />
      <path d="${linePath}" fill="none" stroke="${strokeColor}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
      ${xLabels.join("")}
      <line class="sc-hover-line" x1="0" y1="${padT}" x2="0" y2="${padT + plotH}" stroke="var(--text-secondary)" stroke-width="1" stroke-dasharray="2,2" opacity="0" />
      <circle class="sc-hover-dot" cx="0" cy="0" r="4" fill="${strokeColor}" stroke="var(--bg-base)" stroke-width="1.5" opacity="0" />
    `;
    chartWrap.appendChild(svg);

    const hoverLine = svg.querySelector(".sc-hover-line");
    const hoverDot = svg.querySelector(".sc-hover-dot");

    const showAtClientX = (clientX) => {
      const rect = svg.getBoundingClientRect();
      const relX = ((clientX - rect.left) / rect.width) * W;
      const ratio = Math.max(0, Math.min(1, (relX - padL) / plotW));
      const idx = Math.round(ratio * (points.length - 1));
      const pt = points[idx];
      const cx = xFor(idx);
      const cy = yFor(pt.v);

      hoverLine.setAttribute("x1", cx.toFixed(1));
      hoverLine.setAttribute("x2", cx.toFixed(1));
      hoverLine.setAttribute("opacity", "0.85");
      hoverDot.setAttribute("cx", cx.toFixed(1));
      hoverDot.setAttribute("cy", cy.toFixed(1));
      hoverDot.setAttribute("opacity", "1");

      const dt = new Date(pt.t);
      const timeText =
        activeRange === "1D" || activeRange === "1W"
          ? dt.toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
          : dt.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
      tooltipEl.textContent = `$${pt.v.toFixed(2)} · ${timeText}`;
      tooltipEl.classList.add("visible");
    };

    svg.addEventListener("mousemove", (e) => showAtClientX(e.clientX));
    svg.addEventListener("mouseleave", () => {
      hoverLine.setAttribute("opacity", "0");
      hoverDot.setAttribute("opacity", "0");
      tooltipEl.classList.remove("visible");
    });
  }

  // ==========================================================================
  // Widget: Custom News (Pick Topics + Custom RSS)
  // ==========================================================================
  function getNewsRefreshMinutes(widget) {
    if (widget && widget.config && widget.config.refreshMinutes !== undefined && widget.config.refreshMinutes !== "" && widget.config.refreshMinutes !== null) {
      return Number(widget.config.refreshMinutes);
    }
    return state.settings.newsRefreshMinutes !== undefined ? Number(state.settings.newsRefreshMinutes) : 15;
  }

  function renderNewsWidget(widget, container) {
    const topics = Array.isArray(widget.config.topics) ? widget.config.topics : ["AI & Tech"];
    const hasCustomRss = Boolean(widget.config.customRssUrl && widget.config.customRssUrl.trim());

    if (topics.length === 0 && !hasCustomRss) {
      container.innerHTML = `<div class="widget-status">Add topics or a Custom RSS Feed URL in ⋯ settings.</div>`;
      return;
    }

    const activeTopic = topics.length
      ? (topics.includes(widget.config.activeTopic) ? widget.config.activeTopic : topics[0])
      : "";

    if (topics.length > 0) {
      const bar = document.createElement("div");
      bar.className = "news-topics-bar";
      topics.forEach((topic) => {
        const chip = document.createElement("button");
        chip.className = "topic-chip" + (topic === activeTopic ? " active" : "");
        chip.textContent = topic;
        chip.addEventListener("click", () => {
          widget.config.activeTopic = topic;
          saveState();
          renderGrid();
        });
        bar.appendChild(chip);
      });
      container.appendChild(bar);
    }

    const listEl = document.createElement("div");
    listEl.className = "news-list";
    listEl.innerHTML = `<div class="widget-status">Loading ${activeTopic ? escapeHtml(activeTopic) + " " : ""}headlines…</div>`;
    container.appendChild(listEl);

    const refreshMinutes = getNewsRefreshMinutes(widget);
    const cacheMs = refreshMinutes > 0 ? refreshMinutes * 60 * 1000 : 24 * 60 * 60 * 1000;

    const footerEl = document.createElement("div");
    footerEl.className = "form-hint";
    footerEl.style.marginTop = "8px";
    footerEl.textContent = refreshMinutes > 0 ? `Auto-updates every ${refreshMinutes} min` : "Manual refresh";
    container.appendChild(footerEl);

    fetchTopicNews(activeTopic, widget.config.customRssUrl, widget.config.maxItems || 7, cacheMs).then((result) => {
      if (!document.body.contains(listEl)) return;
      const articles = Array.isArray(result) ? result : (result?.items || []);
      const updatedTs = result && !Array.isArray(result) ? result.ts : null;
      if (updatedTs) {
        const timeStr = new Date(updatedTs).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        footerEl.textContent = refreshMinutes > 0
          ? `Updated ${timeStr} · Auto-updates every ${refreshMinutes} min`
          : `Updated ${timeStr} · Manual refresh`;
      }
      const q = searchQuery.trim().toLowerCase();
      const filtered = q
        ? articles.filter((a) => a.title.toLowerCase().includes(q))
        : articles;

      if (!filtered || filtered.length === 0) {
        listEl.innerHTML = `<div class="widget-status">No headlines available right now.</div>`;
        return;
      }

      listEl.innerHTML = "";
      filtered.forEach((art) => {
        const a = document.createElement("a");
        a.className = "news-item";
        a.href = sanitizeUrl(art.url);
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.innerHTML = `
          <span class="news-title">${escapeHtml(decodeHtmlEntities(art.title))}</span>
          <span class="news-meta">${escapeHtml(decodeHtmlEntities(art.source || "News"))}${art.date ? " · " + escapeHtml(art.date) : ""}</span>
        `;
        listEl.appendChild(a);
      });
    });
  }

  async function fetchTopicNews(topic, customRssUrl, maxItems, cacheMs = 15 * 60 * 1000) {
    const cleanRss = (customRssUrl || "").trim();
    const count = Math.max(1, Math.min(10, Number(maxItems) || 7));
    const cacheKey = "news_" + topic + "_" + cleanRss + "_" + count;
    const cached = runtimeCache[cacheKey];
    if (cached && Date.now() - cached.ts < cacheMs) {
      return { items: cached.data, ts: cached.ts };
    }

    try {
      if (localServerReady) await localServerReady;
      // 1. Custom RSS or Google News Topic RSS (prefer direct local server /api/rss when available)
      const rssUrl = cleanRss
        ? cleanRss
        : `https://news.google.com/rss/search?q=${encodeURIComponent(topic)}&hl=en-US&gl=US&ceid=US:en`;

      const endpoint = localServerInfo
        ? `/api/rss?url=${encodeURIComponent(rssUrl)}`
        : `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;

      let res = await fetch(endpoint, { cache: "no-store" });
      if (!res.ok && localServerInfo) {
        res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`);
      }
      if (res.ok) {
        const json = await res.json();
        if (json.status === "ok" && Array.isArray(json.items) && json.items.length > 0) {
          const items = json.items.slice(0, count).map((it) => ({
            title: it.title,
            url: it.link,
            source: it.author || json.feed?.title || topic,
            date: it.pubDate ? new Date(it.pubDate).toLocaleDateString() : "",
          }));
          const ts = Date.now();
          runtimeCache[cacheKey] = { ts, data: items };
          saveCache();
          return { items, ts };
        }
      }
    } catch (e) {
      // Fall through only for topic-based news
    }

    // Do not fall back to unrelated Hacker News stories when a custom RSS feed fails or topic is empty
    if (cleanRss || !topic || !topic.trim()) {
      return { items: [], ts: null };
    }

    try {
      const hnRes = await fetch(`https://hn.algolia.com/api/v1/search_by_date?query=${encodeURIComponent(topic)}&tags=story&hitsPerPage=${count}`);
      const hnJson = await hnRes.json();
      const items = (hnJson.hits || [])
        .filter((h) => h.title && (h.url || h.objectID))
        .slice(0, count)
        .map((h) => ({
          title: h.title,
          url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
          source: "Hacker News",
          date: h.created_at ? new Date(h.created_at).toLocaleDateString() : "",
        }));
      const ts = Date.now();
      runtimeCache[cacheKey] = { ts, data: items };
      saveCache();
      return { items, ts };
    } catch (e) {
      return { items: [], ts: null };
    }
  }

  // ==========================================================================
  // Widget: Clock, Notes, Custom Embed
  // ==========================================================================
  function renderClockWidget(widget, container) {
    const el = document.createElement("div");
    el.className = "clock-display";
    container.appendChild(el);

    const update = () => {
      const now = new Date();
      el.innerHTML = `
        <div class="clock-time">${now.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          hour12: !widget.config.use24h,
        })}</div>
        <div class="clock-date">${now.toLocaleDateString([], {
          weekday: "long",
          month: "short",
          day: "numeric",
        })}</div>
      `;
    };
    update();
  }

  function renderNotesWidget(widget, container) {
    const ta = document.createElement("textarea");
    ta.className = "notes-textarea";
    ta.placeholder = "Write quick notes here…";
    ta.value = widget.config.text || "";
    ta.addEventListener("input", () => {
      widget.config.text = ta.value;
      saveState();
    });
    container.appendChild(ta);
  }

  function renderEmbedWidget(widget, container) {
    if (!widget.config.url) {
      container.innerHTML = `<div class="widget-status">No embed URL configured. Click ⋯ to set a URL.</div>`;
      return;
    }
    const cleanUrl = sanitizeUrl(widget.config.url);
    const isMixedContent = window.location.protocol === "https:" && /^http:\/\//i.test(cleanUrl);
    if (isMixedContent) {
      container.innerHTML = `
        <div class="widget-status">
          <code>http://</code> pages cannot be embedded inside an <code>https://</code> site (blocked by browser security).
        </div>
        <a class="pill-btn primary small" href="${escapeHtml(cleanUrl)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none; align-self:flex-start;">
          ↗ Open in New Tab
        </a>
      `;
      return;
    }
    const height = Math.max(120, Math.min(1200, Number(widget.config.height) || 260));
    container.innerHTML = `
      <iframe class="embed-frame" style="height:${height}px" src="${escapeHtml(cleanUrl)}" loading="lazy" referrerpolicy="no-referrer"></iframe>
      <div class="form-hint" style="margin-top:6px;">
        Blank on iPad? Self-signed certs or <code>X-Frame-Options</code> may block iframes —
        <a href="${escapeHtml(cleanUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--accent);">Open in New Tab ↗</a>
      </div>
    `;
  }

  // ==========================================================================
  // Widget: URL Status Monitor
  // ==========================================================================
  function isPrivateOrLocalHost(urlStr) {
    try {
      const host = new URL(urlStr).hostname.toLowerCase();
      return (
        host === "localhost" ||
        host.endsWith(".local") ||
        host.startsWith("127.") ||
        host.startsWith("192.168.") ||
        host.startsWith("10.") ||
        /^172\.(1[6-9]|2\d|3[01])\./.test(host)
      );
    } catch (e) {
      return false;
    }
  }

  async function checkSingleUrlStatus(rawUrl) {
    const url = sanitizeUrl(rawUrl);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);

    try {
      if (!isPrivateOrLocalHost(url)) {
        try {
          const proxyRes = await fetch(
            `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`,
            { signal: controller.signal }
          );
          if (proxyRes.ok) {
            const json = await proxyRes.json();
            const code = json?.status?.http_code;
            if (typeof code === "number" && code > 0) {
              clearTimeout(timer);
              return { ok: code >= 200 && code < 400, code };
            }
          }
        } catch (proxyErr) {
          // Fall through to direct check
        }
      }

      // Direct reachability check (for local/LAN URLs or proxy fallback)
      await fetch(url, { mode: "no-cors", cache: "no-store", signal: controller.signal });
      clearTimeout(timer);
      return { ok: true, code: null };
    } catch (err) {
      clearTimeout(timer);
      return { ok: false, code: null };
    }
  }

  function renderUrlStatusWidget(widget, container) {
    const urls = widget.config.urls || [];
    if (urls.length === 0) {
      container.innerHTML = `<div class="widget-status">No URLs added. Click ⋯ to add URLs to monitor.</div>`;
      return;
    }

    const refreshMinutes = widget.config.refreshMinutes !== undefined ? Number(widget.config.refreshMinutes) : 5;
    const cacheMs = refreshMinutes > 0 ? refreshMinutes * 60 * 1000 : 24 * 60 * 60 * 1000;
    const cacheKey = "urlstatus_" + widget.id;
    const cached = runtimeCache[cacheKey];
    const isFresh = cached && cached.results && Date.now() - cached.ts < cacheMs;

    const list = document.createElement("div");
    list.className = "url-status-list";
    container.appendChild(list);

    const footerEl = document.createElement("div");
    footerEl.className = "form-hint";
    footerEl.style.marginTop = "8px";
    footerEl.textContent = refreshMinutes > 0 ? `Checks every ${refreshMinutes} min` : "Manual refresh";
    container.appendChild(footerEl);

    const applyRowResult = (row, result) => {
      const badge = row.querySelector(".status-pill");
      if (!badge) return;
      badge.classList.remove("checking", "ok", "down");
      if (result && result.ok) {
        badge.classList.add("ok");
        badge.textContent = result.code ? `● OK (${result.code})` : "● OK";
      } else {
        badge.classList.add("down");
        badge.textContent = result && result.code ? `● Down (${result.code})` : "● Not Working";
      }
    };

    const getHostWithPort = (u) => {
      try {
        return new URL(u).host.replace(/^www\./, "");
      } catch (e) {
        return u;
      }
    };

    const rowMap = {};
    urls.forEach((item) => {
      const cleanUrl = sanitizeUrl(item.url);
      const displayHost = getHostWithPort(cleanUrl);
      const row = document.createElement("a");
      row.className = "url-status-row";
      row.href = cleanUrl;
      row.target = "_blank";
      row.rel = "noopener noreferrer";
      row.innerHTML = `
        <div class="url-status-info">
          <div class="url-status-label">${escapeHtml(item.label || displayHost)}</div>
          <div class="url-status-url">${escapeHtml(displayHost)}</div>
        </div>
        <span class="status-pill checking">Checking…</span>
      `;
      list.appendChild(row);
      rowMap[cleanUrl] = row;

      if (isFresh && cached.results[cleanUrl]) {
        applyRowResult(row, cached.results[cleanUrl]);
      }
    });

    if (isFresh) {
      const timeStr = new Date(cached.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      footerEl.textContent =
        refreshMinutes > 0
          ? `Checked ${timeStr} · Every ${refreshMinutes} min`
          : `Checked ${timeStr} · Manual`;
      return;
    }

    const results = {};
    Promise.all(
      urls.map(async (item) => {
        const cleanUrl = sanitizeUrl(item.url);
        const res = await checkSingleUrlStatus(cleanUrl);
        results[cleanUrl] = res;
        if (document.body.contains(rowMap[cleanUrl])) {
          applyRowResult(rowMap[cleanUrl], res);
        }
      })
    ).then(() => {
      const ts = Date.now();
      runtimeCache[cacheKey] = { ts, results };
      saveCache();
      if (document.body.contains(footerEl)) {
        const timeStr = new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        footerEl.textContent =
          refreshMinutes > 0
            ? `Checked ${timeStr} · Every ${refreshMinutes} min`
            : `Checked ${timeStr} · Manual`;
      }
    });
  }

  // ==========================================================================
  // Modals: Generic Helper
  // ==========================================================================
  function openModal(title, bodyHtml, buttons) {
    $("#modal-title").textContent = title;
    $("#modal-body").innerHTML = bodyHtml;
    const footer = $("#modal-footer");
    footer.innerHTML = "";
    buttons.forEach((btnCfg) => {
      const btn = document.createElement("button");
      btn.className = "pill-btn " + (btnCfg.variant || "");
      btn.textContent = btnCfg.label;
      btn.addEventListener("click", () => btnCfg.onClick());
      footer.appendChild(btn);
    });
    $("#modal-backdrop").classList.remove("hidden");
  }

  function closeModal() {
    $("#modal-backdrop").classList.add("hidden");
  }

  // ==========================================================================
  // Modals: Bookmark Add/Edit, Add Widget, Widget Settings, iCloud Sync, Settings
  // ==========================================================================
  function openBookmarkModal(widgetId, bookmarkId) {
    const tab = getActiveTab();
    const widget = tab.widgets.find((w) => w.id === widgetId);
    if (!widget) return;
    const activeSec = getActiveBookmarkSection(widget);
    const existing = bookmarkId ? activeSec.items.find((b) => b.id === bookmarkId) : null;
    const groups = tab.widgets.filter((w) => w.type === "bookmarks");
    const groupOptions = groups
      .map(
        (g) =>
          `<option value="${escapeHtml(g.id)}" ${g.id === widget.id ? "selected" : ""}>${escapeHtml(g.icon || "★")} ${escapeHtml(g.title)}</option>`
      )
      .join("");

    openModal(
      existing ? "Edit Favorite" : "Add Favorite",
      `
        <div class="form-group">
          <label for="bm-name">Name</label>
          <input id="bm-name" class="form-control" value="${escapeHtml(existing ? existing.name : "")}" placeholder="e.g., Apple" />
        </div>
        <div class="form-group">
          <label for="bm-url">URL</label>
          <input id="bm-url" class="form-control" value="${escapeHtml(existing ? existing.url : "")}" placeholder="https://www.apple.com" />
        </div>
        ${groups.length > 1 ? `
        <div class="form-group">
          <label for="bm-group">Favorites Group</label>
          <select id="bm-group" class="form-control">${groupOptions}</select>
        </div>` : ""}
      `,
      [
        { label: "Cancel", onClick: closeModal },
        {
          label: "Save",
          variant: "primary",
          onClick: () => {
            const name = $("#bm-name").value.trim();
            const url = $("#bm-url").value.trim();
            if (!url) return showToast("Please enter a URL.");
            const finalName = name || getDomain(url);
            const targetGroupId = $("#bm-group") ? $("#bm-group").value : widget.id;
            if (existing) {
              existing.name = finalName;
              existing.url = sanitizeUrl(url);
              if (targetGroupId !== widget.id) {
                moveBookmarkBetweenGroups(widget.id, existing.id, targetGroupId, null);
                closeModal();
                return;
              }
            } else {
              const targetWidget = tab.widgets.find((w) => w.id === targetGroupId) || widget;
              const targetSec = getActiveBookmarkSection(targetWidget);
              targetSec.items.push({ id: uid("b"), name: finalName, url: sanitizeUrl(url) });
              targetWidget.config.items = targetSec.items;
            }
            saveState();
            closeModal();
            renderGrid();
          },
        },
      ]
    );
  }

  function openAddWidgetModal() {
    const types = [
      { type: "bookmarks", icon: "★", title: "Favorites Group", desc: "Save, edit & organize web links" },
      { type: "weather", icon: "🌤", title: "Local Weather", desc: "Forecast & current conditions" },
      { type: "sun", icon: "🌅", title: "Sun (Sunrise & Sunset)", desc: "Sunrise, sunset & daylight hours" },
      { type: "stocks", icon: "📈", title: "Stocks & Crypto", desc: "Track AVGO, AAPL, BTC-USD & more" },
      { type: "stockchart", icon: "📊", title: "Stock Detail & Chart", desc: "Apple Stocks-style chart & stats" },
      { type: "news", icon: "📰", title: "Custom News", desc: "Pick your own news topics or RSS" },
      { type: "clock", icon: "🕒", title: "Clock & Date", desc: "Clean digital time & date card" },
      { type: "notes", icon: "📝", title: "Quick Notes", desc: "Auto-saved personal scratchpad" },
      { type: "embed", icon: "🧩", title: "Custom Embed", desc: "Embed any widget or web URL" },
      { type: "urlstatus", icon: "🟢", title: "URL Status", desc: "Monitor websites & show OK / Down" },
    ];

    const gridHtml = `<div class="widget-type-grid">${types
      .map(
        (t) => `
      <button class="widget-type-btn" data-type="${t.type}">
        <strong>${t.icon} ${t.title}</strong>
        <span>${t.desc}</span>
      </button>`
      )
      .join("")}</div>`;

    openModal("Add Widget to " + getActiveTab().name, gridHtml, [{ label: "Close", onClick: closeModal }]);

    document.querySelectorAll(".widget-type-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const type = btn.dataset.type;
        const tab = getActiveTab();
        const defaults = {
          bookmarks: { title: "New Favorites", icon: "★", config: { openInNewTab: true, items: [] } },
          weather: { title: "Local Weather", icon: "🌤", config: { unit: "F", city: "", lat: null, lon: null } },
          sun: { title: "Sun", icon: "🌅", config: { city: "", lat: null, lon: null } },
          stocks: {
            title: "Watchlist",
            icon: "📈",
            config: { mode: "cards", refreshMinutes: 15, symbols: [{ symbol: "AVGO", label: "Broadcom Inc." }] },
          },
          stockchart: {
            title: "Stock Chart",
            icon: "📊",
            config: {
              symbols: ["AVGO", "AAPL", "NVDA"],
              activeSymbol: "AVGO",
              symbol: "AVGO",
              range: "1D",
              refreshMinutes: 15,
              colSpan: 2,
            },
          },
          news: {
            title: "My News",
            icon: "📰",
            config: { topics: ["AI & Tech", "Semiconductors"], activeTopic: "AI & Tech", customRssUrl: "", maxItems: 7 },
          },
          clock: { title: "Clock", icon: "🕒", config: { use24h: false } },
          notes: { title: "Notes", icon: "📝", config: { text: "" } },
          embed: { title: "Custom Widget", icon: "🧩", config: { url: "", height: 260, colSpan: 1 } },
          urlstatus: {
            title: "URL Status",
            icon: "🟢",
            config: {
              refreshMinutes: 5,
              urls: [{ url: "https://www.google.com", label: "Google" }],
            },
          },
        };
        const d = defaults[type];
        const newWidget = {
          id: uid("w"),
          type,
          title: d.title,
          icon: d.icon,
          column: 0,
          config: d.config,
        };
        tab.widgets.push(newWidget);
        saveState();
        closeModal();
        renderGrid();
        openWidgetSettingsModal(newWidget.id);
      });
    });
  }

  function openWidgetSettingsModal(widgetId) {
    const tab = getActiveTab();
    const w = tab.widgets.find((x) => x.id === widgetId);
    if (!w) return;

    let draftWeatherLocs = null;
    let draftBmSections = null;
    let extraHtml = "";
    if (w.type === "weather") {
      draftWeatherLocs = getWeatherLocations(w).map((l) => ({ ...l }));
      extraHtml = `
        <div class="form-group">
          <label>Locations (drag to reorder or click + to add)</label>
          <div id="ws-weather-locs" class="weather-locs-list"></div>
          <div style="display:flex; gap:8px; margin-top:6px;">
            <input id="ws-add-city-input" class="form-control" placeholder="Add city (e.g., Dillsburg, PA)" />
            <button type="button" id="ws-add-city-btn" class="pill-btn primary small">Add</button>
            <button type="button" id="ws-add-gps-btn" class="pill-btn small" title="Add automatic GPS location">GPS</button>
          </div>
          <span class="form-hint">You can also drag the location pills directly on the widget to reorder them.</span>
        </div>
        <div class="form-group">
          <label for="ws-unit">Temperature Unit</label>
          <select id="ws-unit" class="form-control">
            <option value="F" ${w.config.unit !== "C" ? "selected" : ""}>Fahrenheit (°F)</option>
            <option value="C" ${w.config.unit === "C" ? "selected" : ""}>Celsius (°C)</option>
          </select>
        </div>
      `;
    } else if (w.type === "sun") {
      extraHtml = `
        <div class="form-group">
          <label for="ws-city">City Name (leave blank for automatic GPS location)</label>
          <input id="ws-city" class="form-control" value="${escapeHtml(w.config.city || "")}" placeholder="e.g., Austin, TX" />
        </div>
      `;
    } else if (w.type === "stocks") {
      const textVal = (w.config.symbols || []).map((s) => `${s.symbol}${s.label ? " | " + s.label : ""}`).join("\n");
      const currentRefresh = w.config.refreshMinutes !== undefined ? Number(w.config.refreshMinutes) : 15;
      extraHtml = `
        <div class="form-group">
          <label for="ws-stock-mode">Display Mode</label>
          <select id="ws-stock-mode" class="form-control">
            <option value="cards" ${w.config.mode !== "tradingview" ? "selected" : ""}>Native Glass Cards (Live Quotes)</option>
            <option value="tradingview" ${w.config.mode === "tradingview" ? "selected" : ""}>TradingView Live Embed</option>
          </select>
        </div>
        <div class="form-group">
          <label for="ws-stock-refresh">Auto-Refresh Interval</label>
          <select id="ws-stock-refresh" class="form-control">
            <option value="5" ${currentRefresh === 5 ? "selected" : ""}>Every 5 minutes</option>
            <option value="15" ${currentRefresh === 15 ? "selected" : ""}>Every 15 minutes (Recommended)</option>
            <option value="30" ${currentRefresh === 30 ? "selected" : ""}>Every 30 minutes</option>
            <option value="60" ${currentRefresh === 60 ? "selected" : ""}>Every 60 minutes</option>
            <option value="0" ${currentRefresh === 0 ? "selected" : ""}>Manual only (click ↻)</option>
          </select>
        </div>
        <div class="form-group">
          <label for="ws-symbols">Tickers (one per line: SYMBOL | Label)</label>
          <textarea id="ws-symbols" class="notes-textarea" rows="5">${escapeHtml(textVal)}</textarea>
          <span class="form-hint">Example: AVGO | Broadcom Inc.</span>
        </div>
      `;
    } else if (w.type === "stockchart") {
      const currentRefresh = w.config.refreshMinutes !== undefined ? Number(w.config.refreshMinutes) : 15;
      const curRange = STOCK_CHART_RANGES[w.config.range] ? w.config.range : "1D";
      const symsVal = getStockChartSymbols(w).join(", ");
      const rangeOpts = Object.keys(STOCK_CHART_RANGES)
        .map((r) => `<option value="${r}" ${r === curRange ? "selected" : ""}>${r}</option>`)
        .join("");
      extraHtml = `
        <div class="form-group">
          <label for="ws-sc-symbols">Ticker Symbols (comma-separated)</label>
          <input id="ws-sc-symbols" class="form-control" value="${escapeHtml(symsVal)}" placeholder="AVGO, AAPL, NVDA" />
          <span class="form-hint">Drag the ticker pills directly on the widget to reorder them.</span>
        </div>
        <div class="form-group">
          <label for="ws-sc-range">Default Timeframe</label>
          <select id="ws-sc-range" class="form-control">${rangeOpts}</select>
        </div>
        <div class="form-group">
          <label for="ws-sc-refresh">Auto-Refresh Interval</label>
          <select id="ws-sc-refresh" class="form-control">
            <option value="5" ${currentRefresh === 5 ? "selected" : ""}>Every 5 minutes</option>
            <option value="15" ${currentRefresh === 15 ? "selected" : ""}>Every 15 minutes (Recommended)</option>
            <option value="30" ${currentRefresh === 30 ? "selected" : ""}>Every 30 minutes</option>
            <option value="60" ${currentRefresh === 60 ? "selected" : ""}>Every 60 minutes</option>
            <option value="0" ${currentRefresh === 0 ? "selected" : ""}>Manual only (click ↻)</option>
          </select>
        </div>
        <div class="form-group">
          <label for="ws-sc-cols">Columns to Span (1–6)</label>
          <input id="ws-sc-cols" type="number" class="form-control" value="${Number(w.config.colSpan || 2)}" min="1" max="6" />
          <span class="form-hint">Values above 1 span across multiple columns at the top of the tab.</span>
        </div>
      `;
    } else if (w.type === "news") {
      const currentNewsRefresh =
        w.config.refreshMinutes !== undefined && w.config.refreshMinutes !== "" && w.config.refreshMinutes !== null
          ? String(w.config.refreshMinutes)
          : "";
      extraHtml = `
        <div class="form-group">
          <label for="ws-topics">Topics (comma-separated)</label>
          <input id="ws-topics" class="form-control" value="${escapeHtml((w.config.topics || []).join(", "))}" placeholder="AI & Tech, Semiconductors, Finance" />
          <span class="form-hint">Suggested: ${DEFAULT_NEWS_TOPICS.join(", ")}</span>
        </div>
        <div class="form-group">
          <label for="ws-rss">Optional Custom RSS Feed URL</label>
          <input id="ws-rss" class="form-control" value="${escapeHtml(w.config.customRssUrl || "")}" placeholder="https://..." />
        </div>
        <div class="form-group">
          <label for="ws-news-count">Number of Articles (1–10)</label>
          <input id="ws-news-count" type="number" class="form-control" value="${Math.min(10, Number(w.config.maxItems || 7))}" min="1" max="10" />
          <span class="form-hint">Free RSS feeds return up to 10 recent items.</span>
        </div>
        <div class="form-group">
          <label for="ws-news-refresh">Auto-Update Interval</label>
          <select id="ws-news-refresh" class="form-control">
            <option value="" ${currentNewsRefresh === "" ? "selected" : ""}>Use Global Setting (${state.settings.newsRefreshMinutes ?? 15} min)</option>
            <option value="5" ${currentNewsRefresh === "5" ? "selected" : ""}>Every 5 minutes</option>
            <option value="15" ${currentNewsRefresh === "15" ? "selected" : ""}>Every 15 minutes</option>
            <option value="30" ${currentNewsRefresh === "30" ? "selected" : ""}>Every 30 minutes</option>
            <option value="60" ${currentNewsRefresh === "60" ? "selected" : ""}>Every 60 minutes</option>
            <option value="0" ${currentNewsRefresh === "0" ? "selected" : ""}>Manual only (click ↻)</option>
          </select>
        </div>
      `;
    } else if (w.type === "embed") {
      extraHtml = `
        <div class="form-group">
          <label for="ws-embed-url">Embed URL</label>
          <input id="ws-embed-url" class="form-control" value="${escapeHtml(w.config.url || "")}" placeholder="https://..." />
        </div>
        <div class="form-group">
          <label for="ws-embed-height">Height (px)</label>
          <input id="ws-embed-height" type="number" class="form-control" value="${Number(w.config.height || 260)}" min="120" max="1200" />
        </div>
        <div class="form-group">
          <label for="ws-embed-cols">Columns to Span (1–6)</label>
          <input id="ws-embed-cols" type="number" class="form-control" value="${Number(w.config.colSpan || 1)}" min="1" max="6" />
          <span class="form-hint">Values above 1 span across multiple columns at the top of the tab.</span>
        </div>
      `;
    } else if (w.type === "urlstatus") {
      const urlsVal = (w.config.urls || []).map((u) => `${u.url}${u.label ? " | " + u.label : ""}`).join("\n");
      const currentRefresh = w.config.refreshMinutes !== undefined ? Number(w.config.refreshMinutes) : 5;
      extraHtml = `
        <div class="form-group">
          <label for="ws-url-refresh">Verification Interval</label>
          <select id="ws-url-refresh" class="form-control">
            <option value="1" ${currentRefresh === 1 ? "selected" : ""}>Every 1 minute</option>
            <option value="5" ${currentRefresh === 5 ? "selected" : ""}>Every 5 minutes (Recommended)</option>
            <option value="15" ${currentRefresh === 15 ? "selected" : ""}>Every 15 minutes</option>
            <option value="30" ${currentRefresh === 30 ? "selected" : ""}>Every 30 minutes</option>
            <option value="60" ${currentRefresh === 60 ? "selected" : ""}>Every 60 minutes</option>
            <option value="0" ${currentRefresh === 0 ? "selected" : ""}>Manual only (click ↻)</option>
          </select>
        </div>
        <div class="form-group">
          <label for="ws-urls">URLs to Monitor (one per line: URL | Label)</label>
          <textarea id="ws-urls" class="notes-textarea" rows="5">${escapeHtml(urlsVal)}</textarea>
          <span class="form-hint">Examples: <code>https://www.google.com | Google</code> or <code>https://192.168.100.50:9090 | Server</code></span>
        </div>
      `;
    } else if (w.type === "clock") {
      extraHtml = `
        <div class="form-group">
          <label><input id="ws-24h" type="checkbox" ${w.config.use24h ? "checked" : ""} /> Use 24-hour clock</label>
        </div>
      `;
    } else if (w.type === "bookmarks") {
      draftBmSections = getBookmarkSections(w).map((s) => ({ ...s, items: [...(s.items || [])] }));
      extraHtml = `
        <div class="form-group">
          <label>Subject Sections (drag to reorder or add new)</label>
          <div id="ws-bm-sections" class="weather-locs-list"></div>
          <div style="display:flex; gap:8px; margin-top:6px;">
            <input id="ws-add-bm-sec-input" class="form-control" placeholder="Add subject (e.g., Cloud, AI, Tools)" />
            <button type="button" id="ws-add-bm-sec-btn" class="pill-btn primary small">Add</button>
          </div>
          <span class="form-hint">You can also drag the subject pills directly on the widget to reorder them.</span>
        </div>
        <div class="form-group">
          <label><input id="ws-newtab" type="checkbox" ${w.config.openInNewTab !== false ? "checked" : ""} /> Open links in a new tab</label>
        </div>
      `;
    }

    const currentColor = w.color || "auto";
    const colorSwatchesHtml = WIDGET_COLORS.map(
      (c) => `
        <button type="button" class="card-color-swatch ${currentColor === c.id ? "active" : ""}" data-color="${c.id}">
          <span class="card-color-dot" style="background:${c.dot}"></span>
          <span>${c.name}</span>
        </button>`
    ).join("");

    const tabOptionsHtml = state.tabs
      .map((t) => `<option value="${escapeHtml(t.id)}" ${t.id === tab.id ? "selected" : ""}>${escapeHtml(t.name)}</option>`)
      .join("");

    openModal(
      "Widget Settings",
      `
        <div class="form-group">
          <label for="ws-title">Widget Title</label>
          <input id="ws-title" class="form-control" value="${escapeHtml(w.title)}" />
        </div>
        <div class="form-group">
          <label for="ws-icon">Icon (Emoji or Symbol)</label>
          <input id="ws-icon" class="form-control" value="${escapeHtml(w.icon || "✦")}" />
        </div>
        ${state.tabs.length > 1 ? `
        <div class="form-group">
          <label for="ws-target-tab">Page / Tab</label>
          <select id="ws-target-tab" class="form-control">${tabOptionsHtml}</select>
        </div>` : ""}
        <div class="form-group">
          <label>Card Shade / Color</label>
          <div class="card-color-swatches">${colorSwatchesHtml}</div>
        </div>
        ${extraHtml}
      `,
      [
        {
          label: "Delete Widget",
          variant: "danger",
          onClick: () => {
            if (!confirm(`Delete widget "${w.title}"?`)) return;
            tab.widgets = tab.widgets.filter((x) => x.id !== w.id);
            saveState();
            closeModal();
            renderGrid();
          },
        },
        { label: "Cancel", onClick: closeModal },
        {
          label: "Save",
          variant: "primary",
          onClick: async () => {
            w.title = $("#ws-title").value.trim() || w.title;
            w.icon = $("#ws-icon").value.trim() || "✦";
            const activeSwatch = document.querySelector(".card-color-swatch.active");
            if (activeSwatch) {
              w.color = activeSwatch.dataset.color || "auto";
            }

            if (w.type === "weather") {
              w.config.unit = $("#ws-unit").value;
              if (draftWeatherLocs && draftWeatherLocs.length > 0) {
                w.config.locations = draftWeatherLocs;
                const active =
                  draftWeatherLocs.find((l) => l.id === w.config.activeLocationId) || draftWeatherLocs[0];
                w.config.activeLocationId = active.id;
                w.config.city = active.city;
                w.config.lat = active.lat;
                w.config.lon = active.lon;
              }
              Object.keys(runtimeCache).forEach((k) => {
                if (k.startsWith("weather_" + w.id + "_")) delete runtimeCache[k];
              });
              saveCache();
            } else if (w.type === "sun") {
              const city = $("#ws-city").value.trim();
              w.config.city = city;
              if (city) {
                try {
                  const geo = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
                  const gJson = await geo.json();
                  if (gJson.results && gJson.results[0]) {
                    w.config.lat = gJson.results[0].latitude;
                    w.config.lon = gJson.results[0].longitude;
                    w.config.city = gJson.results[0].name;
                  }
                } catch (e) {
                  // Ignore geocoding network failure
                }
              } else {
                w.config.lat = null;
                w.config.lon = null;
              }
              delete runtimeCache["sun_" + w.id];
              saveCache();
            } else if (w.type === "stocks") {
              w.config.mode = $("#ws-stock-mode").value;
              w.config.refreshMinutes = Number($("#ws-stock-refresh").value);
              const lines = $("#ws-symbols").value.split("\n").map((l) => l.trim()).filter(Boolean);
              w.config.symbols = lines.map((line) => {
                const [sym, lbl] = line.split("|").map((p) => p.trim());
                return { symbol: (sym || "").toUpperCase(), label: lbl || "" };
              });
            } else if (w.type === "stockchart") {
              const rawSyms = $("#ws-sc-symbols")
                .value.split(",")
                .map((s) => s.trim().toUpperCase())
                .filter(Boolean);
              const uniqueSyms = Array.from(new Set(rawSyms));
              w.config.symbols = uniqueSyms.length > 0 ? uniqueSyms : ["AVGO"];
              if (!w.config.symbols.includes(w.config.activeSymbol)) {
                w.config.activeSymbol = w.config.symbols[0];
              }
              w.config.symbol = w.config.activeSymbol;
              w.config.range = $("#ws-sc-range").value || "1D";
              w.config.refreshMinutes = Number($("#ws-sc-refresh").value);
              w.config.colSpan = Math.max(1, Math.min(6, Number($("#ws-sc-cols").value) || 1));
            } else if (w.type === "news") {
              const topics = $("#ws-topics").value.split(",").map((t) => t.trim()).filter(Boolean);
              w.config.topics = topics;
              w.config.activeTopic = topics[0] || "";
              w.config.customRssUrl = $("#ws-rss").value.trim();
              w.config.maxItems = Math.max(1, Math.min(10, Number($("#ws-news-count").value) || 7));
              const newsRefVal = $("#ws-news-refresh") ? $("#ws-news-refresh").value : "";
              w.config.refreshMinutes = newsRefVal === "" ? "" : Number(newsRefVal);
              Object.keys(runtimeCache).forEach((k) => {
                if (k.startsWith("news_")) delete runtimeCache[k];
              });
              saveCache();
            } else if (w.type === "embed") {
              w.config.url = $("#ws-embed-url").value.trim();
              w.config.height = Math.max(120, Math.min(1200, Number($("#ws-embed-height").value) || 260));
              w.config.colSpan = Math.max(1, Math.min(6, Number($("#ws-embed-cols").value) || 1));
            } else if (w.type === "urlstatus") {
              w.config.refreshMinutes = Number($("#ws-url-refresh").value);
              const lines = $("#ws-urls").value.split("\n").map((l) => l.trim()).filter(Boolean);
              w.config.urls = lines.map((line) => {
                const [u, lbl] = line.split("|").map((p) => p.trim());
                return { url: sanitizeUrl(u), label: lbl || "" };
              });
              delete runtimeCache["urlstatus_" + w.id];
              saveCache();
            } else if (w.type === "clock") {
              w.config.use24h = $("#ws-24h").checked;
            } else if (w.type === "bookmarks") {
              w.config.openInNewTab = $("#ws-newtab").checked;
              if (draftBmSections && draftBmSections.length > 0) {
                w.config.sections = draftBmSections;
                const active =
                  draftBmSections.find((s) => s.id === w.config.activeSectionId) || draftBmSections[0];
                w.config.activeSectionId = active.id;
                w.config.items = active.items || [];
              }
            }

            const targetTabId = $("#ws-target-tab") ? $("#ws-target-tab").value : tab.id;
            let movedToTabName = "";
            if (targetTabId !== tab.id) {
              const targetTab = state.tabs.find((t) => t.id === targetTabId);
              if (targetTab) {
                tab.widgets = tab.widgets.filter((x) => x.id !== w.id);
                w.column = Math.min(Math.max(0, w.column || 0), Math.max(0, (targetTab.columns || 3) - 1));
                targetTab.widgets.push(w);
                movedToTabName = targetTab.name;
              }
            }

            saveState();
            closeModal();
            renderGrid();
            if (movedToTabName) {
              showToast(`Moved "${w.title}" to "${movedToTabName}"`);
            }
          },
        },
      ]
    );

    document.querySelectorAll(".card-color-swatch").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".card-color-swatch").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      });
    });

    if (w.type === "weather" && draftWeatherLocs) {
      let draggedModalLocId = null;
      const locsContainer = $("#ws-weather-locs");

      const renderLocRows = () => {
        locsContainer.innerHTML = "";
        draftWeatherLocs.forEach((loc, idx) => {
          const row = document.createElement("div");
          row.className = "weather-loc-row";
          row.draggable = draftWeatherLocs.length > 1;

          row.addEventListener("dragstart", () => {
            draggedModalLocId = loc.id;
            row.classList.add("bm-dragging");
          });
          row.addEventListener("dragend", () => {
            draggedModalLocId = null;
            row.classList.remove("bm-dragging");
            locsContainer.querySelectorAll(".bm-insert-before").forEach((el) => el.classList.remove("bm-insert-before"));
          });
          row.addEventListener("dragover", (e) => {
            if (!draggedModalLocId || draggedModalLocId === loc.id) return;
            e.preventDefault();
            row.classList.add("bm-insert-before");
          });
          row.addEventListener("dragleave", () => {
            row.classList.remove("bm-insert-before");
          });
          row.addEventListener("drop", (e) => {
            if (!draggedModalLocId || draggedModalLocId === loc.id) return;
            e.preventDefault();
            row.classList.remove("bm-insert-before");
            const fromIdx = draftWeatherLocs.findIndex((x) => x.id === draggedModalLocId);
            const toIdx = draftWeatherLocs.findIndex((x) => x.id === loc.id);
            draggedModalLocId = null;
            if (fromIdx === -1 || toIdx === -1) return;
            const [moved] = draftWeatherLocs.splice(fromIdx, 1);
            draftWeatherLocs.splice(toIdx, 0, moved);
            renderLocRows();
          });

          const grip = document.createElement("span");
          grip.className = "bm-drag-handle";
          grip.style.opacity = "0.7";
          grip.textContent = "⋮⋮";

          const label = document.createElement("span");
          label.className = "weather-loc-name";
          label.textContent = loc.city || "Current Location (GPS)";

          const upBtn = document.createElement("button");
          upBtn.type = "button";
          upBtn.className = "icon-btn tiny";
          upBtn.title = "Move up";
          upBtn.textContent = "↑";
          upBtn.disabled = idx === 0;
          upBtn.addEventListener("click", () => {
            const [m] = draftWeatherLocs.splice(idx, 1);
            draftWeatherLocs.splice(idx - 1, 0, m);
            renderLocRows();
          });

          const downBtn = document.createElement("button");
          downBtn.type = "button";
          downBtn.className = "icon-btn tiny";
          downBtn.title = "Move down";
          downBtn.textContent = "↓";
          downBtn.disabled = idx === draftWeatherLocs.length - 1;
          downBtn.addEventListener("click", () => {
            const [m] = draftWeatherLocs.splice(idx, 1);
            draftWeatherLocs.splice(idx + 1, 0, m);
            renderLocRows();
          });

          const delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "icon-btn tiny";
          delBtn.title = "Remove location";
          delBtn.innerHTML = ICONS.close;
          delBtn.disabled = draftWeatherLocs.length <= 1;
          delBtn.addEventListener("click", () => {
            if (draftWeatherLocs.length <= 1) return;
            draftWeatherLocs.splice(idx, 1);
            renderLocRows();
          });

          row.append(grip, label, upBtn, downBtn, delBtn);
          locsContainer.appendChild(row);
        });
      };

      renderLocRows();

      const addCity = async () => {
        const input = $("#ws-add-city-input");
        const city = input.value.trim();
        if (!city) return;
        const btn = $("#ws-add-city-btn");
        btn.disabled = true;
        btn.textContent = "…";
        try {
          const geo = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
          const gJson = await geo.json();
          if (gJson.results && gJson.results[0]) {
            const r = gJson.results[0];
            draftWeatherLocs.push({ id: uid("loc"), city: r.name, lat: r.latitude, lon: r.longitude });
            input.value = "";
            renderLocRows();
          } else {
            showToast(`Could not find "${city}".`);
          }
        } catch (err) {
          showToast("Network error looking up city.");
        } finally {
          btn.disabled = false;
          btn.textContent = "Add";
        }
      };

      $("#ws-add-city-btn").addEventListener("click", addCity);
      $("#ws-add-city-input").addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          addCity();
        }
      });
      $("#ws-add-gps-btn").addEventListener("click", () => {
        draftWeatherLocs.push({ id: uid("loc"), city: "", lat: null, lon: null });
        renderLocRows();
      });
    }

    if (w.type === "bookmarks" && draftBmSections) {
      let draggedModalSecId = null;
      const secsContainer = $("#ws-bm-sections");

      const renderSecRows = () => {
        secsContainer.innerHTML = "";
        draftBmSections.forEach((sec, idx) => {
          const row = document.createElement("div");
          row.className = "weather-loc-row";
          row.draggable = draftBmSections.length > 1;

          row.addEventListener("dragstart", () => {
            draggedModalSecId = sec.id;
            row.classList.add("bm-dragging");
          });
          row.addEventListener("dragend", () => {
            draggedModalSecId = null;
            row.classList.remove("bm-dragging");
            secsContainer.querySelectorAll(".bm-insert-before").forEach((el) => el.classList.remove("bm-insert-before"));
          });
          row.addEventListener("dragover", (e) => {
            if (!draggedModalSecId || draggedModalSecId === sec.id) return;
            e.preventDefault();
            row.classList.add("bm-insert-before");
          });
          row.addEventListener("dragleave", () => {
            row.classList.remove("bm-insert-before");
          });
          row.addEventListener("drop", (e) => {
            if (!draggedModalSecId || draggedModalSecId === sec.id) return;
            e.preventDefault();
            row.classList.remove("bm-insert-before");
            const fromIdx = draftBmSections.findIndex((x) => x.id === draggedModalSecId);
            const toIdx = draftBmSections.findIndex((x) => x.id === sec.id);
            draggedModalSecId = null;
            if (fromIdx === -1 || toIdx === -1) return;
            const [moved] = draftBmSections.splice(fromIdx, 1);
            draftBmSections.splice(toIdx, 0, moved);
            renderSecRows();
          });

          const grip = document.createElement("span");
          grip.className = "bm-drag-handle";
          grip.style.opacity = "0.7";
          grip.textContent = "⋮⋮";

          const nameInput = document.createElement("input");
          nameInput.className = "form-control";
          nameInput.style.padding = "4px 8px";
          nameInput.style.fontSize = "0.84rem";
          nameInput.value = sec.name || "Untitled";
          nameInput.addEventListener("input", () => {
            sec.name = nameInput.value.trim() || "Untitled";
          });

          const upBtn = document.createElement("button");
          upBtn.type = "button";
          upBtn.className = "icon-btn tiny";
          upBtn.title = "Move up";
          upBtn.textContent = "↑";
          upBtn.disabled = idx === 0;
          upBtn.addEventListener("click", () => {
            const [m] = draftBmSections.splice(idx, 1);
            draftBmSections.splice(idx - 1, 0, m);
            renderSecRows();
          });

          const downBtn = document.createElement("button");
          downBtn.type = "button";
          downBtn.className = "icon-btn tiny";
          downBtn.title = "Move down";
          downBtn.textContent = "↓";
          downBtn.disabled = idx === draftBmSections.length - 1;
          downBtn.addEventListener("click", () => {
            const [m] = draftBmSections.splice(idx, 1);
            draftBmSections.splice(idx + 1, 0, m);
            renderSecRows();
          });

          const delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "icon-btn tiny";
          delBtn.title = "Remove section";
          delBtn.innerHTML = ICONS.close;
          delBtn.disabled = draftBmSections.length <= 1;
          delBtn.addEventListener("click", () => {
            if (draftBmSections.length <= 1) return;
            if (sec.items && sec.items.length > 0 && !confirm(`Delete "${sec.name}" and its ${sec.items.length} link(s)?`)) {
              return;
            }
            draftBmSections.splice(idx, 1);
            renderSecRows();
          });

          row.append(grip, nameInput, upBtn, downBtn, delBtn);
          secsContainer.appendChild(row);
        });
      };

      renderSecRows();

      const addSec = () => {
        const input = $("#ws-add-bm-sec-input");
        const name = input.value.trim();
        if (!name) return;
        draftBmSections.push({ id: uid("sec"), name, items: [] });
        input.value = "";
        renderSecRows();
      };

      $("#ws-add-bm-sec-btn").addEventListener("click", addSec);
      $("#ws-add-bm-sec-input").addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          addSec();
        }
      });
    }
  }

  // ==========================================================================
  // iCloud Drive JSON Sync Modal
  // ==========================================================================
  function openConfirmImportModal(imported) {
    const localTs = state.updatedAt ? new Date(state.updatedAt).getTime() : 0;
    const importTs = imported.updatedAt ? new Date(imported.updatedAt).getTime() : 0;
    const localLabel = state.updatedAt ? new Date(state.updatedAt).toLocaleString() : "Unknown";
    const importLabel = imported.updatedAt ? new Date(imported.updatedAt).toLocaleString() : "Unknown";

    let comparisonNote = "Timestamps are identical.";
    if (importTs > localTs) {
      comparisonNote = "The <strong>file you are loading is newer</strong> than your current browser data.";
    } else if (localTs > importTs) {
      comparisonNote = "Warning: Your <strong>current browser data is newer</strong> than the file you are loading.";
    }

    openModal(
      "Confirm Load from Sync File",
      `
        <p class="form-hint" style="margin:0;">${comparisonNote}</p>
        <div class="form-group">
          <label>Comparison</label>
          <div class="form-hint">
            Current browser: <strong>${escapeHtml(localLabel)}</strong> (${state.tabs.length} tabs)<br/>
            Loaded file: <strong>${escapeHtml(importLabel)}</strong> (${imported.tabs.length} tabs)
          </div>
        </div>
        <p class="form-hint" style="margin:0;">
          Your current data will be saved as a 1-step backup in case you want to undo.
        </p>
      `,
      [
        { label: "Cancel", onClick: closeModal },
        {
          label: "Load & Replace",
          variant: "primary",
          onClick: () => {
            try {
              localStorage.setItem(BACKUP_KEY, JSON.stringify(state));
            } catch (err) {
              // Ignore backup storage errors
            }
            normalizeState(imported);
            imported.lastSyncedAt = new Date().toISOString();
            state = imported;
            saveState(false);
            applyAppearance();
            closeModal();
            renderAll();
            pushStateToLocalServer();
            showToast("Loaded sync file! (Undo available in ☁️ iCloud Sync)");
          },
        },
      ]
    );
  }

  function openICloudSyncModal() {
    const lastEdit = state.updatedAt ? new Date(state.updatedAt).toLocaleString() : "—";
    const lastSync = state.lastSyncedAt ? new Date(state.lastSyncedAt).toLocaleString() : "Never";
    const isFileProtocol = window.location.protocol === "file:";
    const canPickFolder = Boolean(window.showSaveFilePicker && window.isSecureContext && !isFileProtocol);
    const canShareFile = Boolean(navigator.share && navigator.canShare);
    const syncPath = state.settings.syncFilePath || "";

    openModal(
      "☁️ iCloud Drive JSON Sync",
      `
        <p class="form-hint" style="margin:0;">
          Keep your StartPage identical across <strong>Mac, iPhone, and iPad</strong> using your iCloud Drive folder:
        </p>
        <div class="form-group">
          <label for="sync-path-input">Sync File Path Reference (for Finder ⌘⇧G)</label>
          <div style="display:flex; gap:8px; align-items:center;">
            <input id="sync-path-input" class="form-control" value="${escapeHtml(syncPath)}" placeholder="/Users/you/Library/Mobile Documents/com~apple~CloudDocs/Web-Favorites/startpage-sync.json" />
            <button type="button" id="sync-copy-path-btn" class="pill-btn small">Copy</button>
          </div>
          <span class="form-hint">Browsers require picking the file once via Finder/Files for security. Paste this path into Finder's <strong>⌘⇧G</strong> Go-to-Folder prompt to jump straight there.</span>
        </div>
        <div class="form-group">
          <label>Status</label>
          <div class="form-hint">
            Last local change: <strong>${escapeHtml(lastEdit)}</strong><br/>
            Last iCloud sync: <strong>${escapeHtml(lastSync)}</strong>
            ${localServerInfo ? `<br/>Background Server: <strong>Auto-saving to ${escapeHtml(localServerInfo.sync_file)}</strong>` : ""}
            ${fileHandle ? `<br/>Linked file: <strong>${escapeHtml(fileHandle.name)}</strong> <button type="button" id="sync-unlink-btn" class="text-btn danger" style="padding:0 4px;">Unlink</button>` : ""}
          </div>
        </div>
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${canPickFolder && fileHandle ? `<button id="sync-quick-save-btn" class="pill-btn primary">⬆ Quick Save to ${escapeHtml(fileHandle.name)}</button>` : ""}
          ${canPickFolder && fileHandle ? `<button id="sync-quick-load-btn" class="pill-btn">📂 Quick Load from ${escapeHtml(fileHandle.name)}</button>` : ""}
          ${canPickFolder && !fileHandle ? `<button id="sync-link-btn" class="pill-btn primary">🔗 Link Existing Sync File (Remember Location)</button>` : ""}
          <button id="sync-save-btn" class="pill-btn ${canPickFolder && fileHandle ? "" : !canPickFolder ? "primary" : ""}">${canPickFolder ? "⬆ Save As / Pick iCloud Folder…" : "⬇ Download startpage-sync.json"}</button>
          ${canShareFile ? `<button id="sync-share-btn" class="pill-btn">📤 Share / Save to Files (iPhone, iPad, Safari)</button>` : ""}
          <button id="sync-load-btn" class="pill-btn">📂 Load from iCloud Drive (Files / Finder)</button>
          ${localStorage.getItem(BACKUP_KEY) ? `<button id="sync-undo-btn" class="pill-btn">↩ Undo Last Sync Load</button>` : ""}
          <button id="sync-copy-btn" class="pill-btn">📋 Copy JSON to Clipboard</button>
          <button id="import-html-btn" class="pill-btn">📑 Import Browser Bookmarks (.html)</button>
        </div>
        <p class="form-hint" style="margin:0;">
          ${isFileProtocol
            ? `<strong>Why didn't a folder picker open?</strong> Browsers block folder pickers on <code>file://</code> pages and save downloads straight to your <strong>Downloads</strong> folder. To link an iCloud Drive file directly:<br/>• <strong>Chrome / Edge:</strong> Run via a local server (<code>python3 -m http.server 8080</code> → <code>http://localhost:8080</code>).<br/>• <strong>Safari / Firefox:</strong> Turn on <em>"Ask where to save each file"</em> in browser settings.<br/>• <strong>iPhone / iPad:</strong> Tap <em>Share / Save to Files → iCloud Drive</em>.`
            : `<strong>Tip:</strong> Link your <code>startpage-sync.json</code> once in Chrome/Edge to enable 1-click Quick Save &amp; Quick Load, or on iPhone &amp; iPad tap <em>Share / Save to Files → iCloud Drive</em>.`}
        </p>
      `,
      [{ label: "Close", onClick: closeModal }]
    );

    $("#sync-path-input").addEventListener("change", async (e) => {
      const nextPath = e.target.value.trim();
      state.settings.syncFilePath = nextPath;
      saveState(false);
      if (localServerInfo && nextPath) {
        try {
          const res = await fetch("/api/server-config", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sync_file: nextPath }),
          });
          if (res.ok) {
            const json = await res.json();
            localServerInfo.sync_file = json.sync_file;
            const syncRes = await fetch("/api/sync", { cache: "no-store" });
            const syncJson = await syncRes.json().catch(() => null);
            if (syncRes.ok && syncJson && syncJson.exists && syncJson.data && Array.isArray(syncJson.data.tabs)) {
              openConfirmImportModal(syncJson.data);
            } else if (!syncRes.ok) {
              showToast("Sync server read error: " + (syncJson?.error || syncRes.status));
            } else {
              showToast("Updated sync path (no existing file there yet).");
            }
          }
        } catch (err) {
          // Ignore server config error
        }
      }
    });
    $("#sync-copy-path-btn").addEventListener("click", async () => {
      const val = $("#sync-path-input").value.trim();
      if (!val) return showToast("Enter a sync file path first.");
      try {
        await navigator.clipboard.writeText(val);
        showToast("Copied path! Press ⌘⇧G in Finder picker to paste.");
      } catch (e) {
        showToast("Could not access clipboard.");
      }
    });
    if ($("#sync-unlink-btn")) {
      $("#sync-unlink-btn").addEventListener("click", async () => {
        fileHandle = null;
        await clearStoredFileHandle();
        showToast("Unlinked sync file.");
        openICloudSyncModal();
      });
    }
    if ($("#sync-link-btn")) {
      $("#sync-link-btn").addEventListener("click", linkSyncFile);
    }
    if ($("#sync-quick-save-btn")) {
      $("#sync-quick-save-btn").addEventListener("click", quickSaveToLinkedFile);
    }
    if ($("#sync-quick-load-btn")) {
      $("#sync-quick-load-btn").addEventListener("click", quickLoadFromLinkedFile);
    }
    $("#sync-save-btn").addEventListener("click", saveToICloudJson);
    if ($("#sync-share-btn")) {
      $("#sync-share-btn").addEventListener("click", shareICloudJson);
    }
    $("#sync-load-btn").addEventListener("click", () => $("#icloud-file-input").click());
    if ($("#sync-undo-btn")) {
      $("#sync-undo-btn").addEventListener("click", () => {
        try {
          const backupRaw = localStorage.getItem(BACKUP_KEY);
          if (!backupRaw) return;
          const restored = JSON.parse(backupRaw);
          if (!restored || !Array.isArray(restored.tabs)) return;
          localStorage.removeItem(BACKUP_KEY);
          state = restored;
          saveState(false);
          applyAppearance();
          closeModal();
          renderAll();
          showToast("Restored previous StartPage state!");
        } catch (err) {
          showToast("Could not restore backup.");
        }
      });
    }
    $("#sync-copy-btn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(JSON.stringify(state, null, 2));
        showToast("Copied StartPage JSON to clipboard!");
      } catch (e) {
        showToast("Could not access clipboard.");
      }
    });
    $("#import-html-btn").addEventListener("click", () => $("#bookmarks-html-input").click());
  }

  function markSynced() {
    state.lastSyncedAt = new Date().toISOString();
    saveState(false);
  }

  async function shareICloudJson() {
    const jsonText = JSON.stringify({ ...state, lastSyncedAt: new Date().toISOString() }, null, 2);
    const file = new File([jsonText], "startpage-sync.json", { type: "application/json" });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "StartPage Sync",
        });
        markSynced();
        showToast("Shared startpage-sync.json!");
        closeModal();
        return;
      }
    } catch (e) {
      if (e.name === "AbortError") return;
    }
    showToast("File sharing is not supported in this browser; downloading instead.");
    downloadJsonFallback();
  }

  function downloadJsonFallback() {
    markSynced();
    const jsonText = JSON.stringify(state, null, 2);
    const blob = new Blob([jsonText], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "startpage-sync.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("Downloaded startpage-sync.json — move or save it to iCloud Drive!");
    closeModal();
  }

  async function writeToFileHandle(handle) {
    const syncTime = new Date().toISOString();
    const jsonText = JSON.stringify({ ...state, lastSyncedAt: syncTime }, null, 2);
    const writable = await handle.createWritable();
    await writable.write(jsonText);
    await writable.close();
    state.lastSyncedAt = syncTime;
    saveState(false);
  }

  async function ensureHandlePermission(handle, mode = "readwrite") {
    if (!handle || !handle.queryPermission) return true;
    const opts = { mode };
    if ((await handle.queryPermission(opts)) === "granted") return true;
    return (await handle.requestPermission(opts)) === "granted";
  }

  async function linkSyncFile() {
    if (!window.showOpenFilePicker || !window.isSecureContext) {
      showToast("File linking requires Chrome/Edge over localhost or https.");
      return;
    }
    try {
      const [handle] = await window.showOpenFilePicker({
        types: [{ description: "JSON File", accept: { "application/json": [".json"] } }],
        multiple: false,
      });
      if (!handle) return;
      fileHandle = handle;
      await saveStoredFileHandle(handle);
      showToast(`Linked "${handle.name}"!`);
      openICloudSyncModal();
    } catch (e) {
      if (e.name !== "AbortError") {
        showToast("Could not link sync file.");
      }
    }
  }

  async function quickSaveToLinkedFile() {
    if (!fileHandle) return saveToICloudJson();
    try {
      const ok = await ensureHandlePermission(fileHandle, "readwrite");
      if (!ok) return showToast("Write permission denied for linked file.");
      await writeToFileHandle(fileHandle);
      showToast(`Saved to ${fileHandle.name}!`);
      closeModal();
    } catch (e) {
      showToast("Could not write to linked file; try picking it again.");
    }
  }

  async function quickLoadFromLinkedFile() {
    if (!fileHandle) return $("#icloud-file-input").click();
    try {
      const ok = await ensureHandlePermission(fileHandle, "read");
      if (!ok) return showToast("Read permission denied for linked file.");
      const file = await fileHandle.getFile();
      const text = await file.text();
      const imported = JSON.parse(text);
      if (!imported || !Array.isArray(imported.tabs) || imported.tabs.length === 0) {
        throw new Error("Invalid format");
      }
      openConfirmImportModal(imported);
    } catch (e) {
      showToast("Could not read linked file; try loading via Finder.");
    }
  }

  async function saveToICloudJson() {
    // Use File System Access API if in a secure context (localhost/https)
    if (window.showSaveFilePicker && window.isSecureContext && window.location.protocol !== "file:") {
      try {
        const handle = await window.showSaveFilePicker({
          suggestedName: "startpage-sync.json",
          types: [{ description: "JSON File", accept: { "application/json": [".json"] } }],
        });
        fileHandle = handle;
        await saveStoredFileHandle(handle);
        await writeToFileHandle(handle);
        showToast("Saved & linked to selected iCloud Drive / local folder!");
        closeModal();
        return;
      } catch (e) {
        if (e.name === "AbortError") return;
      }
    }

    downloadJsonFallback();
  }

  // ==========================================================================
  // Settings & Appearance Modal
  // ==========================================================================
  function openSettingsModal() {
    const s = state.settings;
    const swatches = WALLPAPER_PRESETS.map(
      (p) =>
        `<button type="button" class="wallpaper-swatch ${s.wallpaperType === "preset" && s.wallpaperPreset === p.id ? "active" : ""}" data-preset="${p.id}" title="${p.name}" style="background:${p.value}"></button>`
    ).join("");

    openModal(
      "⚙ Settings & Appearance",
      `
        <div class="form-group">
          <label for="set-title">Page Title</label>
          <input id="set-title" class="form-control" value="${escapeHtml(s.title || "StartPage")}" />
        </div>
        <div class="form-group">
          <label for="set-theme">Theme (Adaptive Glassmorphism)</label>
          <select id="set-theme" class="form-control">
            <option value="auto" ${s.theme === "auto" ? "selected" : ""}>Auto (Follow System Light/Dark)</option>
            <option value="dark" ${s.theme === "dark" ? "selected" : ""}>Dark Glass</option>
            <option value="light" ${s.theme === "light" ? "selected" : ""}>Light Glass</option>
            <option value="grey" ${s.theme === "grey" ? "selected" : ""}>Grey Glass</option>
            <option value="vcf-dark" ${s.theme === "vcf-dark" ? "selected" : ""}>VMware VCF Operations Dark Mode</option>
          </select>
        </div>
        <div class="form-group">
          <label>Card Opacity (<span id="op-val">${Math.round((s.glassOpacity ?? 0.58) * 100)}%</span>)</label>
          <input id="set-opacity" type="range" min="0.2" max="0.9" step="0.02" value="${s.glassOpacity ?? 0.58}" />
        </div>
        <div class="form-group">
          <label>Glass Blur (<span id="blur-val">${s.glassBlur ?? 18}px</span>)</label>
          <input id="set-blur" type="range" min="4" max="30" step="1" value="${s.glassBlur ?? 18}" />
        </div>
        <div class="form-group">
          <label>Background Color Theme</label>
          <div class="wallpaper-presets">${swatches}</div>
        </div>
        <div class="form-group">
          <label for="set-news-refresh">News &amp; RSS Auto-Update Interval</label>
          <select id="set-news-refresh" class="form-control">
            <option value="5" ${Number(s.newsRefreshMinutes ?? 15) === 5 ? "selected" : ""}>Every 5 minutes</option>
            <option value="15" ${Number(s.newsRefreshMinutes ?? 15) === 15 ? "selected" : ""}>Every 15 minutes (Recommended)</option>
            <option value="30" ${Number(s.newsRefreshMinutes ?? 15) === 30 ? "selected" : ""}>Every 30 minutes</option>
            <option value="60" ${Number(s.newsRefreshMinutes ?? 15) === 60 ? "selected" : ""}>Every 60 minutes</option>
            <option value="0" ${Number(s.newsRefreshMinutes ?? 15) === 0 ? "selected" : ""}>Manual only (click ↻)</option>
          </select>
        </div>
        <div class="form-group">
          <label for="set-finnhub">Optional Finnhub API Key (for live AVGO stock card prices)</label>
          <input id="set-finnhub" class="form-control" value="${escapeHtml(s.finnhubApiKey || "")}" placeholder="Free key from finnhub.io (or use TradingView embed)" />
        </div>
        ${localServerInfo ? `
        <div class="form-group">
          <label for="set-server-port">Local Background Server Port (1024–65535)</label>
          <div style="display:flex; gap:8px; align-items:center;">
            <input id="set-server-port" type="number" min="1024" max="65535" class="form-control" value="${Number(localServerInfo.port) || 8080}" />
            <button type="button" id="apply-server-port-btn" class="pill-btn primary small">Apply &amp; Restart</button>
          </div>
          <label style="margin-top:6px; font-weight:500;"><input id="set-server-lan" type="checkbox" ${localServerInfo.lan_access !== false ? "checked" : ""} /> Allow iPhone / iPad on same Wi‑Fi (LAN access)</label>
          <span class="form-hint">
            Mac: <code>http://127.0.0.1:${Number(localServerInfo.port) || 8080}</code>
            ${localServerInfo.lan_access !== false && localServerInfo.lan_ip ? ` · iPhone/iPad: <code>http://${escapeHtml(localServerInfo.lan_ip)}:${Number(localServerInfo.port) || 8080}</code>` : ""}
            <br/>Auto-saves to <code>${escapeHtml(localServerInfo.sync_file)}</code>
          </span>
        </div>` : ""}
      `,
      [
        {
          label: "Reset Defaults",
          variant: "danger",
          onClick: () => {
            if (!confirm("Reset all tabs and widgets to defaults?")) return;
            state = createDefaultState();
            saveState();
            applyAppearance();
            closeModal();
            renderAll();
          },
        },
        { label: "Close", variant: "primary", onClick: closeModal },
      ]
    );

    $("#set-title").addEventListener("input", (e) => {
      state.settings.title = e.target.value;
      saveState();
      applyAppearance();
    });
    $("#set-theme").addEventListener("change", (e) => {
      state.settings.theme = e.target.value;
      saveState();
      applyAppearance();
    });
    $("#set-opacity").addEventListener("input", (e) => {
      state.settings.glassOpacity = Number(e.target.value);
      $("#op-val").textContent = Math.round(state.settings.glassOpacity * 100) + "%";
      saveState();
      applyAppearance();
    });
    $("#set-blur").addEventListener("input", (e) => {
      state.settings.glassBlur = Number(e.target.value);
      $("#blur-val").textContent = state.settings.glassBlur + "px";
      saveState();
      applyAppearance();
    });
    document.querySelectorAll(".wallpaper-swatch").forEach((sw) => {
      sw.addEventListener("click", () => {
        state.settings.wallpaperType = "preset";
        state.settings.wallpaperPreset = sw.dataset.preset;
        saveState();
        applyAppearance();
        document.querySelectorAll(".wallpaper-swatch").forEach((x) => x.classList.remove("active"));
        sw.classList.add("active");
      });
    });
    $("#set-news-refresh").addEventListener("change", (e) => {
      state.settings.newsRefreshMinutes = Number(e.target.value);
      saveState();
      renderGrid();
    });
    $("#set-finnhub").addEventListener("change", (e) => {
      state.settings.finnhubApiKey = e.target.value.trim();
      saveState();
      renderGrid();
    });
    if ($("#apply-server-port-btn")) {
      $("#apply-server-port-btn").addEventListener("click", async () => {
        const portVal = Number($("#set-server-port").value);
        const lanAccess = $("#set-server-lan") ? $("#set-server-lan").checked : true;
        if (!Number.isInteger(portVal) || portVal < 1024 || portVal > 65535) {
          return showToast("Port must be between 1024 and 65535.");
        }
        try {
          const res = await fetch("/api/server-config", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ port: portVal, lan_access: lanAccess }),
          });
          const json = await res.json();
          if (!res.ok || !json.ok) {
            return showToast(json.error || "Could not update server settings.");
          }
          if (!json.restarting) {
            return showToast(`Server settings unchanged (port ${portVal}).`);
          }
          localServerInfo.port = portVal;
          localServerInfo.lan_access = lanAccess;
          showToast(`Restarting server on port ${portVal}…`);
          const targetHost = window.location.hostname || "127.0.0.1";
          setTimeout(() => {
            window.location.href = `http://${targetHost}:${portVal}/`;
          }, 1400);
        } catch (err) {
          showToast("Could not reach local server.");
        }
      });
    }
  }

  // ==========================================================================
  // Event Wiring & Initialization
  // ==========================================================================
  function renderAll() {
    renderTabs();
    renderGrid();
  }

  function initEvents() {
    $("#add-tab-btn").addEventListener("click", () => {
      const name = prompt("New tab name:", "New Tab");
      if (!name || !name.trim()) return;
      const newTab = {
        id: uid("tab"),
        name: name.trim(),
        columns: 3,
        widgets: [
          {
            id: uid("w"),
            type: "bookmarks",
            title: name.trim() + " Links",
            icon: "★",
            column: 0,
            config: { openInNewTab: true, items: [] },
          },
        ],
      };
      state.tabs.push(newTab);
      state.activeTabId = newTab.id;
      saveState();
      renderAll();
    });

    const moveActiveTab = (delta) => {
      const activeTab = getActiveTab();
      const idx = state.tabs.findIndex((t) => t.id === activeTab.id);
      const nextIdx = idx + delta;
      if (idx === -1 || nextIdx < 0 || nextIdx >= state.tabs.length) return;
      const [moved] = state.tabs.splice(idx, 1);
      state.tabs.splice(nextIdx, 0, moved);
      saveState();
      renderTabs();
    };

    $("#move-tab-left-btn").addEventListener("click", () => moveActiveTab(-1));
    $("#move-tab-right-btn").addEventListener("click", () => moveActiveTab(1));

    $("#rename-tab-btn").addEventListener("click", () => {
      const tab = getActiveTab();
      const name = prompt("Rename tab:", tab.name);
      if (!name || !name.trim()) return;
      tab.name = name.trim();
      saveState();
      renderTabs();
    });

    $("#delete-tab-btn").addEventListener("click", () => {
      if (state.tabs.length <= 1) return;
      const tab = getActiveTab();
      if (!confirm(`Delete tab "${tab.name}"?`)) return;
      state.tabs = state.tabs.filter((t) => t.id !== tab.id);
      state.activeTabId = state.tabs[0].id;
      saveState();
      renderAll();
    });

    $("#tab-columns-range").addEventListener("input", (e) => {
      const tab = getActiveTab();
      tab.columns = Number(e.target.value);
      $("#tab-columns-value").textContent = String(tab.columns);
      saveState();
      renderGrid();
    });

    const toggleEdit = (force) => {
      editMode = typeof force === "boolean" ? force : !editMode;
      document.body.classList.toggle("edit-mode", editMode);
      $("#edit-mode-btn").setAttribute("aria-pressed", String(editMode));
      $("#tab-controls-bar").classList.toggle("hidden", !editMode);
      renderGrid();
    };

    const setAllWidgetsCollapsed = (collapsed) => {
      const tab = getActiveTab();
      tab.widgets.forEach((w) => {
        w.collapsed = collapsed;
      });
      saveState();
      document.querySelectorAll(".widget-card").forEach((card) => {
        card.classList.toggle("collapsed", collapsed);
        const btn = card.querySelector(".collapse-btn");
        if (btn) {
          btn.title = collapsed ? "Expand widget" : "Collapse widget";
          btn.setAttribute("aria-expanded", String(!collapsed));
        }
      });
    };

    $("#expand-all-btn").addEventListener("click", () => setAllWidgetsCollapsed(false));
    $("#collapse-all-btn").addEventListener("click", () => setAllWidgetsCollapsed(true));
    $("#edit-mode-btn").addEventListener("click", () => toggleEdit());
    $("#done-edit-btn").addEventListener("click", () => toggleEdit(false));
    $("#add-widget-btn").addEventListener("click", openAddWidgetModal);
    $("#icloud-sync-btn").addEventListener("click", openICloudSyncModal);
    $("#settings-btn").addEventListener("click", openSettingsModal);
    $("#toggle-menu-btn").addEventListener("click", () => {
      state.settings.menuCollapsed = !state.settings.menuCollapsed;
      saveState();
      applyMenuCollapsed();
    });
    $("#modal-close-btn").addEventListener("click", closeModal);
    $("#modal-backdrop").addEventListener("click", (e) => {
      if (e.target === $("#modal-backdrop")) closeModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !$("#modal-backdrop").classList.contains("hidden")) {
        closeModal();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        $("#search-input").focus();
        $("#search-input").select();
        return;
      }
      if (
        e.key === "/" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        $("#modal-backdrop").classList.contains("hidden") &&
        !/^(INPUT|TEXTAREA|SELECT)$/i.test(document.activeElement?.tagName || "")
      ) {
        e.preventDefault();
        $("#search-input").focus();
      }
    });

    // Search & Filter Bar
    const renderFilterableWidgets = () => {
      const tab = getActiveTab();
      tab.widgets.forEach((w) => {
        if (w.type !== "bookmarks" && w.type !== "news") return;
        const body = document.querySelector(`.widget-card[data-widget-id="${w.id}"] .widget-body`);
        if (!body) return;
        body.innerHTML = "";
        if (w.type === "bookmarks") {
          renderBookmarksWidget(w, body);
        } else if (w.type === "news") {
          renderNewsWidget(w, body);
        }
      });
    };

    $("#search-engine").addEventListener("change", (e) => {
      state.settings.searchEngine = e.target.value;
      saveState(false);
      if (e.target.value === "filter") {
        searchQuery = $("#search-input").value;
        renderFilterableWidgets();
      } else if (searchQuery) {
        searchQuery = "";
        renderFilterableWidgets();
      }
    });

    $("#search-input").addEventListener("input", (e) => {
      const val = e.target.value;
      $("#search-clear").classList.toggle("hidden", !val);
      const kbdHint = $("#search-kbd-hint");
      if (kbdHint) kbdHint.classList.toggle("hidden", Boolean(val));
      if ($("#search-engine").value === "filter") {
        searchQuery = val;
        clearTimeout(filterDebounceTimer);
        filterDebounceTimer = setTimeout(renderFilterableWidgets, 180);
      }
    });

    $("#search-clear").addEventListener("click", () => {
      clearTimeout(filterDebounceTimer);
      $("#search-input").value = "";
      $("#search-clear").classList.add("hidden");
      const kbdHint = $("#search-kbd-hint");
      if (kbdHint) kbdHint.classList.remove("hidden");
      if (searchQuery) {
        searchQuery = "";
        renderFilterableWidgets();
      }
    });

    $("#search-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const engine = $("#search-engine").value;
      const q = $("#search-input").value.trim();
      if (!q || engine === "filter") return;
      const urls = {
        google: "https://www.google.com/search?q=",
        duckduckgo: "https://duckduckgo.com/?q=",
        bing: "https://www.bing.com/search?q=",
      };
      window.open((urls[engine] || urls.google) + encodeURIComponent(q), "_blank", "noopener,noreferrer");
    });

    $("#icloud-file-input").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(String(reader.result));
          if (!imported || !Array.isArray(imported.tabs) || imported.tabs.length === 0) {
            throw new Error("Invalid format");
          }
          openConfirmImportModal(imported);
        } catch (err) {
          showToast("Invalid StartPage JSON file.");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });

    // Browser Bookmarks HTML Import
    $("#bookmarks-html-input").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const doc = new DOMParser().parseFromString(String(reader.result), "text/html");
        const links = Array.from(doc.querySelectorAll("a[href]"))
          .filter((a) => /^https?:\/\//i.test(a.getAttribute("href")))
          .map((a) => ({
            id: uid("b"),
            name: a.textContent.trim() || getDomain(a.getAttribute("href")),
            url: a.getAttribute("href"),
          }));
        if (links.length === 0) {
          showToast("No web bookmarks found in HTML file.");
          return;
        }
        const tab = getActiveTab();
        tab.widgets.push({
          id: uid("w"),
          type: "bookmarks",
          title: "Imported Bookmarks",
          icon: "📑",
          column: 0,
          config: { openInNewTab: true, items: links },
        });
        saveState();
        closeModal();
        renderGrid();
        showToast(`Imported ${links.length} bookmarks!`);
      };
      reader.readAsText(file);
      e.target.value = "";
    });

    // Keep clock widgets ticking (every 5s, updating time + date) & auto-refresh expired stock widgets (every 30s)
    if (clockTimer) clearInterval(clockTimer);
    clockTimer = setInterval(() => {
      const now = new Date();
      document.querySelectorAll(".clock-display").forEach((el) => {
        const card = el.closest(".widget-card");
        if (!card) return;
        const w = getActiveTab().widgets.find((x) => x.id === card.dataset.widgetId);
        if (w) {
          const timeEl = el.querySelector(".clock-time");
          if (timeEl) {
            timeEl.textContent = now.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              hour12: !w.config.use24h,
            });
          }
          const dateEl = el.querySelector(".clock-date");
          if (dateEl) {
            dateEl.textContent = now.toLocaleDateString([], {
              weekday: "long",
              month: "short",
              day: "numeric",
            });
          }
        }
      });

      // Update Sun widget progress bar and countdown
      document.querySelectorAll(".sun-progress-wrap").forEach((wrap) => {
        const card = wrap.closest(".widget-card");
        if (!card) return;
        const cached = runtimeCache["sun_" + card.dataset.widgetId];
        if (!cached || !cached.data || !cached.data.daily) return;
        const { pct, statusText } = computeSunStatus(cached.data.daily, cached.data.utc_offset_seconds || 0, now.getTime());
        const fill = wrap.querySelector(".sun-progress-fill");
        const statusEl = wrap.querySelector(".sun-status-text");
        if (fill) fill.style.width = `${pct.toFixed(1)}%`;
        if (statusEl) statusEl.textContent = statusText;
      });

      // Auto-refresh Stocks & URL Status widgets when their configured interval elapses
      if (Date.now() - lastStockCheckTs >= 30000) {
        lastStockCheckTs = Date.now();
        getActiveTab()
          .widgets.filter((w) => w.type === "stocks" && w.config.mode !== "tradingview")
          .forEach((w) => {
            const mins = w.config.refreshMinutes !== undefined ? Number(w.config.refreshMinutes) : 15;
            if (mins <= 0 || !w.config.symbols || w.config.symbols.length === 0) return;
            const firstSym = w.config.symbols[0].symbol;
            const cached = runtimeCache["quote_" + firstSym];
            if (!cached || Date.now() - cached.ts >= mins * 60 * 1000) {
              const card = document.querySelector(`.widget-card[data-widget-id="${w.id}"] .widget-body`);
              if (card) {
                card.innerHTML = "";
                renderStocksWidget(w, card);
              }
            }
          });

        getActiveTab()
          .widgets.filter((w) => w.type === "stockchart")
          .forEach((w) => {
            const mins = w.config.refreshMinutes !== undefined ? Number(w.config.refreshMinutes) : 15;
            if (mins <= 0) return;
            const sym = (w.config.activeSymbol || getStockChartSymbols(w)[0] || "AVGO").trim().toUpperCase();
            const rng = STOCK_CHART_RANGES[w.config.range] ? w.config.range : "1D";
            const cached = runtimeCache[`stockchart_${sym}_${rng}`];
            if (!cached || Date.now() - cached.ts >= mins * 60 * 1000) {
              const card = document.querySelector(`.widget-card[data-widget-id="${w.id}"] .widget-body`);
              if (card) {
                card.innerHTML = "";
                renderStockChartWidget(w, card);
              }
            }
          });

        getActiveTab()
          .widgets.filter((w) => w.type === "urlstatus")
          .forEach((w) => {
            const mins = w.config.refreshMinutes !== undefined ? Number(w.config.refreshMinutes) : 5;
            if (mins <= 0 || !w.config.urls || w.config.urls.length === 0) return;
            const cached = runtimeCache["urlstatus_" + w.id];
            if (!cached || Date.now() - cached.ts >= mins * 60 * 1000) {
              const card = document.querySelector(`.widget-card[data-widget-id="${w.id}"] .widget-body`);
              if (card) {
                card.innerHTML = "";
                renderUrlStatusWidget(w, card);
              }
            }
          });

        getActiveTab()
          .widgets.filter((w) => w.type === "news")
          .forEach((w) => {
            const mins = getNewsRefreshMinutes(w);
            if (mins <= 0) return;
            const topics = Array.isArray(w.config.topics) ? w.config.topics : ["AI & Tech"];
            const activeTopic = topics.length
              ? (topics.includes(w.config.activeTopic) ? w.config.activeTopic : topics[0])
              : "";
            const cleanRss = (w.config.customRssUrl || "").trim();
            const count = Math.max(1, Math.min(10, Number(w.config.maxItems) || 7));
            const cached = runtimeCache["news_" + activeTopic + "_" + cleanRss + "_" + count];
            if (!cached || Date.now() - cached.ts >= mins * 60 * 1000) {
              const card = document.querySelector(`.widget-card[data-widget-id="${w.id}"] .widget-body`);
              if (card) {
                card.innerHTML = "";
                renderNewsWidget(w, card);
              }
            }
          });
      }
    }, 5000);

    // Sync changes made in other open StartPage browser tabs
    window.addEventListener("storage", (e) => {
      if (e.key === CACHE_KEY && e.newValue) {
        try {
          runtimeCache = JSON.parse(e.newValue);
        } catch (err) {
          // Ignore malformed cache
        }
        return;
      }
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const nextState = JSON.parse(e.newValue);
          if (!nextState || !Array.isArray(nextState.tabs) || nextState.tabs.length === 0) return;
          const currentTabId = state.activeTabId;
          state = nextState;
          if (state.tabs.some((t) => t.id === currentTabId)) {
            state.activeTabId = currentTabId;
          }
          applyAppearance();
          updateSyncIndicator();
          renderAll();
        } catch (err) {
          // Ignore malformed state
        }
      }
    });
  }

  // Boot
  applyAppearance();
  updateSyncIndicator();
  initEvents();
  localServerReady = detectLocalServer();
  renderAll();
  loadStoredFileHandle().then((handle) => {
    if (handle) fileHandle = handle;
  });
})();
