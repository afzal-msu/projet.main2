# Network Information Viewer (Web-only)

This is a web-only implementation of the "Network Information Viewer" built with HTML, CSS and JavaScript.

Overview
- Modern Motu Patlu themed dashboard UI that displays network-related information available to web browsers.
- Exports reports to JSON, CSV and TXT.
- Real-time-ish refresh, connectivity checker, simple speed test, device info panel.

Limitations
- Browsers cannot access sensitive OS-level network details (MAC addresses, open ports, interfaces, active connections, default gateway, DNS servers, subnet masks).
- Those items are marked as "Requires local app" in the UI. For full system-level data, run a local backend (Python/Electron/Node) that exposes those endpoints.

Files
- index.html — main UI
- css/style.css — styles & Motu Patlu theme
- js/app.js — main application logic (class-based)
- assets/ — placeholder assets and illustrations
- icons/ — placeholder icons

Run locally
1. Open `index.html` directly in a modern browser.
2. Or serve via a simple HTTP server (recommended) to avoid CORS when fetching external endpoints:

```bash
python -m http.server 8000
# then open http://localhost:8000
```

Windows, Linux, Kali instructions
- Windows: double-click `index.html` or serve via Python's HTTP server.
- Linux / Kali: run `python3 -m http.server 8000` and open `http://localhost:8000`.

Next steps to add full network access
- Build a small local backend in Python (psutil, netifaces, socket) that serves a JSON API. Then the web UI can request full data.
- Or package this as an Electron app and call native Node APIs to gather system network info.

Credits
- Designed for a B.Sc Cyber Security final-year mini project demo. UI theme inspired by Motu Patlu colours for a fun yet professional look.
