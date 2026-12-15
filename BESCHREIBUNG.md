# Mieter-Chatbot

## Ziel
Mieterinnen und Mieter bekommen auf Standardfragen (Voraussetzungen, Formulare, Formerfordernisse, Ansprechpartner) sofort eine freigegebene Antwort oder einen gezielten Verweis, damit sie dasselbe Anliegen seltener über mehrere Kanäle schicken.

## Rollen
- Mieterin oder Mieter: stellt eine Frage oder wählt ein Thema und liest die Antwort.
- Pflege der Antworten: schreibt die Einträge in daten.json und gibt sie frei. Im Prototyp die fallverantwortliche Person, im Betrieb das Service Center (Vertretung offen).

## Ablauf und Status
1. Mieter öffnet den Chat und sieht die Themen.
2. Mieter tippt eine Frage oder wählt ein Thema.
3. Der Bot prüft die Eingabe auf persönliche Daten.
4. Die KI (Claude) wählt den passenden freigegebenen Eintrag; ohne KI übernimmt die Stichwortsuche.
5. Der Bot zeigt die Antwort mit Verweis, eine Auswahl oder den Standardhinweis.

Status eines Eintrags: Entwurf, Freigegeben.
Ergebnis einer Anfrage: Beantwortet, Auswahl, Nicht gefunden, Persönliche Daten erkannt.

## Angaben
Jeder Eintrag in daten.json:

| Feld | Pflicht? | Format |
|------|----------|--------|
| id | Ja | Text, klein, ohne Leerzeichen, höchstens 40 Zeichen |
| thema | Ja | Text, höchstens 60 Zeichen |
| stichworte | Ja | Liste von Wörtern, mindestens 2 |
| antwort | Ja | Text, höchstens 600 Zeichen |
| verweisart | Nein | Liste: Formular, Webseite, Mieterapp, Hausordnung, Kontakt |
| verweisziel | Nein | Text oder Link, höchstens 200 Zeichen |
| status | Ja | Liste: Entwurf, Freigegeben |

Eingabe der Mieter: Frage, Pflicht, Freitext, höchstens 300 Zeichen.

## Regeln
- Wenn die Frage leer ist, dann erscheint der Hinweis „Bitte geben Sie eine Frage ein“ und nichts weiter passiert.
- Wenn die Eingabe eine IBAN, E-Mail-Adresse, Telefonnummer oder Wörter wie Mietkonto, Saldo oder Rückstand enthält, dann erscheint ein Datenschutzhinweis, die Eingabe wird nicht angezeigt und nicht an die KI geschickt.
- Wenn ein Eintrag den Status Entwurf hat oder ein Pflichtfeld fehlt, dann wird er nie angezeigt und nie an die KI gegeben.
- Wenn die KI antwortet, dann nur mit dem Inhalt eines freigegebenen Eintrags; neue Regeln, Fristen oder Beträge sind verboten.
- Wenn die KI ausgeschaltet oder nicht erreichbar ist, dann übernimmt die Stichwortsuche.
- Wenn genau ein Eintrag passt, dann zeigt der Bot Antwort und Verweis.
- Wenn mehrere Einträge passen, dann zeigt der Bot höchstens drei Themen zur Auswahl.
- Wenn nichts passt, dann zeigt der Bot den Standardhinweis: Kontakt per E-Mail (Platzhalter-Adresse) oder Mieterapp, mit der Bitte, für ein Anliegen nur einen Kanal zu nutzen.

## Ansichten
- Chat: Eingabefeld, Themen-Buttons, Verlauf der aktuellen Sitzung.
- Themenübersicht: alle freigegebenen Themen, alphabetisch sortiert; ohne Einträge ein verständlicher Hinweis.

## Nicht-Ziele
- Keine Identifizierung von Mietern und keine Abfrage von Mieterdaten, Mietkonto oder Vertragsdaten.
- Keine Anbindung an SAP, ZKC oder die Mieterapp.
- Keine Meldungen anlegen, klassifizieren oder weiterleiten.
- Keine Speicherung von Eingaben oder Chatverläufen, keine Anmeldung.
- Keine frei erfundenen KI-Antworten außerhalb des Antwortkatalogs.
- Keine Pflege der Antworten über die Oberfläche, nur über daten.json.
- Keine Erkennung von Doppelmeldungen über andere Kanäle. Der Chat verringert sie nur durch Antworten und gezielte Verweise.

## Testdaten
Erfundene Beispieleinträge in daten.json, keine geprüften Auskünfte:

| id | Thema | Status | Hinweis |
|----|-------|--------|---------|
| tierhaltung | Haustier halten | Freigegeben | vollständig |
| schluessel | Schlüssel verloren | Freigegeben | vollständig, mit ß und ü |
| kuendigung | Kündigung der Wohnung | Freigegeben | vollständig |
| ruhezeiten | Ruhezeiten | Freigegeben | langer Text (fast 600 Zeichen) |
| reparatur | Reparatur melden | Freigegeben | vollständig |
| mieterapp | Mieterapp nutzen | Freigegeben | vollständig |
| untermiete | Untervermietung | Freigegeben | unvollständig, Antwort fehlt |
| mietbescheinigung | Mietbescheinigung | Entwurf | nicht freigegeben |

## Fertig, wenn
- Die Stichworte „Hund“, „Schlüssel“, „Kündigung“ und „Lärm“ liefern jeweils die passende Antwort, mit und ohne KI.
- Die Einträge „untermiete“ und „mietbescheinigung“ erscheinen weder im Chat noch in der Themenübersicht.
- Eine unbekannte Frage zeigt den Standardhinweis mit E-Mail, Mieterapp und der Bitte um nur einen Kanal.
- Eine Eingabe mit einer erfundenen IBAN oder E-Mail-Adresse zeigt den Datenschutzhinweis, erscheint nicht im Verlauf und wird nicht an die KI geschickt.
- Ist die KI ausgeschaltet, funktioniert der Chat weiter über die Stichwortsuche.
- Kein KI-Schlüssel steht im Code, im Browser oder im Repository.
- Die Seite lässt sich bei 360 px Breite ohne seitliches Scrollen und vollständig per Tastatur bedienen.
- Alle Testfälle aus TESTFAELLE.md sind bestanden.
