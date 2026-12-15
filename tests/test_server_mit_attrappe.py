"""Startet server.py; mit FAKE_KI=1 wird Claude durch eine Attrappe ersetzt."""
import os, sys, json, threading
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import server
from http.server import ThreadingHTTPServer

if os.environ.get("FAKE_KI") == "1":
    os.environ["KI_AKTIV"] = "1"
    class Block:  # nachgebildete Antwortbausteine
        def __init__(s, t): s.type, s.text = "text", t
    class Resp:
        def __init__(s, d, stop="end_turn"): s.content, s.stop_reason = [Block(json.dumps(d))], stop
    class FakeMessages:
        def create(s, **kw):
            q = kw["messages"][0]["content"].lower()
            assert kw["fallbacks"] == "default" and "enum" in json.dumps(kw["output_config"])
            ids = kw["output_config"]["format"]["schema"]["properties"]["treffer"]["items"]["enum"]
            assert "untermiete" not in ids and "mietbescheinigung" not in ids, ids
            if "vierbeiner" in q: return Resp({"treffer": ["tierhaltung"], "antwort": "KI: Für einen Hund brauchen Sie eine Zustimmung (Formular Tierhaltung)."})
            if "erfinde" in q: return Resp({"treffer": ["gibtsnicht", "ruhezeiten"], "antwort": "x"})
            if "verweigern" in q: return Resp({}, stop="refusal")
            if "beides" in q: return Resp({"treffer": ["schluessel", "reparatur"], "antwort": "soll leer werden"})
            return Resp({"treffer": [], "antwort": ""})
    class FakeClient:
        beta = type("B", (), {"messages": FakeMessages()})()
    orig = server.frage_claude
    server.frage_claude = lambda f, e, client=None: orig(f, e, client=FakeClient())

server.logging.basicConfig(level="INFO")
port = int(os.environ.get("PORT", "8000"))
ThreadingHTTPServer(("127.0.0.1", port), server.Handler).serve_forever()
