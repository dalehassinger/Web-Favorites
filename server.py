#!/usr/bin/env python3
"""
Lightweight local background server for StartPage (Web-Favorites).
Serves static files and provides /api/sync + /api/server-config endpoints
so any browser (including Firefox and Safari) can auto-save to iCloud Drive.
Zero third-party dependencies — uses Python 3 standard library only.
"""

import json
import mimetypes
import os
import signal
import socket
import ssl
import sys
import threading
import time
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse

APP_DIR = Path(__file__).resolve().parent
SCRIPT_PATH = Path(__file__).resolve()
CONFIG_FILE = APP_DIR / "server-config.json"
_active_server = None
_reload_requested = False

DEFAULT_PORT = 8080
DEFAULT_SYNC_FILE = str(
    Path.home()
    / "Library/Mobile Documents/com~apple~CloudDocs/Web-Favorites/startpage-sync.json"
)


def get_lan_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return socket.gethostname()


def normalize_sync_path(raw_path):
    p = Path(str(raw_path).strip()).expanduser()
    if p.is_dir() or str(raw_path).rstrip().endswith("/") or p.suffix.lower() != ".json":
        p = p / "startpage-sync.json"
    return str(p)


def load_config():
    cfg = {"port": DEFAULT_PORT, "sync_file": DEFAULT_SYNC_FILE, "lan_access": True}
    if CONFIG_FILE.exists():
        try:
            data = json.loads(CONFIG_FILE.read_text(encoding="utf-8"))
            if isinstance(data.get("port"), int) and 1024 <= data["port"] <= 65535:
                cfg["port"] = data["port"]
            if isinstance(data.get("sync_file"), str) and data["sync_file"].strip():
                cfg["sync_file"] = normalize_sync_path(data["sync_file"])
            if isinstance(data.get("lan_access"), bool):
                cfg["lan_access"] = data["lan_access"]
        except Exception:
            pass
    return cfg


def save_config(cfg):
    tmp = CONFIG_FILE.with_suffix(".tmp")
    tmp.write_text(json.dumps(cfg, indent=2) + "\n", encoding="utf-8")
    os.replace(tmp, CONFIG_FILE)


def _parse_pub_ts(date_str):
    if not date_str:
        return 0
    s = date_str.strip()
    try:
        dt = parsedate_to_datetime(s)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.timestamp()
    except Exception:
        pass
    try:
        dt = datetime.fromisoformat(s.replace("Z", "+00:00"))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.timestamp()
    except Exception:
        return 0


def fetch_rss_feed(rss_url):
    req = urllib.request.Request(
        rss_url,
        headers={
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) StartPage/1.0",
            "Accept": "application/rss+xml, application/atom+xml, application/xml, text/xml, */*",
        },
    )
    ctx = ssl.create_default_context()
    with urllib.request.urlopen(req, timeout=10, context=ctx) as resp:
        xml_bytes = resp.read()
    root = ET.fromstring(xml_bytes)

    def _local(tag):
        return tag.split("}", 1)[-1] if "}" in tag else tag

    def _child_text(parent, *names):
        for child in parent:
            if _local(child.tag) in names and child.text:
                return child.text.strip()
        return ""

    feed_title = ""
    items = []
    root_name = _local(root.tag)

    if root_name == "rss" or root.find("channel") is not None:
        channel = root.find("channel") or root
        feed_title = _child_text(channel, "title")
        for item in channel:
            if _local(item.tag) != "item":
                continue
            title = _child_text(item, "title")
            link = _child_text(item, "link")
            pub_date = _child_text(item, "pubDate", "date", "published", "updated")
            author = _child_text(item, "source", "creator", "author") or feed_title
            if title and link:
                items.append(
                    {
                        "title": title,
                        "link": link,
                        "pubDate": pub_date,
                        "author": author,
                        "_ts": _parse_pub_ts(pub_date),
                    }
                )
    elif root_name == "feed":
        feed_title = _child_text(root, "title")
        for entry in root:
            if _local(entry.tag) != "entry":
                continue
            title = _child_text(entry, "title")
            link = ""
            for child in entry:
                if _local(child.tag) == "link":
                    rel = child.attrib.get("rel", "alternate")
                    href = child.attrib.get("href", "")
                    if href and (rel == "alternate" or not link):
                        link = href
            pub_date = _child_text(entry, "published", "updated")
            author_el = next((c for c in entry if _local(c.tag) == "author"), None)
            author = (_child_text(author_el, "name") if author_el is not None else "") or feed_title
            if title and link:
                items.append(
                    {
                        "title": title,
                        "link": link,
                        "pubDate": pub_date,
                        "author": author,
                        "_ts": _parse_pub_ts(pub_date),
                    }
                )

    items.sort(key=lambda x: x["_ts"], reverse=True)
    for it in items:
        it.pop("_ts", None)
    return {"status": "ok", "feed": {"title": feed_title}, "items": items}


