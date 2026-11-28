"""
El oído de Piko como servicio, para que el puente le pregunte.

    python servidor.py                     # en 127.0.0.1:4710
    python servidor.py --puerto 4720

    GET  /salud                            ¿ya cargó el modelo?
    POST /evaluar?formas=[...]&exigencia=normal
         cuerpo: un WAV PCM de 16 bits     → JSON con lo que oyó y la nota

Escucha sólo en 127.0.0.1: el que habla con los navegadores es el puente
(robot/panel/server.js), que valida lo que llega y reenvía. Este proceso no
tiene que quedar a la vista de la red del aula.

**La app también lo usa**, por un túnel de Cloudflare (`tunel.yml`): el túnel
corre en esta misma PC y llega a 127.0.0.1, así que no hace falta abrir nada a
la red. Por eso contesta CORS (la app web pregunta desde otro dominio) y
limita cuántos audios acepta por minuto de cada dirección: es lo único que
queda a la vista de internet, y lo que cuesta es el tiempo del modelo.

El modelo tarda en cargar (unos segundos y casi 4 GB). Se carga aparte, así
`/salud` contesta desde el principio y el panel puede mostrar «cargando» en vez
de nada.
"""

from __future__ import annotations

import argparse
import json
import os
import threading
import time
import warnings
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

warnings.filterwarnings("ignore")
AQUI = Path(__file__).parent
os.environ.setdefault("HF_HOME", str(AQUI / "modelos"))

from comparar import EXIGENCIAS  # noqa: E402  (después de fijar HF_HOME)

LARGO_MAXIMO = 4 * 1024 * 1024     # ~2 min de WAV a 16 kHz: de sobra para una palabra
FORMAS_MAXIMAS = 6

ORIGENES = os.environ.get("PIKO_OIDO_ORIGENES", "*")   # quién puede preguntar desde un navegador
POR_MINUTO = int(os.environ.get("PIKO_OIDO_POR_MINUTO", "20"))  # audios por dirección y minuto

estado = {"listo": False, "error": None, "modelo": None, "carga_s": None}
pedidos_recientes: dict[str, list[float]] = {}
oido = None
turno = threading.Lock()          # el modelo atiende de a uno


def cargar():
    global oido
    try:
        from oido import MODELO, IDIOMA, Oido
        estado["modelo"] = f"{MODELO} ({IDIOMA})"
        oido = Oido()
        estado["carga_s"] = round(oido.segundos_de_carga, 1)
        estado["listo"] = True
        print(f"Oído listo: {estado['modelo']} en {estado['carga_s']} s", flush=True)
    except Exception as e:  # sin modelo descargado, sin memoria…
        estado["error"] = str(e)
        print(f"No se pudo cargar el oído: {e}", flush=True)


def demasiados(quien: str) -> bool:
    """Si esa dirección ya mandó más de POR_MINUTO audios en el último minuto."""
    ahora = time.time()
    lista = [t for t in pedidos_recientes.get(quien, []) if ahora - t < 60]
    if len(lista) >= POR_MINUTO:
        pedidos_recientes[quien] = lista
        return True
    lista.append(ahora)
    pedidos_recientes[quien] = lista
    if len(pedidos_recientes) > 2000:      # que no crezca para siempre
        pedidos_recientes.clear()
    return False


class Atender(BaseHTTPRequestHandler):
    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", ORIGENES)
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Max-Age", "600")

    def _json(self, codigo, datos):
        cuerpo = json.dumps(datos, ensure_ascii=False).encode()
        self.send_response(codigo)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(cuerpo)))
        self.send_header("Cache-Control", "no-store")
        self._cors()
        self.end_headers()
        self.wfile.write(cuerpo)

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_GET(self):
        if urlparse(self.path).path == "/salud":
            return self._json(200, estado)
        self._json(404, {"error": "no está"})

    def do_POST(self):
        url = urlparse(self.path)
        if url.path != "/evaluar":
            return self._json(404, {"error": "no está"})
        if not estado["listo"]:
            return self._json(503, {"error": estado["error"] or "el modelo todavía está cargando"})
        # Detrás del túnel, la dirección real viene en la cabecera de Cloudflare.
        quien = self.headers.get("CF-Connecting-IP") or self.client_address[0]
        if demasiados(quien):
            return self._json(429, {"error": "demasiados audios seguidos; esperá un minuto"})

        q = parse_qs(url.query)
        try:
            formas = json.loads(q.get("formas", ["[]"])[0])
            assert isinstance(formas, list) and formas and all(isinstance(f, str) for f in formas)
        except Exception:
            return self._json(400, {"error": "formas tiene que ser una lista de textos"})
        formas = [f[:80] for f in formas[:FORMAS_MAXIMAS] if f.strip()]
        exigencia = q.get("exigencia", ["normal"])[0]
        if exigencia not in EXIGENCIAS:
            exigencia = "normal"

        largo = int(self.headers.get("Content-Length") or 0)
        if not 44 < largo <= LARGO_MAXIMO:
            return self._json(400, {"error": "falta el audio o es demasiado largo"})
        wav = self.rfile.read(largo)

        try:
            with turno:
                resultado = oido.evaluar(wav, formas, exigencia)
        except Exception as e:
            return self._json(400, {"error": f"no se pudo evaluar: {e}"})
        print(f"«{' / '.join(formas)}» → oyó «{resultado.get('oyo', '')}»: {resultado['veredicto']}", flush=True)
        self._json(200, resultado)

    def log_message(self, *args):  # el puente ya lleva su propio registro
        pass


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--puerto", type=int, default=4710)
    args = ap.parse_args()
    threading.Thread(target=cargar, daemon=True).start()
    print(f"Oído en http://127.0.0.1:{args.puerto} (cargando el modelo…)", flush=True)
    HTTPServer(("127.0.0.1", args.puerto), Atender).serve_forever()
