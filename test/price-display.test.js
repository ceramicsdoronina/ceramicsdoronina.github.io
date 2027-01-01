const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

test("catalogue cards: an old price equal to (or below) the new one shows no discount, only the new price", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "Stripe", "js", "catalogueStripe.js"), "utf8");
  assert.match(src, /const priceOldStr = priceOldRaw && !\(oldCents && newCents && oldCents <= newCents\)/);
  assert.match(src, /String\(priceOldRaw\)\.trim\(\) === String\(priceNewStr\)\.trim\(\)/);
  // the discount percentage is only computed for a real reduction
  assert.match(src, /oldCents && newCents && oldCents > newCents/);
});