def fetch_yahoo_chart(symbol, range_str="1d", interval_str="5m"):
    from urllib.parse import quote

    sym = quote(symbol.strip().upper(), safe="-^=.")
    rng = quote(range_str, safe="")
    iv = quote(interval_str, safe="")
    url = (
        f"https://query1.finance.yahoo.com/v8/finance/chart/{sym}"
        f"?range={rng}&interval={iv}&includePrePost=true"
    )
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) StartPage/1.0",
            "Accept": "application/json",
        },
    )
    ctx = ssl.create_default_context()
    with urllib.request.urlopen(req, timeout=10, context=ctx) as resp:
        return json.loads(resp.read().decode("utf-8"))


class StartPageHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(APP_DIR), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()

    def _send_json(self, status, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self):
        length = int(self.headers.get("Content-Length", "0") or 0)
        if length <= 0 or length > 10 * 1024 * 1024:
            return None
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/server-info":
            cfg = load_config()
            self._send_json(
                200,
                {
                    "ok": True,
                    "port": cfg["port"],
                    "sync_file": cfg["sync_file"],
                    "lan_access": cfg["lan_access"],
                    "lan_ip": get_lan_ip(),
                    "pid": os.getpid(),
                },
            )
            return

        if parsed.path == "/api/sync":
            cfg = load_config()
            sync_path = Path(cfg["sync_file"]).expanduser()
            if not sync_path.exists():
                self._send_json(200, {"ok": True, "exists": False, "data": None})
                return
            try:
                data = json.loads(sync_path.read_text(encoding="utf-8"))
                self._send_json(200, {"ok": True, "exists": True, "data": data})
            except Exception as exc:
                self._send_json(500, {"ok": False, "error": str(exc)})
            return

        if parsed.path == "/api/rss":
            qs = parse_qs(parsed.query)
            rss_url = (qs.get("url") or [""])[0].strip()
            if not rss_url.startswith(("http://", "https://")):
                self._send_json(400, {"status": "error", "error": "Invalid RSS URL"})
                return
            try:
                self._send_json(200, fetch_rss_feed(rss_url))
            except Exception as exc:
                self._send_json(502, {"status": "error", "error": str(exc)})
            return

        if parsed.path == "/api/stock-detail":
            qs = parse_qs(parsed.query)
            symbol = (qs.get("symbol") or [""])[0].strip().upper()
            range_str = (qs.get("range") or ["1d"])[0].strip()
            interval_str = (qs.get("interval") or ["5m"])[0].strip()
            if not symbol:
                self._send_json(400, {"ok": False, "error": "Missing symbol"})
                return
            try:
                data = fetch_yahoo_chart(symbol, range_str, interval_str)
                self._send_json(200, {"ok": True, "data": data})
            except Exception as exc:
                self._send_json(502, {"ok": False, "error": str(exc)})
            return

        if parsed.path in ("/server-config.json", "/server.py", "/manage-service.sh"):
            self._send_json(403, {"ok": False, "error": "Forbidden"})
            return

        if parsed.path.startswith("/local-file/"):
            rel_path = unquote(parsed.path[len("/local-file"):])
            target_file = Path(rel_path).resolve()
            if target_file.is_dir():
                target_file = target_file / "index.html"
            if not target_file.exists() or not target_file.is_file():
                self._send_json(404, {"ok": False, "error": f"File not found: {target_file}"})
                return
            try:
                data = target_file.read_bytes()
                ctype, _ = mimetypes.guess_type(str(target_file))
                self.send_response(200)
                self.send_header("Content-Type", ctype or "application/octet-stream")
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)
            except Exception as exc:
                self._send_json(403, {"ok": False, "error": str(exc)})
            return

        if parsed.path.startswith("/favicon") or parsed.path.startswith("/apple-touch-icon"):
            self.send_response(204)
            self.end_headers()
            return

        if parsed.path.startswith("/Web-Favorites/"):
            rel = parsed.path[len("/Web-Favorites/"):]
            self.path = "/" + (rel or "index.html")
        elif parsed.path == "/Web-Favorites":
            self.path = "/index.html"
        elif not parsed.path.startswith("/api/"):
            target = (APP_DIR / parsed.path.lstrip("/")).resolve()
            if not target.exists():
                print(f"[404->index] {self.path}", file=sys.stderr, flush=True)
                self.path = "/index.html"

        super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/sync":
            try:
                payload = self._read_json_body()
                if not isinstance(payload, dict) or not isinstance(payload.get("tabs"), list):
                    self._send_json(400, {"ok": False, "error": "Invalid StartPage JSON"})
                    return
                cfg = load_config()
                sync_path = Path(cfg["sync_file"]).expanduser()
                sync_path.parent.mkdir(parents=True, exist_ok=True)
                tmp = sync_path.with_suffix(".json.tmp")
                tmp.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
                os.replace(tmp, sync_path)
                self._send_json(200, {"ok": True, "sync_file": str(sync_path)})
            except Exception as exc:
                self._send_json(500, {"ok": False, "error": str(exc)})
            return

        if parsed.path == "/api/server-config":
            try:
                body = self._read_json_body() or {}
                cfg = load_config()
                old_port = cfg["port"]
                old_lan = cfg["lan_access"]
                if "port" in body:
                    new_port = int(body["port"])
                    if not (1024 <= new_port <= 65535):
                        self._send_json(400, {"ok": False, "error": "Port must be between 1024 and 65535"})
                        return
                    cfg["port"] = new_port
                if "sync_file" in body and isinstance(body["sync_file"], str) and body["sync_file"].strip():
                    cfg["sync_file"] = normalize_sync_path(body["sync_file"])
                if "lan_access" in body and isinstance(body["lan_access"], bool):
                    cfg["lan_access"] = body["lan_access"]
                save_config(cfg)
                needs_restart = cfg["port"] != old_port or cfg["lan_access"] != old_lan
                self._send_json(
                    200,
                    {
                        "ok": True,
                        "port": cfg["port"],
                        "sync_file": cfg["sync_file"],
                        "lan_access": cfg["lan_access"],
                        "restarting": needs_restart,
                    },
                )
                if needs_restart:
                    def _restart():
                        global _reload_requested
                        time.sleep(0.3)
                        _reload_requested = True
                        if _active_server is not None:
                            _active_server.shutdown()

                    threading.Thread(target=_restart, daemon=True).start()
            except Exception as exc:
                self._send_json(400, {"ok": False, "error": str(exc)})
            return

        self._send_json(404, {"ok": False, "error": "Not found"})

    def log_message(self, format, *args):
        # Quiet request logging for background service
        pass


