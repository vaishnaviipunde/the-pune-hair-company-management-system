"""Serve The Pune Hair Company (tphc) and print clickable links in terminal."""
import functools
import http.server
import pathlib
import socketserver

ROOT = pathlib.Path(__file__).resolve().parent
PORT = 8080


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()


handler = functools.partial(QuietHandler, directory=str(ROOT))
socketserver.TCPServer.allow_reuse_address = True

print("\nThe Pune Hair Company is running!")
print(f"  Customer Website  : http://localhost:{PORT}/index.html")
print(f"  Staff Admin Portal: http://localhost:{PORT}/admin.html")
print("  Press Ctrl+C to stop.\n")

with socketserver.TCPServer(("", PORT), handler) as httpd:
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
