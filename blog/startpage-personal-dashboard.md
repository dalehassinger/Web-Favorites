### StartPage: My Browser Start Page Became a Personal Dashboard 🚀

Every morning I open the same things. My favorite links, the weather for the places I care about, a few stocks, and the VMware blogs I follow. That was a lot of browser tabs and a bookmarks bar that kept getting longer. So I built one page that has all of it.

I call it StartPage. It started as a simple favorites page and kept growing. It runs on GitHub Pages, and anyone can use it. I wanted to share it with the vCommunity.

---

#### What is StartPage? 💡

StartPage is a personal start page and dashboard that runs in your browser. One page, organized into tabs, with widgets you add, move, and configure:

- **Favorites** | Links organized into subject sections (General, Social, AI, Blog...) inside one widget
- **Weather** | Multiple cities in one widget, with current conditions, a 3-day forecast, and 12 hours of hourly forecast
- **Sun** | Sunrise, sunset, daylight hours, and a countdown to the next one
- **Stock Detail & Chart** | Apple Stocks style chart with `1D` through `5Y` ranges and key stats
- **Stocks & Crypto Watchlist** | A compact list of tickers with price and daily change
- **Custom News** | Topic chips or any RSS feed
- **URL Status** | `OK` / `Down` checks for websites and homelab hosts
- **Quick Notes**, **Clock & Date**, and **Custom Embed**

There is no build step and no framework. It is three files: `index.html`, `styles.css`, and `app.js`. There is also an optional Python server for Mac users who want automatic iCloud Drive sync.

---

#### Doesn't This Already Exist?

