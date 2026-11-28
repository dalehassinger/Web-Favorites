# StartPage — Personal Web Favorites & Dashboard

A lightweight, zero-build personal start page with adaptive glassmorphism UI, multi-column tabs, local weather, stock/crypto tickers (including `AVGO`), custom topic news, and **iCloud Drive JSON Sync** across Mac, iPhone, and iPad.

## Quick Start (Local)

1. Open `index.html` directly in **Safari**, **Firefox**, or **Chrome** (or run a local server such as `python3 -m http.server 8080`).
2. To access the same page on **Mac, iPhone, and iPad**, copy this folder into **iCloud Drive** (e.g. `iCloud Drive/StartPage/`):
   - On **Mac**: Open `index.html` from iCloud Drive in Safari, Chrome, or Firefox and set it as your homepage / new tab.
   - On **iPhone / iPad**: Open the **Files** app → `iCloud Drive/StartPage/index.html` (or host it privately/locally and use **Share → Add to Home Screen** in Safari).

## Syncing Across Devices via iCloud Drive

All changes auto-save immediately in your browser's `localStorage`. To sync across Desktop, iPhone, and iPad:

1. Click **☁️ iCloud Sync** in the top bar.
2. Click **Save to iCloud Drive (`startpage-sync.json`)** and save the file into `iCloud Drive/StartPage/startpage-sync.json`.
3. On your other device, click **☁️ iCloud Sync → Load from iCloud Drive** and select `startpage-sync.json`.

## Widgets Included

- **Favorites / Bookmarks**: Add, edit, delete, and filter links with automatic favicons. Supports importing standard `.html` browser bookmark exports.
- **Local Weather**: Uses browser geolocation (or a custom city in widget `⋯` settings) via Open-Meteo (no API key required).
- **Stocks & Crypto (`AVGO`, `AAPL`, `NVDA`, `BTC-USD`, etc.)**:
  - **TradingView Embed mode** (in widget `⋯` settings): Live prices with zero API key needed.
  - **Native Glass Cards mode**: Live crypto via CoinGecko + live US stocks via an optional free [Finnhub](https://finnhub.io/) API key in **⚙ Settings**.
- **Custom News**: Pick your own topics (`AI & Tech`, `Semiconductors`, `Finance`, etc.) or add a custom RSS feed URL.
- **Clock & Date**, **Quick Notes**, and **Custom Embed** widgets.
