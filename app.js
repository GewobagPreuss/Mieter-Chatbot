"use strict";

// Mieter-Chat (Prototyp): Antworten nur aus freigegebenen Einträgen in daten.json.
// Mit eingeschalteter KI fragt die Seite den lokalen Server, sonst die Stichwortsuche.
// Eingaben werden weder gespeichert noch protokolliert.

const PFLICHTFELDER = ["id", "thema", "stichworte", "antwort", "status"];
const MAX_FRAGE = 300;
const MAX_AUSWAHL = 3;

// Gleiche Prüfung wie in server.py.
const MUSTER_PERSOENLICH = [
  /\b[A-Z]{2}\d{2}(?:\s?[A-Z0-9]{4}){3,7}(?:\s?[A-Z0-9]{1,3})?\b/i, // IBAN
  /[^\s@]+@[^\s@]+\.[^\s@]+/, // E-Mail
  /(?:\+|\b0)\d[\d\s/()-]{6,}\d/, // Telefonnummer
  /mietkonto|saldo|rückstand|rueckstand|kontostand/i,
];

const TEXTE = {
  leer: "Bitte geben Sie eine Frage ein.",
  zuLang: `Bitte fassen Sie Ihre Frage in höchstens ${MAX_FRAGE} Zeichen.`,
  persoenlich:
    "Bitte geben Sie hier keine persönlichen Daten ein, zum Beispiel Kontonummern, " +
    "E-Mail-Adressen, Telefonnummern oder Angaben zu Ihrem Mietkonto. Ihre Eingabe wurde " +
    "nicht verarbeitet. Für persönliche Anliegen schreiben Sie uns bitte über die Mieterapp.",
  auswahl: "Dazu passen mehrere Themen. Welches meinen Sie?",
  ladefehler:
    "Die Antworten konnten gerade nicht geladen werden. Bitte versuchen Sie es später " +
    "noch einmal oder schreiben Sie uns über die Mieterapp.",
  modusKi: "Antworten mit KI-Unterstützung, nur aus freigegebenen Texten.",
  modusStichwort: "Antworten über die Stichwortsuche.",
  modusKiAusfall: "Die KI ist gerade nicht erreichbar. Antworten über die Stichwortsuche.",
};

const zustand = { eintraege: [], standard: null, ki: false };

const $ = (id) => document.getElementById(id);

function normalisiere(text) {
  return text
    .toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function wirktPersoenlich(text) {
  return MUSTER_PERSOENLICH.some((m) => m.test(text));
}

function istGueltig(eintrag) {
  if (eintrag.status !== "Freigegeben") return false;
  return PFLICHTFELDER.every((feld) => {
    const wert = eintrag[feld];
    return Array.isArray(wert) ? wert.length > 0 : Boolean(wert && String(wert).trim());
  });
}

// Passt ein Wort der Frage zu einem Stichwort? (Hund/Hunde, Schlüssel/Ersatzschlüssel)
function passt(wort, stichwort) {
  if (wort === stichwort) return true;
  if (wort.length >= 4 && stichwort.startsWith(wort)) return true;
  if (stichwort.length >= 4 && wort.startsWith(stichwort)) return true;
  return wort.length >= 5 && stichwort.includes(wort);
}

// Stichwortsuche: zählt je Eintrag die Wörter der Frage, die zu einem Stichwort passen.
// Jedes Wort zählt höchstens einmal.
function sucheStichworte(frage) {
  const woerter = [...new Set(normalisiere(frage).split(" ").filter(Boolean))];
  const bewertet = zustand.eintraege
    .map((e) => {
      const stichworte = e.stichworte.map(normalisiere).filter(Boolean);
      const punkte = woerter.filter((w) => stichworte.some((s) => passt(w, s))).length;
      return { eintrag: e, punkte };
    })
    .filter((x) => x.punkte > 0)
    .sort((a, b) => b.punkte - a.punkte);

  if (bewertet.length === 0) return [];
  if (bewertet.length === 1 || bewertet[0].punkte > bewertet[1].punkte) return [bewertet[0].eintrag];
  return bewertet.filter((x) => x.punkte === bewertet[0].punkte).slice(0, MAX_AUSWAHL).map((x) => x.eintrag);
}

async function frageKi(frage) {
  const antwort = await fetch("api/frage", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ frage }),
  });
  if (antwort.status === 422) return { persoenlich: true };
  if (!antwort.ok) throw new Error("KI nicht verfügbar");
  const daten = await antwort.json();
  const treffer = (daten.treffer || [])
    .map((id) => zustand.eintraege.find((e) => e.id === id))
    .filter(Boolean)
    .slice(0, MAX_AUSWAHL);
  return { treffer, antwort: typeof daten.antwort === "string" ? daten.antwort.trim() : "" };
}

// ---------- Anzeige ----------

function nachricht(art, text) {
  const li = document.createElement("li");
  li.className = "nachricht " + art;
  const p = document.createElement("span");
  p.textContent = text;
  li.appendChild(p);
  $("verlauf").appendChild(li);
  li.scrollIntoView({ block: "nearest" });
  return li;
}

