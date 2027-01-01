// certificati.js
(function () {

  const CERT_IMG_DIR = "images/certificati";
  const FALLBACK_IMG = "images/giftcard.jpg"; // fallback già presente nel tuo sito

  function ensureGiftcardRegistered(gc) {
    // id unici fra vasi (v*), masterclass (mc*) e carte regalo (gc-*)
    const pid = String(gc.id == null ? "" : gc.id).trim();
    if (!pid || !CD.util.isValidId(pid)) {
      console.error("[GIFTCARDS] id mancante o non valido, riga saltata:", JSON.stringify(gc.id));
      return null;
    }

    const titles = {
      it: pickLangField(gc, "name", "it", "it"),
      en: pickLangField(gc, "name", "en", "it"),
      ru: pickLangField(gc, "name", "ru", "it"),
    };

    // Registro (forma unica): carta regalo = prodotto digitale, no spedizione
    const sold = CD.util.isSoldFlag(gc.venduto);
    const priceCents = CD.money.cellToCents(gc, "amount_eur");
    CD.util.warnBadPrice("GIFTCARDS", pid, gc, "amount_eur", priceCents, sold);
    return CD.util.registerProduct("certificati", {
      id: pid,
      type: "digital",
      sold,
      titles,
      priceCents,
      currency: "EUR",
      img: safeImg(gc.img1),
      maxQty: 10
    });
  }

  // Lancia in caso di errore (nessun fallback silenzioso a lista vuota)
  async function loadRows() {
    const data = await CD.util.loadOdsRows("catalogue/certificati.ods", ["amount_eur"]);
    console.log("Dati caricati da certificati.ods:", data.length, "righe");
    return data;
  }

  function safeImg(src) {
    // torna sempre una stringa sensata
    const fn = String(src == null ? "" : src).trim();
    if (!fn || fn === "-") return FALLBACK_IMG;
    return `${CERT_IMG_DIR}/${encodeURIComponent(fn)}`;
  }

  const pickLangField = (obj, base, lang, fallback) => CD.util.pickLangField(obj, base, lang, fallback);

  // Tipo di carta (testi della finestra Dettagli) per id; gli altri id usano il testo lungo del foglio.
  const KIND_BY_ID = { "gc-50": "Group", "gc-150": "Single", "gc-200": "Pair", "gc-test": "Single" };
  // "gc-50-1", "gc-50-2"... (numbered copies made in the admin area) are the same kind of card as "gc-50"
  const kindOf = (id) => KIND_BY_ID[id] || KIND_BY_ID[String(id).replace(/^(gc-(?:50|150|200|test))-[1-9]\d{0,2}$/, "$1")];

  function richBody(kind, lang, amount, pidAttr, canBuy) {
    const esc = CD.util.escapeHtml;
    const g = (k) => esc((window.CD?.i18n?.t?.("giftcards.gc_" + k, lang)) || "");
    const w = (k) => esc((window.CD?.i18n?.t?.("workshops." + k, lang)) || "");
    const paras = (txt) => String(txt).split(/\n\n/).map((x) => `<p>${x}</p>`).join("");
    const inc = [kind === "Group" ? ["incGroup1"] : kind === "Single" ? ["incSingle1", "incSingle2"] : ["incPair1", "incPair2"]][0]
      .concat(["incCommon1", "incCommon2", "incCommon3", "incCommon4", "incCommon5"]);
    const addr = esc((window.CD?.i18n?.t?.("contact.addressValue", lang)) || "");
    return `<div class="gc-rich">
      ${paras(g("intro" + kind))}
      <section><h4>${w("typesTitle").replace(/:$/, "")}</h4><p>${g("typesLead" + kind)}</p>
        <ul class="info-bullets"><li>${w("type1")}</li><li>${w("type2")}</li></ul></section>
      <div class="info-tiles">
        <div><span><small>${w("infoDuration")}</small><strong>${w("infoDurationVal")}</strong></span></div>
        <div><span><small>${w("infoLevel")}</small><strong>${w("infoLevelVal")}</strong></span></div>
      </div>
      <section><h4>${(window.CD?.i18n?.t?.("workshops.infoIncTitle", lang)) || ""}</h4>
        <ul class="info-checks">${inc.map((k) => `<li>${g(k)}</li>`).join("")}</ul></section>
      <section><h4>${g("fmtTitle")}</h4>
        <p><strong>${g("fmtEmail")}</strong><br>${g("fmtEmailText")}</p>
        <p><strong>${g("fmtPrint")}</strong><br>${g("fmtPrintText")}</p>
        <p class="info-note">${g("fmtNote")}</p></section>
      <section><h4>${g("howTitle")}</h4><p>${g("howText")}</p>
        <p class="info-addr"><span><small>${w("infoAddressLabel")}</small>${addr}</span></p></section>
      <section><small class="gc-cost-title">${g("costTitle")}</small>
        <p class="gc-cost">${esc(amount)} <span>${g("unit" + kind)}</span></p>
        ${canBuy ? `<button type="button" class="info-book" data-gc-buy="${pidAttr}">${g("buyCert")}</button>` : ""}
        <p class="std-tagline">${g("tag")}</p></section>
    </div>`;
  }

  // ---- finestra di acquisto: formato, destinatario, mittente, dedica, partecipanti, e-mail, anteprima e totale
  const GC_OPTS_KEY = "cd_gc_options";   // opzioni scelte per id (lette dal checkout al passo successivo)
  const WISH_MAX = 250;

  function buildBuyModal(modalRoot, lang, cards) {
    const esc = CD.util.escapeHtml;
    const f = (k) => esc((window.CD?.i18n?.t?.("giftcards.gcf_" + k, lang)) || "");
    const modal = document.createElement("div");
    modal.className = "modal";
    modal.id = "gc-buy-modal";
    modal.innerHTML = `
      <div class="modal-dialog std-dialog info-dialog gc-dialog">
        <div class="modal-header">
          <h2 class="vase-title" data-gc-buy-title>${f("title")}</h2>
          <button type="button" class="modal-x" data-modal-close aria-label="${esc(window.CD?.i18n?.t?.("modal.close", lang) || "Close")}">×</button>
        </div>
        <div class="modal-body"><form class="std-modal-inner gc-form" novalidate>
          <p class="gc-form-sub" data-gc-sub></p>
          <h4>${f("format")}</h4>
          <label class="gc-opt"><input type="radio" name="gcformat" value="electronic" checked><span><strong>${f("electronic")}</strong><small>${f("electronicText")}</small></span></label>
          <label class="gc-opt"><input type="radio" name="gcformat" value="printed"><span><strong>${f("printed")}</strong><small>${f("printedText")}</small></span></label>
          <label class="gc-field">${f("recipient")}<input type="text" name="recipient" maxlength="80" placeholder="${f("recipientPh")}" autocomplete="off"></label>
          <label class="gc-field">${f("from")}<input type="text" name="from" maxlength="80" placeholder="${f("fromPh")}" autocomplete="off"></label>
          <label class="gc-field">${f("wishes")}<textarea name="wishes" maxlength="${WISH_MAX}" rows="3" placeholder="${f("wishesPh")}"></textarea><small data-gc-count>0/${WISH_MAX}</small></label>
          <label class="gc-field" data-gc-persons-row hidden>${f("persons")}<select name="persons"></select></label>
          <label class="gc-field">${f("email")}<input type="email" name="email" maxlength="120" placeholder="${f("emailPh")}" autocomplete="email"><small>${f("emailHint")}</small></label>
          <h4>${f("preview")}</h4>
          <div class="gc-preview"><img alt="" data-gc-img><div class="gc-preview-text"><p data-gc-pv-for></p><p data-gc-pv-wishes></p><p data-gc-pv-from></p></div></div>
          <p class="gc-error" data-gc-error hidden>${f("required")}</p>
          <p class="gc-total"><span>${f("total")}</span> <strong data-gc-total></strong></p>
          <button type="submit" class="info-book">${f("pay")}</button>
        </form></div>
      </div>`;
    modalRoot.appendChild(modal);

    const form = modal.querySelector("form");
    const val = (n) => String(form.elements[n] ? form.elements[n].value : "").trim();
    let current = null;   // { id, p, kind, img }
    const priceOf = () => (current ? current.p.priceCents * (current.kind === "Group" ? Number(val("persons") || 1) : 1) : 0);
    const refresh = () => {
      if (!current) return;
      modal.querySelector("[data-gc-total]").textContent = CD.money.format(priceOf(), lang);
      modal.querySelector("[data-gc-count]").textContent = `${val("wishes").length}/${WISH_MAX}`;
      const recipient = val("recipient"), from = val("from"), wishes = val("wishes");
      modal.querySelector("[data-gc-pv-for]").textContent = recipient ? `${(window.CD?.i18n?.t?.("giftcards.gcf_forLabel", lang)) || ""}: ${recipient}` : "";
      modal.querySelector("[data-gc-pv-wishes]").textContent = wishes;
      modal.querySelector("[data-gc-pv-from]").textContent = from ? `${(window.CD?.i18n?.t?.("giftcards.gcf_byLabel", lang)) || ""}: ${from}` : "";
    };
    form.addEventListener("input", refresh);
    form.addEventListener("change", refresh);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!current) return;
      const email = val("email");
      if (!val("recipient") || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) { modal.querySelector("[data-gc-error]").hidden = false; return; }
      modal.querySelector("[data-gc-error]").hidden = true;
      const opts = { format: form.elements.gcformat.value, recipient: val("recipient"), from: val("from"), wishes: val("wishes").slice(0, WISH_MAX), email };
      try {
        const all = JSON.parse(localStorage.getItem(GC_OPTS_KEY) || "{}");
        all[current.id] = opts;
        localStorage.setItem(GC_OPTS_KEY, JSON.stringify(all));
      } catch (_) {}
      const persons = current.kind === "Group" ? Number(val("persons") || 1) : 1;
      modal.classList.remove("open");
      await CD.shop.addProduct(current.id, persons);
    });

    return function open(id) {
      const c = cards[id];
      if (!c) return;
      current = c;
      form.reset();
      modal.querySelector("[data-gc-sub]").textContent = c.name;
      modal.querySelector("[data-gc-img]").src = c.img;
      const row = modal.querySelector("[data-gc-persons-row]");
      const sel = form.elements.persons;
      row.hidden = c.kind !== "Group";
      sel.innerHTML = c.kind === "Group" ? Array.from({ length: 6 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join("") : "";
      modal.querySelector("[data-gc-error]").hidden = true;
      refresh();
      CD.util.openModal(modal);
    };
  }

  // Ritorna il numero di carte registrate, o false se non si puo' rendere.
  function render(items, lang) {
    const grid = document.getElementById("certificati-grid");
    const modalRoot = document.getElementById("certificati-modal-container");
    if (!grid) {
      console.warn("certificati-grid non trovato nel DOM");
      return false;
    }

    const allMessages = window.CD && CD.i18n && CD.i18n.messages ? CD.i18n.messages : null;
    const msgs = allMessages ? (allMessages[lang] || allMessages.it) : null;

    // etichette
    const buyLabel     = msgs?.giftcards?.buy     || "Buy";
    const detailsLabel = msgs?.giftcards?.details || "Details";
    const modalTitle   = msgs?.giftcards?.modalTitle || "Gift Card";
    const ctaMailLabel = msgs?.giftcards?.cta || "Write me";

    const esc = CD.util.escapeHtml;
    const tr = (key, fallback) => (window.CD?.i18n?.t?.(key, lang)) || fallback;

    grid.innerHTML = "";
    if (modalRoot) modalRoot.innerHTML = "";

    // regola unica: si svuotano i prodotti di questa sorgente prima di ri-registrare
    CD.util.clearProducts("certificati");
    let registered = 0;
    const buyCards = {};

    (Array.isArray(items) ? items : []).forEach(gc => {
      const p = ensureGiftcardRegistered(gc);
      if (!p) return;
      const productId = p.id;
      registered++;
      if (kindOf(productId)) buyCards[productId] = { id: productId, p, kind: kindOf(productId), name: pickLangField(gc, "name", lang, "it"), img: safeImg(gc.img1) };

      const name = pickLangField(gc, "name", lang, "it");
      const shortText = pickLangField(gc, "short", lang, "it");
      const longText  = pickLangField(gc, "long", lang, "it");

      const img = safeImg(gc.img1);
      // importo: da centesimi validi (CD.money.format), altrimenti il testo della cella
      const amountText = String(gc.amount_eur == null ? "" : gc.amount_eur).trim();
      const amount = p.priceCents
        ? CD.money.format(p.priceCents, lang)
        : (amountText && amountText !== "-" ? amountText : "");
      const canBuy = !!(window.CD?.shop?.addProduct && !p.sold && p.priceCents > 0);
      const pidAttr = esc(productId);

      const subject = `${modalTitle} ${amount}`.trim();
      const body = `${name}${amount ? " — " + amount : ""}`.trim();
      const mailtoHref = esc(
        `mailto:ceramist.doronina@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      );

      // CARD
      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `
        <div class="media media-single" data-modal-target="gc-modal-${pidAttr}">
          <img src="${esc(img)}" alt="${esc(name)}" loading="lazy" decoding="async"
               onerror="this.onerror=null;this.src='images/giftcard.jpg';">
        </div>
        <div class="body">
          <h4>${esc(name)}</h4>
          <p>${esc(shortText)}</p>
          ${amount ? `<div class="card-price"><span class="price-current">${esc(amount)}</span></div>` : ""}
          <div class="card-actions">
            ${
              canBuy
                ? `<button class="card-btn primary" type="button" ${kindOf(productId) ? "data-gc-buy" : "data-add-to-cart"}="${pidAttr}">${esc(buyLabel)}</button>`
                : `<a class="card-btn primary" href="${mailtoHref}" data-i18n="giftcards.buy">${esc(buyLabel)}</a>`
            }
            <button class="card-btn secondary" data-modal-target="gc-modal-${pidAttr}" data-i18n="giftcards.details">${esc(detailsLabel)}</button>
          </div>
        </div>
      `;
      grid.appendChild(card);

      // MODAL
      if (!modalRoot) return;

      const modal = document.createElement("div");
      modal.className = "modal";
      modal.id = `gc-modal-${productId}`;
      const kind = kindOf(productId);
      modal.innerHTML = kind ? `
        <div class="modal-dialog std-dialog info-dialog gc-dialog">
          <div class="modal-header">
            <h2 class="vase-title">${esc(name)}</h2>
            <button type="button" class="modal-x" data-modal-close data-i18n-aria-label="modal.close" aria-label="${esc(tr("modal.close", "Close"))}">×</button>
          </div>
          <div class="modal-body"><div class="std-modal-inner">${richBody(kind, lang, amount, pidAttr, canBuy)}</div></div>
        </div>` : `
        <div class="modal-dialog">
          <div class="modal-header">
            <h2 class="vase-title">${esc(name)}</h2>
            <button type="button" data-modal-close data-i18n-aria-label="modal.close" aria-label="${esc(tr("modal.close", "Close"))}">×</button>
          </div>
          <div class="modal-body">
            <div class="modal-body-inner">
              <div class="vase-detail-panel">
                <h3 class="vase-subtitle">${esc(shortText)}</h3>
                ${amount ? `<div class="vase-price-row"><span class="vase-price">${esc(amount)}</span></div>` : ""}
                <div class="vase-actions">
                   ${
                     canBuy
                       ? `<button type="button" class="vase-btn-primary" data-add-to-cart="${pidAttr}">${esc(buyLabel)}</button>`
                       : `<a class="vase-btn-primary" href="${mailtoHref}" data-i18n="giftcards.buy">${esc(buyLabel)}</a>`
                   }
                </div>
                <div class="accordion-panel active">
                  <p>${esc(longText)}</p>
                </div>
              </div>

              <div class="modal-gallery">
                <div class="modal-gallery-main">
                  <img data-src="${esc(img)}" alt="${esc(name)}" class="active" decoding="async"
                       onerror="this.onerror=null;this.src='images/giftcard.jpg';">
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
      modalRoot.appendChild(modal);
    });
    CD.util.bindAddToCart("[data-add-to-cart]");
    if (modalRoot && Object.keys(buyCards).length) {
      const openBuy = buildBuyModal(modalRoot, lang, buyCards);
      const onClick = (e) => {
        const b = e.target && e.target.closest ? e.target.closest("[data-gc-buy]") : null;
        if (!b) return;
        e.preventDefault();
        document.querySelectorAll("#certificati-modal-container .modal.open").forEach((m) => m.classList.remove("open"));
        openBuy(b.getAttribute("data-gc-buy"));
      };
      grid.addEventListener("click", onClick);
      modalRoot.addEventListener("click", onClick);
    }
    return registered;
  }

  window.CD = window.CD || {};
  window.CD.certificati = {
    loadRows,
    render
  };

})();
