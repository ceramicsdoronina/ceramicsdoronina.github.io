// test/workshops-text.test.js - testi di Anna (chi sono / masterclass / carte regalo) e pulsante WhatsApp
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ROOT = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

test("pulsante Scrivimi/Написать delle masterclass apre WhatsApp; nessun calendario di prenotazione separato", () => {
  const w = read("Stripe/partials/workshops.html");
  assert.match(w, /<a href="https:\/\/wa\.me\/393806327838"[^>]*class="pill-btn workshops-cta"/);
  assert.doesNotMatch(w, /mailto:|data-booking-open/);
  assert.doesNotMatch(read("index.html"), /booking\.js/);
  assert.ok(!fs.existsSync(path.join(ROOT, "booking.js")));
});

test("testi di Anna nelle tre lingue", () => {
  globalThis.window = {};
  require("../messages.js");
  const m = globalThis.window.messages; delete globalThis.window;
  assert.equal(m.ru.about.title, "О бренде и студии");
  assert.match(m.ru.workshops.sched1, /Пятница — 18:00/);
  assert.equal(m.ru.workshops.cta, "Написать");
  assert.match(m.ru.giftcards.lead, /Дарите вдохновение/);
  assert.match(m.it.about.philoTitle, /filosofia/i);
  assert.equal(m.en.workshops.cta, "Write me");
});

test("foto delle masterclass: mano e tornio presenti", () => {
  for (const f of ["handbuilding.jpg", "wheel.jpg"]) assert.ok(fs.existsSync(path.join(ROOT, "images", "masterclass", f)), f);
});