function verweisAnhaengen(li, eintrag) {
  if (!eintrag.verweisziel) return;
  const zeile = document.createElement("span");
  zeile.className = "verweis";
  const art = eintrag.verweisart ? eintrag.verweisart + ": " : "";
  zeile.append(art);
  if (/^https:\/\//.test(eintrag.verweisziel)) {
    const a = document.createElement("a");
    a.href = eintrag.verweisziel;
    a.textContent = eintrag.verweisziel;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    zeile.appendChild(a);
  } else {
    zeile.append(eintrag.verweisziel);
  }
  li.appendChild(zeile);
}

function zeigeEintrag(eintrag, text) {
  const li = nachricht("bot", text || eintrag.antwort);
  verweisAnhaengen(li, eintrag);
}

function zeigeAuswahl(treffer) {
  const li = nachricht("bot", TEXTE.auswahl);
  const box = document.createElement("div");
  box.className = "auswahl";
  for (const e of treffer) {
    const knopf = document.createElement("button");
    knopf.type = "button";
    knopf.textContent = e.thema;
    knopf.addEventListener("click", () => waehleThema(e));
    box.appendChild(knopf);
  }
  li.appendChild(box);
}

function zeigeStandard() {
  if (!zustand.standard) {
    nachricht("bot", TEXTE.ladefehler);
    return;
  }
  zeigeEintrag(zustand.standard, zustand.standard.antwort);
}

function zeigeErgebnis(treffer, kiText) {
  if (treffer.length === 1) zeigeEintrag(treffer[0], kiText);
  else if (treffer.length > 1) zeigeAuswahl(treffer);
  else zeigeStandard();
}

function waehleThema(eintrag) {
  zeigeAnsicht("chat");
  nachricht("nutzer", eintrag.thema);
  zeigeEintrag(eintrag);
}

function setzeModus(text) {
  $("modus").textContent = text;
}

// ---------- Ablauf ----------

async function beantworte(ereignis) {
  ereignis.preventDefault();
  const feld = $("frage");
  const fehler = $("fehler");
  const frage = feld.value.trim();
  fehler.textContent = "";

  if (!frage) {
    fehler.textContent = TEXTE.leer;
    feld.focus();
    return;
  }
  if (frage.length > MAX_FRAGE) {
    fehler.textContent = TEXTE.zuLang;
    return;
  }
  feld.value = "";
  if (wirktPersoenlich(frage)) {
    nachricht("warnung", TEXTE.persoenlich);
    return;
  }

  nachricht("nutzer", frage);

  if (zustand.ki) {
    $("senden").disabled = true;
    try {
      const ergebnis = await frageKi(frage);
      if (ergebnis.persoenlich) {
        nachricht("warnung", TEXTE.persoenlich);
        return;
      }
      zeigeErgebnis(ergebnis.treffer, ergebnis.antwort);
      return;
    } catch {
      setzeModus(TEXTE.modusKiAusfall);
    } finally {
      $("senden").disabled = false;
    }
  }
  zeigeErgebnis(sucheStichworte(frage), "");
}

function zeigeAnsicht(name) {
  const chat = name === "chat";
  $("ansicht-chat").hidden = !chat;
  $("ansicht-themen").hidden = chat;
  $("reiter-chat").setAttribute("aria-pressed", String(chat));
  $("reiter-themen").setAttribute("aria-pressed", String(!chat));
}

function baueThemen() {
  const sortiert = [...zustand.eintraege].sort((a, b) => a.thema.localeCompare(b.thema, "de"));
  const liste = $("themen-liste");
  const schnell = $("themen-schnell");
  liste.replaceChildren();
  schnell.replaceChildren();
  $("themen-leer").hidden = sortiert.length > 0;
  for (const e of sortiert) {
    const li = document.createElement("li");
    const knopf = document.createElement("button");
    knopf.type = "button";
    knopf.textContent = e.thema;
    knopf.addEventListener("click", () => waehleThema(e));
    li.appendChild(knopf);
    liste.appendChild(li);

    const kurz = knopf.cloneNode(true);
    kurz.addEventListener("click", () => waehleThema(e));
    schnell.appendChild(kurz);
  }
}

async function start() {
  $("formular").addEventListener("submit", beantworte);
  $("reiter-chat").addEventListener("click", () => zeigeAnsicht("chat"));
  $("reiter-themen").addEventListener("click", () => zeigeAnsicht("themen"));

  try {
    const antwort = await fetch("daten.json", { cache: "no-store" });
    if (!antwort.ok) throw new Error("daten.json nicht ladbar");
    const daten = await antwort.json();
    const alle = Array.isArray(daten.eintraege) ? daten.eintraege : [];
    zustand.eintraege = alle.filter(istGueltig);
    zustand.standard = daten.standardhinweis && daten.standardhinweis.antwort ? daten.standardhinweis : null;
    const ausgelassen = alle.length - zustand.eintraege.length;
    if (ausgelassen > 0) console.info(`${ausgelassen} Einträge nicht freigegeben oder unvollständig, werden nicht angezeigt.`);
  } catch {
    nachricht("warnung", TEXTE.ladefehler);
  }
  baueThemen();

  try {
    const status = await fetch("api/status", { cache: "no-store" });
    zustand.ki = status.ok && (await status.json()).ki === true;
  } catch {
    zustand.ki = false;
  }
  setzeModus(zustand.ki ? TEXTE.modusKi : TEXTE.modusStichwort);
  nachricht("bot", "Guten Tag! Stellen Sie Ihre Frage oder wählen Sie ein Thema.");
}

document.addEventListener("DOMContentLoaded", start);
