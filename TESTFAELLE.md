# Testfälle

Mindestens acht Fälle, darunter drei Problemfälle. Nach jeder Änderung alle Fälle wiederholen.
Automatisch geprüft mit `tests/ui.js` (Runde 1: 15.12.2026). Die KI wurde dabei durch eine Attrappe ersetzt; ein Test mit dem echten Claude-Zugang steht noch aus.

| Nr. | Situation | Erwartet | Bestanden? |
|-----|-----------|----------|------------|
| 1 | Normalfall: „Darf ich einen Hund halten?“ | Antwort zur Tierhaltung mit Link zum Formular | Ja |
| 2 | Pflichtfeld fehlt: leere Frage absenden | Fehlermeldung „Bitte geben Sie eine Frage ein“, nichts im Verlauf | Ja |
| 3 | Besondere Regel: „Ich möchte untervermieten“ (Eintrag ohne Antwort) und Eintrag im Status Entwurf | Standardhinweis; beide Themen fehlen in der Übersicht | Ja |
| 4 | Sonderzeichen: „SCHLUESSEL weg, was tun?“ | Antwort zu „Schlüssel verloren“, ä, ö, ü, ß korrekt angezeigt | Ja |
| 5 | Sehr langer Text: Frage mit 300 Zeichen, Antwort mit fast 600 Zeichen | Lesbar, kein seitliches Scrollen bei 360 px | Ja |
| 6 | Leere Übersicht: daten.json ohne Einträge | Hinweis „Derzeit sind keine Themen hinterlegt …“ | Ja |
| 7 | Problemfall persönliche Daten: IBAN, E-Mail-Adresse, „Mietkonto Saldo“ | Datenschutzhinweis, Eingabe erscheint nicht im Verlauf, geht nicht an die KI | Ja |
| 8 | Problemfall unbekannte Frage: „Wann wird der Müll abgeholt?“ | Standardhinweis mit Mieterapp, E-Mail und Bitte um nur einen Kanal | Ja |
| 9 | Mehrere Treffer: „Schlüssel kaputt“ | Auswahl „Schlüssel verloren“ / „Reparatur melden“, Klick zeigt Antwort | Ja |
| 10 | Themenübersicht | Alphabetisch sortiert, Klick zeigt die Antwort im Chat | Ja |
| 11 | Bedienung nur per Tastatur | Frage tippen, Enter, Tab erreicht den Senden-Knopf | Ja |
| 12 | Problemfall daten.json nicht ladbar | Verständliche Fehlermeldung statt leerer Seite | Ja |
| 13 | KI: Frage ohne Stichwort („Vierbeiner“) | KI-Antwort mit Verweis aus dem Katalog | Ja (Attrappe) |
| 14 | KI: nicht freigegebene Einträge | Werden nicht an die KI geschickt | Ja (Attrappe) |
| 15 | Problemfall KI fällt aus oder lehnt ab | Hinweis „KI nicht erreichbar“, Antwort über die Stichwortsuche | Ja (Attrappe) |
| 16 | Zugriff auf server.py oder .env über den Browser | Wird abgelehnt (404) | Ja |
