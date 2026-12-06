// test/booking.test.js - calendario di prenotazione masterclass (venerdi' 18:00, sabato e domenica 11:00)
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const b = require("../booking.js");
const ROOT = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

test("slotFor: venerdi' 18:00-20:15, sabato e domenica 11:00-13:15, gli altri giorni nessun corso", () => {
  assert.deepEqual(b.slotFor(2026, 12, 11), { start: "18:00", end: "20:15" });   // venerdi'
  assert.deepEqual(b.slotFor(2026, 12, 12), { start: "11:00", end: "13:15" });   // sabato
  assert.deepEqual(b.slotFor(2026, 12, 13), { start: "11:00", end: "13:15" });   // domenica
  for (const d of [7, 8, 9, 10]) assert.equal(b.slotFor(2026, 12, d), null);       // lun-gio
});

test("isBookable: solo dopo oggi (Europe/Rome) ed entro l'orizzonte, e solo nei giorni di corso", () => {
  const today = { y: 2026, m: 12, d: 6 };            // domenica
  assert.equal(b.isBookable(2026, 12, 6, today), false);   // oggi: no
  assert.equal(b.isBookable(2026, 12, 7, today), false);   // lunedi'
  assert.equal(b.isBookable(2026, 12, 11, today), true);
  assert.equal(b.isBookable(2026, 12, 12, today), true);
  assert.equal(b.isBookable(2026, 12, 5, today), false);   // passato
  assert.equal(b.isBookable(2027, 6, 5, today), true);     // venerdi' entro ~6 mesi
  assert.equal(b.isBookable(2027, 7, 9, today), false);    // oltre l'orizzonte
});

test("monthGrid: settimane da lunedi', giorni del mese; shiftMonth attraversa l'anno", () => {
  assert.deepEqual(b.monthGrid(2026, 12), { offset: 1, days: 31 });   // 1 dic 2026 = martedi'
  assert.deepEqual(b.monthGrid(2026, 2), { offset: 6, days: 28 });    // 1 feb 2026 = domenica
  assert.deepEqual(b.shiftMonth(2026, 12, 1), { y: 2027, m: 1 });
  assert.deepEqual(b.shiftMonth(2027, 1, -1), { y: 2026, m: 12 });
});

test("messaggio WhatsApp: segnaposti riempiti e testo codificato nell'URL", () => {
  const txt = b.fill("Ciao «{name}» il {date} alle {time}, {n} persone ({total})", { name: "Tornio", date: "sabato", time: "11:00–13:15", n: 2, total: "90 €" });
  assert.equal(txt, "Ciao «Tornio» il sabato alle 11:00–13:15, 2 persone (90 €)");
  const url = b.whatsappUrl(txt);
  assert.match(url, /^https:\/\/wa\.me\/393806327838\?text=/);
  assert.equal(decodeURIComponent(url.split("text=")[1]), txt);
});

test("pagina: pulsante Scrivimi/Написать delle masterclass apre WhatsApp, e c'e' il pulsante del calendario", () => {
  const w = read("Stripe/partials/workshops.html");
  assert.match(w, /<a href="https:\/\/wa\.me\/393806327838"[^>]*class="pill-btn workshops-cta"/);
  assert.doesNotMatch(w, /mailto:/);
  assert.match(w, /data-booking-open/);
  assert.match(read("index.html"), /<script src="booking\.js" defer><\/script>/);
});

test("testi di Anna: chi sono / masterclass / carte regalo nelle tre lingue", () => {
  globalThis.window = {};
  require("../messages.js");
  const m = globalThis.window.messages; delete globalThis.window;
  assert.equal(m.ru.about.title, "О бренде и студии");
  assert.match(m.ru.about.p1, /Анна Доронина/);
  assert.match(m.ru.workshops.sched1, /Пятница — 18:00/);
  assert.equal(m.ru.workshops.cta, "Написать");
  assert.match(m.ru.giftcards.lead, /Дарите вдохновение/);
  assert.match(m.it.about.philoTitle, /filosofia/i);
  assert.match(m.en.booking.msg, /\{name\}.*\{date\}.*\{time\}.*\{n\}.*\{total\}/);
  for (const l of ["it", "en", "ru"]) assert.match(m[l].booking.msg, /\{name\}.*\{date\}.*\{time\}.*\{n\}.*\{total\}/);
});

test("foto delle masterclass: mano e tornio presenti", () => {
  for (const f of ["handbuilding.jpg", "wheel.jpg"]) assert.ok(fs.existsSync(path.join(ROOT, "images", "masterclass", f)), f);
});
