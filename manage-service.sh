#!/usr/bin/env bash
set -euo pipefail

LABEL="com.web-favorites.startpage"
APP_DIR="$(cd "$(dirname "$0")" && pwd)"
PLIST_PATH="$HOME/Library/LaunchAgents/${LABEL}.plist"
LOG_DIR="$HOME/Library/Logs/StartPage"
PYTHON_BIN="$(command -v python3)"
UID_NUM="$(id -u)"

cmd="${1:-install}"

install_service() {
  mkdir -p "$HOME/Library/LaunchAgents" "$LOG_DIR"
  cat > "$PLIST_PATH" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>${LABEL}</string>
  <key>ProgramArguments</key>
  <array>
    <string>${PYTHON_BIN}</string>
    <string>${APP_DIR}/server.py</string>
  </array>
  <key>WorkingDirectory</key>
  <string>${APP_DIR}</string>
  <key>RunAtLoad</key>
  <true/>
  <key>KeepAlive</key>
  <true/>
  <key>StandardOutPath</key>
  <string>${LOG_DIR}/stdout.log</string>
  <key>StandardErrorPath</key>
  <string>${LOG_DIR}/stderr.log</string>
</dict>
</plist>
EOF

  launchctl bootout "gui/${UID_NUM}/${LABEL}" 2>/dev/null || true
  launchctl bootstrap "gui/${UID_NUM}" "$PLIST_PATH"
  echo "Installed and started ${LABEL}."
  echo "Plist: ${PLIST_PATH}"
  echo "Logs:  ${LOG_DIR}"
}

uninstall_service() {
  launchctl bootout "gui/${UID_NUM}/${LABEL}" 2>/dev/null || true
  rm -f "$PLIST_PATH"
  echo "Stopped and removed ${LABEL}."
}

status_service() {
  if launchctl print "gui/${UID_NUM}/${LABEL}" >/dev/null 2>&1; then
    echo "Service ${LABEL} is loaded."
    launchctl print "gui/${UID_NUM}/${LABEL}" | grep -E "state =|pid =" || true
  else
    echo "Service ${LABEL} is not loaded."
  fi

  local lan_ip
  lan_ip="$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || "$PYTHON_BIN" -c 'import socket; s=socket.socket(socket.AF_INET,socket.SOCK_DGRAM); s.connect(("8.8.8.8",80)); print(s.getsockname()[0]); s.close()' 2>/dev/null || echo "unavailable")"
  local port="8080"
  local lan_access="True"
  if [ -f "${APP_DIR}/server-config.json" ]; then
    port="$("$PYTHON_BIN" -c "import json; d=json.load(open('${APP_DIR}/server-config.json')); print(d.get('port', 8080))" 2>/dev/null || echo "8080")"
    lan_access="$("$PYTHON_BIN" -c "import json; d=json.load(open('${APP_DIR}/server-config.json')); print(d.get('lan_access', True))" 2>/dev/null || echo "True")"
  fi

  echo "Mac URL:    http://127.0.0.1:${port}"
  if [ "$lan_access" = "True" ]; then
    echo "LAN IP:     ${lan_ip}"
    echo "iPhone/iPad: http://${lan_ip}:${port}"
  else
    echo "LAN Access: disabled (localhost only)"
  fi
}

case "$cmd" in
  install)   install_service ;;
  uninstall) uninstall_service ;;
  restart)   launchctl kickstart -k "gui/${UID_NUM}/${LABEL}" && echo "Restarted ${LABEL}." ;;
  status)    status_service ;;
  *)
    echo "Usage: $0 {install|uninstall|restart|status}"
    exit 1
    ;;
esac
