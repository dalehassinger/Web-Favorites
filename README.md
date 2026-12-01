# StartPage — Personal Web Favorites & Dashboard

A lightweight, zero-build personal start page with adaptive glassmorphism UI, multi-column tabs, local + hourly weather, auto-refreshing stock/crypto tickers (including `AVGO`), custom topic news, and **iCloud Drive JSON Sync** across Mac, iPhone, and iPad.

![StartPage Main tab: multi-city weather, sectioned Favorites, a Stock Detail chart, a stock watchlist, a reminder note and sunrise and sunset](docs/screenshots/dashboard-dark.jpg)

## Live Web Page

- **Live StartPage (GitHub Pages):** https://dalehassinger.github.io/Web-Favorites/
- **GitHub Repository:** https://github.com/dalehassinger/Web-Favorites

### Using the Hosted Page (For Any User — No Setup Required)
Anyone is welcome to use https://dalehassinger.github.io/Web-Favorites/ (from https://github.com/dalehassinger/Web-Favorites) directly as their personal start page, or fork the repo to host their own copy:
- **Your data stays 100% private to you:** Everything you add (favorites, tabs, notes, stocks, news topics, and appearance settings) is saved only in **your own browser's `localStorage`**.
- **Sync across your own devices:** Use **☁️ iCloud Sync** to save and load your own private `startpage-sync.json` file in your iCloud Drive (or any local folder). The site owner and other users cannot see your data.

> **Privacy Note:** GitHub only hosts the generic app files (`index.html`, `styles.css`, `app.js`). Your personal favorites, notes, stocks, and settings are **never** stored on GitHub—`.gitignore` excludes `startpage-sync.json`, which stays private in your **iCloud Drive** and browser `localStorage`.

---

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/news.jpg" alt="News tab with four topic-based headline widgets" /></td>
    <td width="50%"><img src="docs/screenshots/blogs.jpg" alt="Blogs tab with VMware community blogs, Anthropic and OpenAI news, and a podcast feed" /></td>
  </tr>
  <tr>
    <td align="center"><strong>News</strong>: 4 columns of topic headlines with clickable topic chips</td>
    <td align="center"><strong>Blogs</strong>: RSS feeds from blogs, vendors and podcasts</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/stocks.jpg" alt="Stocks tab with three Stock Detail and Chart widgets showing intraday charts and key stats" /></td>
    <td width="50%"><img src="docs/screenshots/lab-status.jpg" alt="Lab tab with URL Status cards for ESX hosts, VCF management and a NAS" /></td>
  </tr>
  <tr>
    <td align="center"><strong>Stocks</strong>: Stock Detail &amp; Chart cards with 1D–5Y ranges</td>
    <td align="center"><strong>Lab</strong>: URL Status checks for homelab hosts</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/edit-mode.jpg" alt="Edit mode with drag handles, tab reorder arrows, column slider and rename or delete tab controls" /></td>
    <td width="50%"><img src="docs/screenshots/add-widget.jpg" alt="Add Widget picker listing all widget types, including Stock Detail and URL Status" /></td>
  </tr>
  <tr>
    <td align="center"><strong>Edit mode</strong>: drag widgets, reorder tabs, set columns</td>
    <td align="center"><strong>Add Widget</strong> picker</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/widget-settings.jpg" alt="Widget Settings for the Weather widget with page selector, card color swatches and reorderable locations" /></td>
    <td width="50%" align="center"><img src="docs/screenshots/mobile.jpg" alt="StartPage on an iPhone-sized screen" width="260" /></td>
  </tr>
  <tr>
    <td align="center"><strong>Widget Settings</strong>: move to another page, card colors, locations</td>
    <td align="center"><strong>iPhone</strong> layout: single column with the search bar kept visible</td>
  </tr>
</table>

---

## Step-by-Step: Host on GitHub Pages (Works on Desktop, iPhone & iPad)

Hosting on GitHub Pages gives you an `https://` URL that works in **Firefox, Safari, and Chrome** on **Mac, iPhone, and iPad** (including Firefox on iOS, which cannot open local `file://` HTML files from iCloud Drive).

