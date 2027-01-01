const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");

test("admin page: not indexed, strict CSP, no innerHTML anywhere (sheet data is shown as text only)", () => {
  const html = read("admin.html");
  assert.match(html, /name="robots" content="noindex, nofollow"/);
  assert.match(html, /Content-Security-Policy/);
  assert.match(html, /script-src 'self' https:\/\/accounts\.google\.com\/gsi\/client/);
  const js = read("admin.js");
  assert.ok(!/innerHTML|insertAdjacentHTML|document\.write|eval\(/.test(js));
});

test("admin page: the three languages have the same keys", () => {
  const js = read("admin.js");
  const block = js.slice(js.indexOf("const T = {"), js.indexOf("// ---------- nomi delle colonne"));
  const parts = block.split(/\n\s+(?:it|en|ru): \{/).slice(1);
  assert.equal(parts.length, 3);
  const keys = (txt) => [...txt.matchAll(/(?:^|[{,])\s*(\w+):/g)].map((x) => x[1]).sort().join(",");
  assert.equal(keys(parts[0]), keys(parts[1]));
  assert.equal(keys(parts[1]), keys(parts[2]));
});

test("admin page: each photo field has an upload button that shrinks the image and posts it to the upload action", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "admin.js"), "utf8");
  assert.match(src, /\/\^img\\d\$\/\.test\(f\)/);
  assert.match(src, /post\("upload", \{ tab: target, name, data \}\)/);
  assert.match(src, /createImageBitmap/);
  assert.match(src, /1600/);
});

test("admin page: separate pages per offer kind, Foto vasi and Vasi vecchi pages, delete = archive, picker for new vases", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "admin.js"), "utf8");
  const html = fs.readFileSync(path.join(__dirname, "..", "admin.html"), "utf8");
  assert.match(src, /\["vasi", t\("types"\)\.vasi\], \["masterclass", t\("types"\)\.masterclass\], \["certificati", t\("types"\)\.certificati\]/);
  assert.match(src, /renderOffers\(p, tab\)/);
  assert.match(src, /post\("archive", \{ tab: "vasi", id: r\.id \}\)/);
  ["fotodelete", "vecchidelete", "vecchicopy", "usephoto"].forEach((a) => assert.ok(src.includes(`post("${a}"`), a));
  assert.ok(src.includes('uploadOne("fotovasi"'), "library upload");
  assert.match(html, /id="adm-picker"/);
  assert.doesNotMatch(src, /innerHTML/);
});

test("admin page: vases have a Duplica button that calls duplicate and opens the new vase in the form with a hint", () => {
  const src = fs.readFileSync(path.join(__dirname, "..", "admin.js"), "utf8");
  assert.match(src, /post\("duplicate", \{ tab: k, id: r\.id \}\)/);
  assert.match(src, /openForm\(k, made, t\("dupHint"\)/);
});
