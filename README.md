# Mieter-Chatbot (Prototyp)

Ein Chat, der Standardfragen von Mieterinnen und Mietern beantwortet, nur mit freigegebenen Texten aus `daten.json`. Mit eingeschalteter KI versteht Claude auch frei formulierte Fragen; ohne KI arbeitet eine Stichwortsuche. Eingaben werden nicht gespeichert.

**Stand:** Prototyp mit erfundenen Beispieltexten. Nicht für echte Mieterinnen und Mieter freigegeben. Beschreibung: [BESCHREIBUNG.md](BESCHREIBUNG.md), Tests: [TESTFAELLE.md](TESTFAELLE.md), Bewertung: [EINSATZREIFE.md](EINSATZREIFE.md).

## Starten

Voraussetzung: Python 3.13 (oder neuer, mit Sicherheitssupport).

Ohne KI (nur Stichwortsuche), keine Installation nötig:

```bash
python server.py
```

Dann im Browser http://127.0.0.1:8000 öffnen.

Mit KI (Claude):

1. Pakete installieren, am besten in einer eigenen Umgebung:
   ```bash
   python -m venv .venv
   .venv\Scripts\activate        (Windows)   bzw.   source .venv/bin/activate
   pip install --require-hashes -r requirements.txt
   ```
2. Zugang einrichten: `ant auth login` ausführen (Anmeldung im Browser, kein Schlüssel nötig) oder einen API-Schlüssel in `.env` eintragen.
3. `.env.example` nach `.env` kopieren und `KI_AKTIV=1` setzen.
4. `python server.py` starten.

Ist die KI nicht erreichbar oder lehnt sie ab, antwortet der Chat automatisch über die Stichwortsuche.

## Antworten pflegen

Alle Inhalte stehen in `daten.json`. Ein Eintrag erscheint nur, wenn `status` auf `Freigegeben` steht und `id`, `thema`, `stichworte` und `antwort` gefüllt sind. Der Standardhinweis für Fragen ohne Treffer steht unter `standardhinweis`. Nach einer Änderung die Seite neu laden.

## Dateien

| Datei | Inhalt |
|-------|--------|
| index.html, style.css, app.js | Oberfläche, Prüfung auf persönliche Daten, Stichwortsuche |
| server.py | Lokaler Server; reicht Fragen an Claude weiter, hält den Schlüssel |
| daten.json | Antwortkatalog (Beispieltexte) |
| requirements.txt | Exakt gepinnte Pakete mit Prüfsummen (geprüft am 15.12.2026: keine bekannten Lücken, alle mindestens 14 Tage alt) |
| tests/ | Browser-Tests (Playwright) und Testserver mit KI-Attrappe |

## Tests

```bash
PORT=8001 python tests/test_server_mit_attrappe.py
```

```bash
PORT=8002 FAKE_KI=1 python tests/test_server_mit_attrappe.py
```

```bash
node tests/ui.js
```

## Bekannte Grenzen

- Die Antworttexte sind erfunden. Vor einem Einsatz müssen Fachbereich und Redaktion sie prüfen.
- Die Erkennung persönlicher Daten arbeitet mit Mustern und erkennt nicht alles (zum Beispiel Namen).
- Der Server läuft nur lokal (127.0.0.1). Für einen Betrieb im Netz fehlen u. a. HTTPS, Anmeldung über Entra ID, Docker-Setup, Ablage in Azure DevOps und eine Prüfung durch IT und Datenschutz.
- Die KI-Anbindung wurde nur mit einer Attrappe getestet, noch nicht mit dem echten Claude-Zugang.
