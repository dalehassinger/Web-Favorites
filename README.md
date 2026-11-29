# StartPage — Personal Web Favorites & Dashboard

A lightweight, zero-build personal start page with adaptive glassmorphism UI, multi-column tabs, local + hourly weather, auto-refreshing stock/crypto tickers (including `AVGO`), custom topic news, and **iCloud Drive JSON Sync** across Mac, iPhone, and iPad.

![StartPage Main tab: two weather cards, sunrise and sunset, collapsed link groups, a reminder note and a 12-stock watchlist](docs/screenshots/dashboard-dark.jpg)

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
    <td width="50%"><img src="docs/screenshots/blogs-news.jpg" alt="Blogs | News tab with VMware community blog feeds and topic-based tech headlines" /></td>
    <td width="50%"><img src="docs/screenshots/lab-status.jpg" alt="Lab tab with URL Status cards showing OK for ESX hosts, VCF management and a NAS" /></td>
  </tr>
  <tr>
    <td align="center"><strong>Blogs | News</strong>: RSS blog feeds and topic headlines</td>
    <td align="center"><strong>Lab</strong>: URL Status checks for homelab hosts</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/edit-mode.jpg" alt="Edit mode with drag handles, column slider and rename or delete tab controls" /></td>
    <td width="50%"><img src="docs/screenshots/add-widget.jpg" alt="Add Widget picker listing all widget types" /></td>
  </tr>
  <tr>
    <td align="center"><strong>Edit mode</strong>: drag widgets, set columns, rename tabs</td>
    <td align="center"><strong>Add Widget</strong> picker</td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/mobile.jpg" alt="StartPage on an iPhone-sized screen" width="300" /><br/>
  <strong>iPhone</strong> layout: single column with the search bar kept visible
</p>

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

To run StartPage automatically in the background on macOS (with port control in **⚙ Settings** and automatic saving to `~/Library/Mobile Documents/com~apple~CloudDocs/Web-Favorites/startpage-sync.json`):

```bash
./manage-service.sh install    # Install & start LaunchAgent (auto-starts at login)
./manage-service.sh status     # Check service status
./manage-service.sh restart    # Restart service
./manage-service.sh uninstall  # Stop & remove LaunchAgent
```

Once running, open `http://127.0.0.1:8080` (or change the port anytime in **⚙ Settings → Local Background Server Port**).

---

## Syncing Across Devices via iCloud Drive

All changes auto-save immediately in your browser's `localStorage` (and sync live across multiple open StartPage browser tabs). To sync across Desktop, iPhone, and iPad:

1. Click **☁️ iCloud Sync** in the top bar.
2. Save `startpage-sync.json` to your **iCloud Drive** (on iPhone/iPad, tap **📤 Share / Save to Files → iCloud Drive**).
3. On your other device, click **☁️ iCloud Sync → 📂 Load from iCloud Drive** and select `startpage-sync.json` (shows a timestamp comparison before replacing, and keeps a 1-step **↩ Undo Last Sync Load** backup).

---

## Widgets & Features

- **Multiple Favorites Groups**: Add multiple **Favorites Group** widgets, drag single favorites between groups (or reorder within a group), or use **Edit → Favorites Group** on iPhone/iPad. Supports automatic favicons and unlimited `.html` browser bookmark imports.
- **Local & Hourly Weather**: Uses browser geolocation (or a custom city in `⋯` settings) via Open-Meteo with °F/°C toggle, 3-day forecast, and a timezone-accurate 12-hour scrollable hourly forecast.
- **Sun (Sunrise & Sunset)**: Displays local or custom-city sunrise, sunset, total daylight hours, a live daylight progress bar, and a countdown to the next sunrise or sunset using Open-Meteo.
- **Stocks & Crypto (`AVGO`, `AAPL`, `NVDA`, `BTC-USD`, etc.)**:
  - Automatically pulls live stock & crypto quotes with no API key required (with optional Finnhub key in **⚙ Settings** or **TradingView Embed** mode in `⋯` settings).
  - Configurable auto-refresh interval in `⋯` settings (**15 min**, **30 min**, **5 min**, **60 min**, or **Manual**).
- **Custom News & RSS**: Pick your own topic chips (`AI & Tech`, `Semiconductors`, `Finance`, etc.) or leave topics blank and use a Custom RSS Feed URL, with configurable article count (**1–10**).
- **Clock & Date** (live time + date updates), **Quick Notes**, and **Custom Embed** widgets (supports custom height `120–1200px` and spanning **`1–6` columns**).
- **Collapsible Layout & Controls**:
  - Collapse or expand individual widgets (`▾` / `▸` or click the widget title) — state is remembered and synced.
  - **Open All Widgets** (`⊞`) and **Collapse All Widgets** (`⊟`) buttons in the top menu.
  - Collapse/expand the top control buttons (`▴` / `▾`) while keeping the **Search / Filter** bar visible (great on iPhone).
  - **Edit Mode (`✎`)**: Adjust columns per tab (`1–6`, non-destructive to existing widgets), drag widgets to reorder or move between columns, and confirm before deleting any widget.
- **Adaptive Glassmorphism UI**: **Auto (System)**, **Dark Glass**, **Light Glass**, **Grey Glass**, and **VMware VCF Operations Dark Mode** themes, adjustable card opacity & blur, and curated color/gradient background themes.
