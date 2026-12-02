"""Servidor local de BIMO (solo para desarrollo).

Igual que `python -m http.server 8780`, pero le pide al navegador que no
guarde copias: así siempre se ve la versión actual de cada archivo.
Uso:  python servidor.py   →   http://localhost:8780
"""
import http.server

PUERTO = 8780


class SinCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    print(f"BIMO en http://localhost:{PUERTO}  (Ctrl+C para detener)")
    http.server.ThreadingHTTPServer(("", PUERTO), SinCache).serve_forever()
