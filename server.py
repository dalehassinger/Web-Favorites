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
import sys
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

APP_DIR = Path(__file__).resolve().parent
CONFIG_FILE = APP_DIR / "server-config.json"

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


def load_config():
    cfg = {"port": DEFAULT_PORT, "sync_file": DEFAULT_SYNC_FILE, "lan_access": True}
    if CONFIG_FILE.exists():
        try:
            data = json.loads(CONFIG_FILE.read_text(encoding="utf-8"))
            if isinstance(data.get("port"), int) and 1024 <= data["port"] <= 65535:
                cfg["port"] = data["port"]
            if isinstance(data.get("sync_file"), str) and data["sync_file"].strip():
                cfg["sync_file"] = data["sync_file"].strip()
            if isinstance(data.get("lan_access"), bool):
                cfg["lan_access"] = data["lan_access"]
        except Exception:
            pass
    return cfg


def save_config(cfg):
    tmp = CONFIG_FILE.with_suffix(".tmp")
    tmp.write_text(json.dumps(cfg, indent=2) + "\n", encoding="utf-8")
    os.replace(tmp, CONFIG_FILE)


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

        if parsed.path in ("/server-config.json", "/server.py", "/manage-service.sh"):
            self._send_json(403, {"ok": False, "error": "Forbidden"})
            return

        if parsed.path in ("/favicon.ico", "/apple-touch-icon.png", "/apple-touch-icon-precomposed.png"):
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
            if not target.exists() and "." not in Path(parsed.path).name:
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
                    cfg["sync_file"] = body["sync_file"].strip()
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
                    # Exit after flushing response so launchd KeepAlive restarts on the new port
                    def _restart():
                        time.sleep(0.4)
                        os.kill(os.getpid(), signal.SIGTERM)

                    threading.Thread(target=_restart, daemon=True).start()
            except Exception as exc:
                self._send_json(400, {"ok": False, "error": str(exc)})
            return

        self._send_json(404, {"ok": False, "error": "Not found"})

    def log_message(self, format, *args):
        # Quiet request logging for background service
        pass


def main():
    mimetypes.add_type("application/manifest+json", ".webmanifest")
    cfg = load_config()
    if not CONFIG_FILE.exists():
        save_config(cfg)
    port = int(os.environ.get("STARTPAGE_PORT", cfg["port"]))
    bind_host = "0.0.0.0" if cfg["lan_access"] else "127.0.0.1"
    server = ThreadingHTTPServer((bind_host, port), StartPageHandler)
    print(f"StartPage server listening on http://{bind_host}:{port}", flush=True)

    def _shutdown(signum, frame):
        threading.Thread(target=server.shutdown, daemon=True).start()

    signal.signal(signal.SIGTERM, _shutdown)
    signal.signal(signal.SIGINT, _shutdown)
    try:
        server.serve_forever()
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
