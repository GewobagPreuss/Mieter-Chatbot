// Browser-Tests (Playwright). Voraussetzung: zwei laufende Testserver,
// PORT=8001 python tests/test_server_mit_attrappe.py  (ohne KI)
// PORT=8002 FAKE_KI=1 python tests/test_server_mit_attrappe.py  (KI-Attrappe)
// Start: node tests/ui.js
const { chromium } = require('playwright');
const OHNE = 'http://127.0.0.1:8001/', MIT = 'http://127.0.0.1:8002/';
const ergebnisse = [];
function pruefe(nr, name, ok, info = '') { ergebnisse.push({ nr, name, ok }); console.log(`${ok ? 'OK  ' : 'FAIL'} ${nr} ${name} ${info}`); }

(async () => {
  const browser = await chromium.launch();
  const neu = async (url, opts = {}) => {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, ...opts });
    const page = await ctx.newPage();
    page.on('pageerror', e => console.log('JS-Fehler:', e.message));
    if (opts.route) await page.route('**/daten.json', opts.route);
    await page.goto(url);
    await page.waitForSelector('.nachricht.bot');
    return page;
  };
  const frage = async (p, t) => { const n = await p.locator('.nachricht').count(); await p.fill('#frage', t); await p.click('#senden'); await p.waitForTimeout(300); return p.locator('.nachricht').nth(n); };
  const letzte = p => p.locator('.nachricht').last().innerText();

  let p = await neu(OHNE);
  await frage(p, 'Darf ich einen Hund halten?');
  let t = await letzte(p);
  pruefe(1, 'Normalfall Hund', t.includes('Formular „Tierhaltung“') && t.includes('https://www.example.org/formulare/tierhaltung'));

  let n = await p.locator('.nachricht').count();
  await p.fill('#frage', '   '); await p.click('#senden');
  pruefe(2, 'Leere Frage', (await p.innerText('#fehler')) === 'Bitte geben Sie eine Frage ein.' && (await p.locator('.nachricht').count()) === n);

  await frage(p, 'Ich möchte untervermieten'); t = await letzte(p);
  const themen = await p.locator('#themen-liste button').allInnerTexts();
  pruefe(3, 'Entwurf/unvollständig nie sichtbar', t.includes('service@example.org') && !themen.includes('Untervermietung') && !themen.includes('Mietbescheinigung') && themen.length === 6, JSON.stringify(themen));

  await frage(p, 'SCHLUESSEL weg, was tun?'); t = await letzte(p);
  pruefe(4, 'Sonderzeichen ä ö ü ß', t.includes('Schlüsselbestellung') && t.includes('Hauswartin'));

  const lang = 'Wie laut darf es sein? '.repeat(13).slice(0, 300);
  await frage(p, lang); t = await letzte(p);
  const breit = await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  const maxlen = await p.getAttribute('#frage', 'maxlength');
  pruefe(5, 'Langer Text, kein seitliches Scrollen bei 360 px', t.includes('Hausordnung') && breit && maxlen === '300');
  await p.screenshot({ path: 'chat-360.png', fullPage: true });

  await frage(p, 'Meine IBAN ist DE89 3704 0044 0532 0130 00'); t = await letzte(p);
  const verlauf = await p.locator('#verlauf').innerText();
  pruefe(7, 'Persönliche Daten (IBAN)', t.includes('keine persönlichen Daten') && !verlauf.includes('DE89'));
  await frage(p, 'schreibt mir an max@example.com'); t = await letzte(p);
  pruefe('7b', 'Persönliche Daten (E-Mail)', t.includes('keine persönlichen Daten') && !(await p.locator('#verlauf').innerText()).includes('max@example.com'));
  await frage(p, 'Wie hoch ist mein Mietkonto Saldo?'); t = await letzte(p);
  pruefe('7c', 'Persönliche Daten (Mietkonto)', t.includes('keine persönlichen Daten'));

  await frage(p, 'Wann wird der Müll abgeholt?'); t = await letzte(p);
  pruefe(8, 'Unbekannte Frage → Standardhinweis', t.includes('Mieterapp') && t.includes('service@example.org') && t.includes('nur einen dieser Wege'));

  await frage(p, 'Schlüssel kaputt'); 
  const auswahl = await p.locator('.nachricht').last().locator('.auswahl button').allInnerTexts();
  await p.locator('.nachricht').last().locator('.auswahl button', { hasText: 'Reparatur melden' }).click();
  t = await letzte(p);
  pruefe(9, 'Mehrere Treffer → Auswahl', auswahl.length === 2 && t.includes('Schaden melden'), JSON.stringify(auswahl));

  await p.click('#reiter-themen');
  const sortiert = await p.locator('#themen-liste button').allInnerTexts();
  await p.locator('#themen-liste button', { hasText: 'Kündigung' }).click();
  t = await letzte(p);
  pruefe(10, 'Themenübersicht alphabetisch, Klick zeigt Antwort', JSON.stringify(sortiert) === JSON.stringify([...sortiert].sort((a, b) => a.localeCompare(b, 'de'))) && t.includes('schriftlich') && await p.isVisible('#ansicht-chat'));

  // Tastatur
  await p.focus('#frage'); await p.keyboard.type('Heizung defekt'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  t = await letzte(p);
  await p.keyboard.press('Tab');
  const fokus = await p.evaluate(() => document.activeElement.id);
  pruefe(11, 'Bedienung per Tastatur', t.includes('Schaden melden') && fokus === 'senden');

  // Leere Übersicht
  p = await neu(OHNE, { route: r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ standardhinweis: { antwort: 'Standard' }, eintraege: [] }) }) });
  await p.click('#reiter-themen');
  pruefe(6, 'Leere Übersicht', await p.isVisible('#themen-leer'));

  // Ladefehler
  p = await neu(OHNE, { route: r => r.fulfill({ status: 500, body: 'x' }) });
  pruefe(12, 'daten.json nicht ladbar', (await p.locator('.nachricht.warnung').count()) === 1);

  // KI-Modus (Attrappe)
  p = await neu(MIT);
  pruefe(13, 'KI-Modus angezeigt', (await p.innerText('#modus')).includes('KI-Unterstützung'));
  await frage(p, 'Darf ich einen Vierbeiner halten?'); await p.waitForTimeout(300); t = await letzte(p);
  pruefe(14, 'KI: Antwort mit Verweis', t.startsWith('KI:') && t.includes('example.org/formulare/tierhaltung'));
  await frage(p, 'beides bitte'); 
  pruefe(15, 'KI: mehrere Treffer → Auswahl', (await p.locator('.nachricht').last().locator('.auswahl button').count()) === 2);
  await frage(p, 'Wann ist Abholung vom Sperrmüll?'); t = await letzte(p);
  pruefe(16, 'KI: kein Treffer → Standardhinweis', t.includes('nur einen dieser Wege'));
  await frage(p, 'verweigern: Hund erlaubt?'); t = await letzte(p);
  pruefe(17, 'KI fällt aus → Stichwortsuche', t.includes('Tierhaltung') && (await p.innerText('#modus')).includes('nicht erreichbar'));
  await frage(p, 'IBAN DE89370400440532013000 bitte'); t = await letzte(p);
  pruefe(18, 'KI: persönliche Daten gehen nicht an die KI', t.includes('keine persönlichen Daten'));
  await p.setViewportSize({ width: 1280, height: 800 });
  await p.screenshot({ path: 'chat-desktop.png' });

  await browser.close();
  const fehl = ergebnisse.filter(e => !e.ok);
  console.log(`\n${ergebnisse.length - fehl.length}/${ergebnisse.length} bestanden`);
  process.exit(fehl.length ? 1 : 0);
})();