Yes. Homelab dashboards like [Dashy](https://dashy.to), [Homarr](https://homarr.dev), and [Homepage](https://gethomepage.dev) are great projects, and a lot of people in the vCommunity run them.

I wanted something smaller. No Docker, no YAML config files, and nothing to install to try it. Open a URL, add your links, and start using it. Everything is configured from the page itself.

---

#### How It Works 🔧

There are two ways to run it.

**Hosted on GitHub Pages.** Your favorites, tabs, and settings are saved in your own browser's `localStorage`. Nothing is sent to GitHub.

**Browser → localStorage**

**Local server on your Mac.** `server.py` serves the same page and saves every change to a `startpage-sync.json` file in iCloud Drive. Your iPhone and iPad can use it over your home Wi-Fi.

**Browser → server.py (on your Mac) → iCloud Drive `startpage-sync.json`**

Why a local server? A web page can't write to a file in iCloud Drive by itself. A browser also can't read most RSS feeds or stock data from other sites directly, because of browser security rules (CORS). `server.py` handles both. It uses only the Python 3 standard library, so there is nothing to `pip install`.

---

#### Main Tab | Weather, Favorites, and Stocks 📊

This is the tab I look at the most. Weather for five cities, with one click to switch between them. Favorites with my link sections across the top. A Stock Detail card for the tickers I watch, and a watchlist under it.

#### Main Tab (Screen Shot):

![Image](images/startpage-main.jpg)

---

#### News Tab 📰

Four News widgets, one per column. Each widget has topic chips. Click a chip and it pulls the latest headlines for that topic from Google News. Each widget remembers which topic you picked last.

#### News Tab (Screen Shot):

![Image](images/startpage-news.jpg)

---

#### Blogs Tab

This is where I keep up with the vCommunity. Each widget is an RSS feed:

- [William Lam](https://williamlam.com)
- [Brock Peterson](https://www.brockpeterson.com)
- [Cosmin Trif](https://cosmin.us)
- [Virtually Speaking Podcast](https://www.vspeakingpodcast.com)
- Anthropic and OpenAI news

If a blog has an RSS feed, you can add it. Each widget shows when it last updated and refreshes on its own.

#### Blogs Tab (Screen Shot):

![Image](images/startpage-blogs.jpg)

---

#### Stocks Tab | Stock Detail & Chart 📈

The Stock Detail widget is my favorite. Pick a ticker and a range from `1D` to `5Y`. You get an area chart with a hover tooltip, plus `Open`, `High`, `Low`, `Vol`, `52W H/L`, and `Prev Close`. It also shows pre-market and after-hours quotes.

One widget can hold many tickers as pills, or you can give each ticker its own widget like I did here.

#### Stocks Tab (Screen Shot):

![Image](images/startpage-stocks.jpg)

---

#### Lab Tab | URL Status 🟢

I wanted a quick look at my homelab without opening vCenter. The URL Status widget checks a list of URLs on a schedule and shows `OK` or `Not Working`.

- Public websites are checked through a status service that returns the HTTP code
- Local and LAN URLs are checked directly from your browser
  * For a local URL, `OK` means the host answered. The browser can't read the status code for these.

It's a simple design, but it answers the question I actually have in the morning. Is the lab up?

#### Lab Tab (Screen Shot):

![Image](images/startpage-lab.jpg)

---

#### Edit Mode ✏️

Click **✎** to enter Edit Mode.

- Drag widgets by their handle to reorder them or move them to another column
- Set the number of columns per tab, from `1` to `6`
- Move tabs left or right with the **‹** and **›** arrows, or drag tabs in the top bar
- Rename or delete the current tab

#### Edit Mode (Screen Shot):

![Image](images/startpage-edit-mode.jpg)

---

#### Add Widget

Click **＋ Widget** to add any of the 10 widget types to the current tab.

#### Add Widget (Screen Shot):

![Image](images/startpage-add-widget.jpg)

---

#### Widget Settings 🎨

Every widget has a **⋯** button for its settings. A few options work the same on every widget:

- **Page / Tab** | Move the widget to another tab without setting it up again
- **Card Shade / Color** | `Auto`, `Neutral`, `Blue`, `Indigo`, `Teal`, `Emerald`, `Amber`, `Rose`, or `Violet`
- **Title and Icon** | Any text and any emoji

The Weather settings shown here also let you add, remove, and reorder cities.

#### Widget Settings (Screen Shot):

![Image](images/startpage-widget-settings.jpg)

---

#### iPhone and iPad 📱

On a phone the page collapses to one column, and the search bar stays at the top. With `server.py` running and LAN access turned on, open your Mac's address on your iPhone or iPad. Edits made on the phone save to the same iCloud Drive file.

In Safari, **Share → Add to Home Screen** makes it feel like an app.

#### iPhone (Screen Shot):

![Image](images/startpage-mobile.jpg)

---

#### Your Data Stays Yours 🔒

- **GitHub only hosts the app files.** Your favorites, notes, stocks, and settings are never stored on GitHub.
- **Hosted page:** everything is saved in your own browser's `localStorage`. I can't see it.
- **Local server:** everything is saved to the `startpage-sync.json` path you choose. `.gitignore` excludes `startpage-sync.json` and `server-config.json`, so they never end up in a Git repo.
- **LAN access is optional.** Turn it off in **⚙ Settings** and the server only listens on `127.0.0.1`.
- **Some features call public services.** Weather comes from Open-Meteo, link icons come from Google's favicon service, and stock quotes use public sources when `server.py` isn't running. Those services see the requests the page makes.

---

#### Wish List | How Did I Do? ✅

- ✅ Tabs, columns, and drag-and-drop layout
- ✅ Favorites with sections, plus browser bookmark `.html` import
- ✅ Multi-city weather and sunrise / sunset
- ✅ Stock Detail charts and a watchlist
- ✅ News topics and RSS feeds
- ✅ URL Status checks for the homelab
- ✅ iCloud Drive sync across Mac, iPhone, and iPad
- ⏳ TODO: add what you want to build next

Not bad for a few days of work. The first commit was November 28.

---

#### Try It 🔗

**Option 1 | Hosted page (no setup):**

1. Go to [https://dalehassinger.github.io/Web-Favorites/](https://dalehassinger.github.io/Web-Favorites/)
2. Click **✎** to set up your tabs and columns
3. Click **＋ Widget** to add widgets
4. Click **☁️ iCloud Sync** to save a `startpage-sync.json` file you can load on your other devices

**Option 2 | Run it on your Mac with automatic iCloud Drive sync:**

1. Clone or download the repo from [https://github.com/dalehassinger/Web-Favorites](https://github.com/dalehassinger/Web-Favorites)
2. Open Terminal in the repo folder
3. Install the background service. It starts now and every time you log in.

```bash
./manage-service.sh install
```

Results:

```
TODO: paste output
```

Check the service, and get the URLs for your Mac and your iPhone or iPad:

```bash
./manage-service.sh status
```

Results:

```
Service com.web-favorites.startpage is loaded.
	state = running
	pid = 64898
		state = active
		state = active
	job state = running
Mac URL:    http://127.0.0.1:8088
LAN IP:     192.168.100.218
iPhone/iPad: http://192.168.100.218:8088
```

- My server runs on port `8088`. The default is `8080`, and you can change it in **⚙ Settings → Local Background Server Port**.

| Task | Command |
| --- | --- |
| Install and start | `./manage-service.sh install` |
| Status and URLs | `./manage-service.sh status` |
| Restart | `./manage-service.sh restart` |
| Stop and remove | `./manage-service.sh uninstall` |

---

#### Gotchas ⚠️

- **macOS may block the service from reaching iCloud Drive.**
- If `~/Library/Logs/StartPage/stderr.log` shows `Operation not permitted`, give **Full Disk Access** to `/Library/Developer/CommandLineTools/usr/bin/python3` in **System Settings → Privacy & Security → Full Disk Access**. Then run `./manage-service.sh restart`.

- **URL Status shows `Not Working` for a lab host that is up.**
- Lab hosts use self-signed certificates. Open the URL once in the same browser and accept the certificate. After that the check works.

- **A stock shows `Unavailable`.**
- Without `server.py`, quotes come from free public sources that limit how often you can ask. Wait a few minutes and click **↻**. You can also add a free Finnhub API key in **⚙ Settings**. Clicking the row still opens the quote on Yahoo Finance.

- **Opening `index.html` as a file works, but saving to a folder doesn't.**
- Browsers block folder pickers on `file://` pages. Use the hosted page, or run `server.py`.

---

#### For the Techies 🤓

- Plain HTML, CSS, and JavaScript. No framework and no build step.
- `app.js` is about 4,300 lines, `styles.css` is about 1,900 lines
- `server.py` uses only the Python 3 standard library. It serves the page and adds `/api/sync`, `/api/rss`, and `/api/stock-detail`.
- A macOS LaunchAgent keeps `server.py` running, and the server reloads itself when the file changes
- Weather and sunrise / sunset from [Open-Meteo](https://open-meteo.com). No API key needed.
- Hosted on GitHub Pages straight from the `main` branch
- TODO: how AI was used in the build

I always appreciate feedback. Let me know what you like, and what you would add next. See you in the vCommunity!