def main():
    global _active_server, _reload_requested
    _reload_requested = False
    mimetypes.add_type("application/manifest+json", ".webmanifest")
    cfg = load_config()
    if not CONFIG_FILE.exists():
        save_config(cfg)
    port = int(os.environ.get("STARTPAGE_PORT", cfg["port"]))
    bind_host = "0.0.0.0" if cfg["lan_access"] else "127.0.0.1"
    ThreadingHTTPServer.allow_reuse_address = True
    server = ThreadingHTTPServer((bind_host, port), StartPageHandler)
    _active_server = server
    print(f"StartPage server listening on http://{bind_host}:{port}", flush=True)

    start_mtime = SCRIPT_PATH.stat().st_mtime

    def _watch_self():
        global _reload_requested
        while not _reload_requested:
            time.sleep(2.0)
            try:
                mtime = SCRIPT_PATH.stat().st_mtime
                if mtime != start_mtime:
                    source = SCRIPT_PATH.read_text(encoding="utf-8")
                    compile(source, str(SCRIPT_PATH), "exec")
                    _reload_requested = True
                    server.shutdown()
                    break
            except Exception:
                pass

    threading.Thread(target=_watch_self, daemon=True).start()

    def _shutdown(signum, frame):
        threading.Thread(target=server.shutdown, daemon=True).start()

    signal.signal(signal.SIGTERM, _shutdown)
    signal.signal(signal.SIGINT, _shutdown)
    try:
        server.serve_forever()
    finally:
        server.server_close()
        if _reload_requested:
            os.execv(sys.executable, [sys.executable, str(SCRIPT_PATH)])


if __name__ == "__main__":
    main()
