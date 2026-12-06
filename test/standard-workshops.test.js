// Workshop standard lato sito: validazione delle sessioni che arrivano dall'endpoint.
const test = require("node:test");
const assert = require("node:assert/strict");
globalThis.window = globalThis;
require("../Stripe/js/money.js");
const live = require("../Stripe/js/liveCatalogue.js");

const ok = { id: "sh-20261211", kind: "sh", date: "2026-12-11", time: "18:00-20:15", priceCents: 4500, seatsTotal: 6, seatsFree: 2 };

test("parseStandard: tiene le sessioni valide, scarta id/data/prezzo/posti incoerenti e duplicati", () => {
  const bad = [
    { ...ok, id: "sx-20261211" }, { ...ok, kind: "sw" }, { ...ok, date: "2026-12-12" }, { ...ok, time: "tardi" },
    { ...ok, priceCents: 0 }, { ...ok, seatsFree: 7 }, { ...ok, seatsTotal: 0 }, null, "x",
  ];
  assert.deepEqual(live.parseStandard([ok, ...bad, ok]), [ok]);
  assert.deepEqual(live.parseStandard(undefined), []);
});

test("parseCatalogue: le sessioni standard solo dalla versione 2; emptyLive e' vuoto", () => {
  const body = { version: 2, items: [], tabs: {}, standard: [ok] };
  assert.deepEqual(live.parseCatalogue(body).standard, [ok]);
  assert.deepEqual(live.parseCatalogue({ ...body, version: 1 }).standard, []);
  assert.deepEqual(live.emptyLive().standard, []);
});