### 1. Create a Repository on GitHub
1. Sign in to [GitHub](https://github.com) and click **＋ → New repository**.
2. Name it `Web-Favorites` (Public or Private—note that free GitHub accounts require a Public repo for GitHub Pages, which is safe because no personal data is in the repo).
3. Leave **"Add a README"** unchecked, then click **Create repository**.

### 2. Push This Folder to GitHub
Open Terminal in `/Users/dalehassinger/Documents/GitHub/Web-Favorites` and run:

```bash
git init
git add .
git commit -m "Initial StartPage setup"
git branch -M main
git remote add origin https://github.com/dalehassinger/Web-Favorites.git
git push -u origin main
```

*(Double-check that `startpage-sync.json` is listed in `.gitignore` so it is never pushed.)*

### 3. Enable GitHub Pages
1. Open your repository on GitHub and go to **Settings → Pages** (in the left sidebar).
2. Under **Build and deployment → Source**, select **Deploy from a branch**.
3. Under **Branch**, choose **`main`** and **`/ (root)`**, then click **Save**.
4. Wait ~1–2 minutes and refresh the **Settings → Pages** page—your live URL (`https://dalehassinger.github.io/Web-Favorites/`) will appear at the top.
5. Update the **Live Web Page** link at the top of this `README.md` with your actual URL.

### 4. Open on iPhone, iPad & Desktop
- **iPhone / iPad (Firefox, Safari, Chrome):** Open your GitHub Pages URL and bookmark it (or in Safari tap **Share → Add to Home Screen**).
- **Load your personal favorites:** Tap **☁️ iCloud Sync → 📂 Load from iCloud Drive** and select your `startpage-sync.json` from the iOS Files app / macOS Finder.

---

## Quick Start (Local Only)

- Open `index.html` directly in **Safari**, **Firefox**, or **Chrome** on Mac, or run a local server (`python3 server.py` → `http://127.0.0.1:8080`) for automatic iCloud Drive JSON sync in **Firefox, Safari, and Chrome**.

### Run as a macOS Background Service (Auto-Start + Auto-Save to iCloud Drive)

To run StartPage automatically in the background on macOS (with port control, LAN access for iPhone/iPad on the same Wi‑Fi, direct uncached RSS/stock fetching, and automatic saving to `~/Library/Mobile Documents/com~apple~CloudDocs/Web-Favorites/startpage-sync.json`):

```bash
./manage-service.sh install    # Install & start LaunchAgent (auto-starts at login)
./manage-service.sh status     # Check service status + Mac & iPhone/iPad URLs
./manage-service.sh restart    # Restart service
./manage-service.sh uninstall  # Stop & remove LaunchAgent
```

Once running, open `http://127.0.0.1:8080` (or change the port and toggle **iPhone/iPad LAN access** anytime in **⚙ Settings → Local Background Server Port**). `server.py` automatically reloads itself if updated.

> **macOS Privacy Tip:** If `launchd` reports `Operation not permitted` in `~/Library/Logs/StartPage/stderr.log`, grant **Full Disk Access** to `/Library/Developer/CommandLineTools/usr/bin/python3` in **System Settings → Privacy & Security → Full Disk Access**, then run `./manage-service.sh restart`.

---

## Syncing Across Devices via iCloud Drive

All changes auto-save immediately in your browser's `localStorage` (and sync live across multiple open StartPage browser tabs). When running via `server.py`, edits from Mac, iPhone, or iPad also auto-save directly to your iCloud Drive `startpage-sync.json`. To sync manually:

1. Click **☁️ iCloud Sync** in the top bar.
2. Save `startpage-sync.json` to your **iCloud Drive** (in Chrome/Edge on `localhost` or `https://`, you can link your `startpage-sync.json` once for 1-click **Quick Save** & **Quick Load**; on iPhone/iPad, tap **📤 Share / Save to Files → iCloud Drive**).
3. You can also save your preferred **Sync File Path Reference** and click **Copy** to paste it into macOS Finder’s `⌘⇧G` dialog.
4. On your other device, click **☁️ iCloud Sync → 📂 Load from iCloud Drive** and select `startpage-sync.json` (shows a timestamp comparison before replacing, and keeps a 1-step **↩ Undo Last Sync Load** backup).

---

## Widgets & Features

- **Multi-Section Favorites Groups**: Organize links into multiple subject sections inside a single **Favorites Group** widget with clickable & drag-to-reorder subject pills, drag-and-drop links between groups, automatic favicons, and `.html` browser bookmark imports.
- **Multi-Location Local & Hourly Weather**: Track multiple cities in one Weather widget with clickable & drag-to-reorder city pills, Open-Meteo current conditions, 3-day forecast, 12-hour scrollable hourly forecast, °F/°C toggle, and last-updated timestamp.
- **Stock Detail & Chart (Apple Stocks Style)**: Track multiple tickers in one interactive card (`AVGO`, `AAPL`, `NVDA`, etc.) with drag-to-reorder ticker pills, regular + after-hours/pre-market quotes, `1D`–`5Y` SVG area chart with hover tooltip, key stats (`Open`, `High`, `Low`, `Vol`, `52W H/L`, `Prev Close`), and `1–6` column span.
- **Stocks & Crypto Watchlist (`AVGO`, `AAPL`, `NVDA`, `BTC-USD`, etc.)**:
  - Automatically pulls live stock & crypto quotes with no API key required (with optional Finnhub key in **⚙ Settings** or **TradingView Embed** mode in `⋯` settings).
  - Configurable auto-refresh interval in `⋯` settings (**5**, **15**, **30**, **60 min**, or **Manual**).
- **Custom News & RSS**: Pick your own topic chips (`AI & Tech`, `Semiconductors`, `Finance`, etc.) or use a Custom RSS Feed URL with configurable article count (**1–10**), `Updated` timestamp, direct uncached RSS fetching when running `server.py`, and configurable global (**⚙ Settings**) + per-widget (**`⋯`**) auto-update intervals.
- **URL Status Monitor**: Monitor public and local/LAN URLs with `OK` / `Down` status pills and configurable check intervals.
- **Sun (Sunrise & Sunset)**, **Clock & Date** (live time + date updates), **Quick Notes**, and **Custom Embed** widgets (supports custom height `120–1200px` and spanning **`1–6` columns**).
- **Tab & Widget Management**:
  - **Reorder Tabs**: Drag tabs directly in the top bar (or use `‹` / `›` in Edit Mode).
  - **Move Widgets Between Pages**: Move any existing widget to another page/tab in **`⋯` Widget Settings** without re-entering its configuration.
  - **Collapsible Layout & Controls**: Collapse/expand individual widgets (`▾` or click title), **Open All** / **Collapse All** in the top bar, and **Edit Mode (`✎`)** to adjust columns (`1–6`) and drag widgets.
  - **Keyboard Shortcuts**: Press **`⌘K`** (or **`/`**) to focus Search/Filter, and **`Escape`** to close modals.
- **Modern Adaptive Glassmorphism UI**: **Auto (System)**, **Dark Glass**, **Light Glass**, **Grey Glass**, and **VMware VCF Operations Dark Mode** themes, per-widget **Card Shade / Color** swatches (`Auto`, `Neutral`, `Blue`, `Indigo`, `Teal`, `Emerald`, `Amber`, `Rose`, `Violet`), adjustable card opacity & blur, and curated background themes.
