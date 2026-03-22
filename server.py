#!/usr/bin/env python3
"""
Local launcher server for the portfolio demos.
Listens on http://localhost:5678 and launches native apps.

Usage:
    python3 portfolio/server.py

Keep it running while you browse the portfolio.
"""

import http.server
import subprocess
import os
import sys
import json
import threading

PORT = 5678
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

APPS = {
    "ocr": {
        "path": os.path.join(BASE, "ProjetS3_OCR_CafeVanille", "Projet"),
        "bin":  "./main",
        "name": "OCR CafeVanille",
    },
    "42sh": {
        "path": os.path.join(BASE, "epita-ing-assistants-acu-42sh-2028-toulouse-06"),
        "bin":  None,   # opened via Terminal
        "name": "42sh",
    },
}


def launch_ocr():
    app = APPS["ocr"]
    if not os.path.isfile(os.path.join(app["path"], "main")):
        return False, f"Binary not found: {app['path']}/main"
    subprocess.Popen(["./main"], cwd=app["path"])
    return True, "launched"


def launch_42sh():
    app = APPS["42sh"]
    sh_path = app["path"]

    # Try to find binary
    candidates = [
        os.path.join(sh_path, "42sh"),
        os.path.join(sh_path, "src", "42sh"),
        os.path.join(sh_path, "build", "42sh"),
    ]
    binary = next((c for c in candidates if os.path.isfile(c)), None)

    if sys.platform == "darwin":
        if binary:
            # macOS: open Terminal and run the shell
            script = f'tell app "Terminal" to do script "cd {sh_path} && {binary}"'
        else:
            # Not built — open terminal in project dir with build instructions
            script = (
                f'tell app "Terminal" to do script "'
                f'cd {sh_path} && echo \\"42sh not built. Run: autoreconf -i && ./configure && make\\"'
                f'"'
            )
        subprocess.Popen(["osascript", "-e", script])
        return True, "opened terminal"

    elif sys.platform.startswith("linux"):
        if binary:
            for term in ["gnome-terminal", "xterm", "konsole"]:
                try:
                    subprocess.Popen([term, "--", binary], cwd=sh_path)
                    return True, "launched"
                except FileNotFoundError:
                    continue
        return False, "could not open terminal"

    return False, "unsupported platform"


class Handler(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        # CORS headers for local dev
        if self.path == "/ping":
            self.respond(200, {"status": "ok"})

        elif self.path == "/launch/ocr":
            ok, msg = launch_ocr()
            self.respond(200 if ok else 500, {"status": "ok" if ok else "error", "msg": msg})

        elif self.path == "/launch/42sh":
            ok, msg = launch_42sh()
            self.respond(200 if ok else 500, {"status": "ok" if ok else "error", "msg": msg})

        else:
            self.respond(404, {"status": "not found"})

    def respond(self, code, data):
        body = json.dumps(data).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, fmt, *args):
        print(f"  {self.address_string()}  {fmt % args}")


if __name__ == "__main__":
    print(f"\n  Portfolio launcher — running on http://localhost:{PORT}")
    print(f"  Base directory: {BASE}")
    print(f"\n  Endpoints:")
    print(f"    GET /ping        — health check")
    print(f"    GET /launch/ocr  — launch OCR GTK app")
    print(f"    GET /launch/42sh — open 42sh in Terminal")
    print(f"\n  Press Ctrl+C to stop.\n")

    server = http.server.HTTPServer(("localhost", PORT), Handler)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n  Stopped.")
        server.shutdown()
