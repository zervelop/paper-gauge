"""Serve the browser suite on loopback and run it with headless Firefox."""
import http.server
import os
import pathlib
import subprocess
import tempfile
import threading

ROOT = pathlib.Path(__file__).resolve().parent.parent
os.chdir(ROOT)
done = threading.Event()
status = []
pdf = []

class Handler(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        if self.path != "/result":
            self.send_error(404)
            return
        data = self.rfile.read(int(self.headers["Content-Length"]))
        if data.startswith(b"%PDF-"):
            pdf.append(data)
            self.send_response(204)
            self.end_headers()
            return
        status.append(data.decode())
        self.send_response(204)
        self.end_headers()
        done.set()

with http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    with tempfile.TemporaryDirectory(prefix="paper-gauge-firefox-") as profile:
        url = f"http://127.0.0.1:{server.server_port}/tests/browser.html"
        proc = subprocess.Popen(
            ["firefox", "--headless", "--no-remote", "--profile", profile, url],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        try:
            if not done.wait(30):
                raise SystemExit("Firefox suite returned no result.")
        finally:
            proc.terminate()
            proc.wait(timeout=10)
    print(status[0])
    if pdf and len(__import__("sys").argv) == 2:
        pathlib.Path(__import__("sys").argv[1]).write_bytes(pdf[0])
    raise SystemExit(not status[0].startswith("PASS:"))
