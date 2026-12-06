// masterclass.js
(function () {

  // ─────────────────────────────────────────────
  // Helpers
  // ─────────────────────────────────────────────
  const IMG_DIR = "images/masterclass";
  const PLACEHOLDER_IMG = "images/placeholder.svg";

  function imgUrl(mc) {
    const fn = String(mc.img1 == null ? "" : mc.img1).trim();
    return fn && fn !== "-" ? `${IMG_DIR}/${encodeURIComponent(fn)}` : PLACEHOLDER_IMG;
  }

  // Persone scelte per id (sopravvivono ai re-render: cambio lingua, dati live arrivati dopo)
  const selectedPersons = {};

  const pickLangField = (obj, base, lang, fallback) => CD.util.pickLangField(obj, base, lang, fallback);

  function ensureShopProductRegistered(mc) {
    // gli id dei prodotti sono unici fra vasi (v*), masterclass (mc*) e carte regalo (gc-*)
    const pid = String(mc.id == null ? "" : mc.id).trim();
    if (!pid || !CD.util.isValidId(pid)) {
      console.error("[MASTERCLASS] id mancante o non valido, riga saltata:", JSON.stringify(mc.id));
      return null;
    }

    const titles = {
      it: pickLangField(mc, "name", "it", "it"),
      en: pickLangField(mc, "name", "en", "it"),
      ru: pickLangField(mc, "name", "ru", "it"),
    };

    // Registro (forma unica): masterclass = servizio digitale prenotato per PERSONE; i prezzi sono
    // a gruppo (tiersCents, 1..20 persone) o lineari (pricing "linear": N x linearCents, N fino a maxQty,
    // anche oltre 20), maxQty = max persone prenotabili.
    const b = CD.util.bookingFromRow(mc);
    const sold = CD.util.isSoldFlag(mc.venduto) || b.sold;
    if (!b.priceCents && !CD.util.isSoldFlag(mc.venduto)) {
      console.error("[MASTERCLASS] nessun prezzo valido", pid, JSON.stringify(mc.price_1 != null ? mc.price_1 : mc.price));
    }
    return CD.util.registerProduct("masterclass", {
      id: pid,
      type: "digital",
      sold,
      titles,
      priceCents: b.priceCents,
      tiersCents: b.tiersCents,
      pricing: b.pricing,
      linearCents: b.linearCents,
      seatsFree: b.seatsFree,
      seatsTotal: b.seatsTotal,
      legacy: b.legacy,
      currency: "EUR",
      img: imgUrl(mc),
      maxQty: b.maxQty
    });
  }

  // "12 dicembre 2026 | 11:00–13:15" nella lingua corrente (data non interpretabile: testo del foglio)
  function whenText(date, time, lang) {
    let d = String(date || "").trim();
    const parts = CD.util.parseEventDateParts ? CD.util.parseEventDateParts(d) : null;
    if (parts) {
      try {
        d = new Intl.DateTimeFormat(lang, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
          .format(new Date(Date.UTC(parts.y, parts.m - 1, parts.d)));
      } catch (e) { /* resta il testo del foglio */ }
    }
    const t = String(time || "").trim().replace(/\s*[-–]\s*/, "–");
    return d && t ? d + " | " + t : d || t;
  }

  // Selettore persone + totale/prezzo a persona (testo grezzo: chi lo inserisce nell'HTML usa esc()).
  function totalText(p, n, lang) {
    const tr = (key) => (window.CD?.i18n?.t?.(key, lang)) || "";
    const fmt = (cents) => CD.money.format(cents, lang);
    const total = CD.cart.tierCents(p, n);
    if (total === null) return "";
    if (n === 1) return CD.util.fillTemplate(tr("masterclass.total"), { total: fmt(total) });
    // a persona arrotondato al centesimo (il totale e' quello che si paga)
    return CD.util.fillTemplate(tr("masterclass.totalPer"), { total: fmt(total), per: fmt(Math.round(total / n)) });
  }

  // Persone (intero) da un valore grezzo del campo: non numerico/vuoto/< 1 -> 1, sopra il massimo -> massimo.
  function clampPersons(p, raw) {
    const v = Math.floor(Number(String(raw == null ? "" : raw).trim()));
    const n = Number.isFinite(v) && v >= 1 ? v : 1;
    const cap = CD.cart.personsCap(p);
    return cap > 0 ? Math.min(n, cap) : n;
  }

  function initialPersons(p) {
    if (CD.cart.personsInput(p) === "number") return clampPersons(p, selectedPersons[p.id]);
    const offered = CD.cart.offeredPersons(p);
    if (!offered.length) return 0;
    return offered.includes(selectedPersons[p.id]) ? selectedPersons[p.id] : offered[0];
  }

  // scope = "c" (scheda) | "m" (modale): rende unici gli id del suggerimento (lo stesso HTML sta in entrambi).
  function bookingHtml(p, lang, esc, scope) {
    const tr = (key) => (window.CD?.i18n?.t?.(key, lang)) || "";
    const mode = CD.cart.personsInput(p);
    if (p.sold || !mode) return "";
    const n = initialPersons(p);
    const pid = esc(p.id);
    let control;
    if (mode === "number") {
      // campo numerico libero (lineare illimitato o massimo > 20); il suggerimento del massimo solo se i posti sono limitati
      const cap = CD.cart.personsCap(p);
      const limited = p.seatsFree !== null;
      const hintId = esc(`mc-hint-${p.id}-${scope || "c"}`);
      const hint = limited
        ? `<span class="mc-hint" id="${hintId}">${esc(CD.util.personsMaxHint(cap, lang, (key, l) => window.CD.i18n.t(key, l)))}</span>`
        : "";
      control = `<label class="mc-persons">${esc(tr("masterclass.persons"))}:
        <input type="number" class="mc-persons-input" data-persons="${pid}" min="1" max="${cap}" step="1" inputmode="numeric" autocomplete="off" value="${n}"${limited ? ` aria-describedby="${hintId}"` : ""}>
      </label>${hint}`;
    } else {
      const options = CD.cart.offeredPersons(p).map((k) =>
        `<option value="${k}"${k === n ? " selected" : ""}>${esc(CD.util.personsLabel(k, lang, (key, l) => window.CD.i18n.t(key, l)))}</option>`
      ).join("");
      control = `<label class="mc-persons">${esc(tr("masterclass.persons"))}:
        <select data-persons="${pid}" aria-label="${esc(tr("masterclass.persons"))}">${options}</select>
      </label>`;
    }
    return `<div class="mc-booking">
      ${control}
      <p class="mc-price" data-persons-total="${pid}" aria-live="polite"><strong>${esc(totalText(p, n, lang))}</strong></p>
    </div>`;
  }

  // Posti liberi / "Completo" (solo dove i posti sono tracciati; legacy: il testo "spots" del foglio)
  function seatsHtml(mc, p, lang, esc) {
    const tr = (key) => (window.CD?.i18n?.t?.(key, lang)) || "";
    if (p.legacy) {
      const spots = String(mc.spots || "").trim();
      return spots ? `<p>${esc(spots)}</p>` : "";
    }
    if (p.seatsFree === null) return `<p class="mc-seats">${esc(tr("masterclass.seatsAvailable"))}</p>`;   // posti illimitati: nessun numero
    if (p.seatsFree === 0 || CD.util.isSoldOverride(p.id)) return `<p class="mc-seats mc-seats--full"><strong>${esc(tr("masterclass.soldOut"))}</strong></p>`;
    const key = p.seatsFree === 1 ? "masterclass.seatsFreeOne" : "masterclass.seatsFree";
    return `<p class="mc-seats">${esc(CD.util.fillTemplate(tr(key), { n: p.seatsFree }))}</p>`;
  }

  // Cambio persone (select: change; campo numerico: input / change / focusout): aggiorna totale e
  // controlli gemelli (scheda e modale) di quell'id. Il campo numerico e' sempre riportato a un intero
  // in [1, massimo]; mentre si digita il campo sorgente non viene riscritto (salvo valore sopra il massimo).
  function onPersonsChange(e) {
    const sel = e.target && e.target.closest ? e.target.closest("select[data-persons], input[data-persons]") : null;
    if (!sel) return;
    const id = sel.getAttribute("data-persons");
    const p = window.CD?.shop?.products?.[id];
    if (!p) return;
    const isNum = CD.cart.personsInput(p) === "number";
    let n;
    if (isNum) {
      n = clampPersons(p, sel.value);
    } else {
      if (e.type === "input" || e.type === "focusout") return;
      n = parseInt(sel.value, 10);
      if (!CD.cart.offeredPersons(p).includes(n)) return;
    }
    selectedPersons[id] = n;
    const typing = e.type === "input" && Number(sel.value) <= CD.cart.personsCap(p);
    const lang = CD.i18n.getCurrentLang();
    document.querySelectorAll("[data-persons]").forEach((el) => {
      if (el.getAttribute("data-persons") !== id) return;
      if (el === sel && typing) return;
      el.value = String(n);
    });
    document.querySelectorAll("[data-persons-total]").forEach((el) => {
      if (el.getAttribute("data-persons-total") === id) el.innerHTML = `<strong>${CD.util.escapeHtml(totalText(p, n, lang))}</strong>`;
    });
  }

  function bindPersonsDelegate(el) {
    if (!el || !el.addEventListener || (el.dataset && el.dataset.personsBound === "1")) return;
    if (el.dataset) el.dataset.personsBound = "1";
    el.addEventListener("change", onPersonsChange);
    el.addEventListener("input", onPersonsChange);
    el.addEventListener("focusout", onPersonsChange);
  }

  // ─────────────────────────────────────────────
  // Carica ODS
  // ─────────────────────────────────────────────
  // Lancia in caso di errore (nessun fallback silenzioso a lista vuota)
  async function loadRows() {
    const data = await CD.util.loadOdsRows("catalogue/masterclass.ods", ["price"].concat(Array.from({ length: 20 }, (_, i) => "price_" + (i + 1))));
    console.log("Dati caricati da masterclass.ods:", data.length, "righe");
    return data;
  }

  // ─────────────────────────────────────────────
  // Workshop standard (mano / tornio): date generate dal server, pagamento online al 100%
  // ─────────────────────────────────────────────
  const STD_KINDS = [
    { kind: "sh", name: "stdHandName", short: "stdHandShort", img: "handbuilding.jpg" },
    { kind: "sw", name: "stdWheelName", short: "stdWheelShort", img: "wheel.jpg" }
  ];
  // data scelta per tipo: sopravvive ai re-render (cambio lingua, dati live arrivati dopo)
  const selectedStd = {};

  function stdMsg(lang, key) {
    const all = window.CD && CD.i18n && CD.i18n.messages ? CD.i18n.messages : null;
    const m = all && (all[lang] || all.it);
    return (m && m.workshops && m.workshops[key]) || "";
  }

  // Registra la sessione come prodotto del carrello (stessa forma di un workshop del foglio) e la ritorna.
  function registerStandard(s) {
    const k = STD_KINDS.find((x) => x.kind === s.kind);
    const titles = {};
    ["it", "en", "ru"].forEach((l) => { titles[l] = stdMsg(l, k.name) + " – " + whenText(s.date, s.time, l); });
    return CD.util.registerProduct("masterclass", {
      id: s.id,
      type: "digital",
      sold: s.seatsFree === 0,
      titles,
      priceCents: s.priceCents,
      tiersCents: Array.from({ length: 20 }, (_, i) => (i < s.seatsTotal ? s.priceCents * (i + 1) : null)),
      pricing: "table",
      seatsFree: s.seatsFree,
      seatsTotal: s.seatsTotal,
      legacy: false,
      currency: "EUR",
      img: `${IMG_DIR}/${k.img}`,
      maxQty: Math.min(s.seatsFree, s.seatsTotal)
    });
  }

  // Parte "prenota" della scheda del tipo: persone, totale, posti liberi e pulsante per la sessione scelta.
  function fillStandardBook(card, id, lang) {
    const box = card.querySelector("[data-std-book]");
    const p = window.CD?.shop?.products?.[id];
    if (!box || !p) return;
    const esc = CD.util.escapeHtml;
    const tr = (key) => (window.CD?.i18n?.t?.(key, lang)) || "";
    const canBuy = !!(window.CD?.shop?.addProduct && !p.sold && CD.cart.personsCap(p));
    box.innerHTML = seatsHtml({}, p, lang, esc) + bookingHtml(p, lang, esc, "s") +
      (canBuy ? `<div class="card-actions"><button class="card-btn primary" type="button" data-add-to-cart="${esc(p.id)}">${esc(tr("masterclass.book") || "Prenota")}</button></div>` : "");
  }

  // Ritorna il numero di sessioni offerte (0: il blocco e' nascosto).
  function renderStandard(lang) {
    const box = document.getElementById("standard-workshops");
    const grid = document.getElementById("standard-grid");
    if (!box || !grid) return 0;
    const esc = CD.util.escapeHtml;
    const tr = (key) => (window.CD?.i18n?.t?.(key, lang)) || "";
    // solo se il foglio Masterclass arriva dall'endpoint: le date dei workshop speciali (che bloccano quelle standard)
    // sono note solo da li'
    const fromSheet = !!(window.__cdSources && window.__cdSources.masterclass === "sheet");
    const list = fromSheet && Array.isArray(window.__standardSessions) ? window.__standardSessions : [];
    grid.innerHTML = "";
    let total = 0;
    STD_KINDS.forEach((k) => {
      const sessions = list.filter((s) => s.kind === k.kind && !CD.util.isPastEvent(s.date));
      if (!sessions.length) return;
      total += sessions.length;
      sessions.forEach(registerStandard);
      const open = sessions.filter((s) => s.seatsFree > 0);
      let chosen = sessions.find((s) => s.id === selectedStd[k.kind] && s.seatsFree > 0) || open[0] || null;
      if (chosen) selectedStd[k.kind] = chosen.id;
      const options = sessions.map((s) => {
        const seats = s.seatsFree === 0 ? tr("masterclass.soldOut")
          : CD.util.fillTemplate(tr(s.seatsFree === 1 ? "masterclass.seatsFreeOne" : "masterclass.seatsFree"), { n: s.seatsFree });
        return `<option value="${esc(s.id)}"${chosen && s.id === chosen.id ? " selected" : ""}${s.seatsFree === 0 ? " disabled" : ""}>${esc(whenText(s.date, s.time, lang) + " – " + seats)}</option>`;
      }).join("");
      const cost = CD.util.fillTemplate(tr("masterclass.costPer"), { price: CD.money.format(sessions[0].priceCents, lang) });
      const card = document.createElement("article");
      card.className = "card std-card";
      card.dataset.stdKind = k.kind;
      card.innerHTML = `
        <div class="media media-single"><img src="${esc(IMG_DIR + "/" + k.img)}" alt="${esc(stdMsg(lang, k.name))}" loading="lazy" decoding="async"></div>
        <div class="body">
          <h4>${esc(stdMsg(lang, k.name))}</h4>
          <p>${esc(stdMsg(lang, k.short))}</p>
          <p class="mc-line"><strong>${esc(tr("masterclass.incLabel"))}</strong> ${esc(tr("masterclass.incText"))}</p>
          <p class="mc-line"><strong>${esc(tr("masterclass.costLabel"))}</strong> ${esc(cost)}</p>
          <label class="mc-persons std-date">${esc(stdMsg(lang, "stdDate"))}:
            <select data-std-date="${esc(k.kind)}" aria-label="${esc(stdMsg(lang, "stdDate"))}">${options}</select>
          </label>
          <div data-std-book></div>
        </div>`;
      grid.appendChild(card);
      if (chosen) fillStandardBook(card, chosen.id, lang);
    });
    if (!grid.dataset.stdBound) {
      grid.dataset.stdBound = "1";
      grid.addEventListener("change", (e) => {
        const sel = e.target && e.target.closest ? e.target.closest("select[data-std-date]") : null;
        if (!sel) return;
        selectedStd[sel.getAttribute("data-std-date")] = sel.value;
        fillStandardBook(sel.closest(".card"), sel.value, CD.i18n.getCurrentLang());
      });
    }
    bindPersonsDelegate(grid);
    box.hidden = total === 0;
    return total;
  }

  // ─────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────
  // Ritorna il numero di masterclass mostrate (0 = nessuna data in programma), o false se non
  // si puo' rendere.
  function render(items, lang) {
    const grid = document.getElementById("masterclass-grid");
    const modalRoot = document.getElementById("masterclass-modal-container");
    if (!grid) {
      console.warn("masterclass-grid non trovato nel DOM");
      return false;
    }

    const allMessages = window.CD && CD.i18n && CD.i18n.messages ? CD.i18n.messages : null;
    const msgs = allMessages ? (allMessages[lang] || allMessages.it) : null;

    const buyLabel = msgs?.masterclass?.book || msgs?.catalogue?.addToCart || "Prenota";
    const detailsLabel = msgs?.workshops?.details || "Dettagli";
    const ctaMailLabel = msgs?.workshops?.cta || "Scrivimi";

    const esc = CD.util.escapeHtml;
    const tr = (key, fallback) => (window.CD?.i18n?.t?.(key, lang)) || fallback;

    grid.innerHTML = "";
    if (modalRoot) modalRoot.innerHTML = "";

    // regola unica: si svuotano i prodotti di questa sorgente (eventi nel frattempo scaduti)
    CD.util.clearProducts("masterclass");
    let shown = 0;

    (Array.isArray(items) ? items : []).forEach(mc => {
      // eventi con data gia' passata (fuso Europe/Rome, fino a fine giornata): non mostrati ne' acquistabili
      if (CD.util.isPastEvent(mc.date)) return;
      // righe sh-/sw-YYYYMMDD scritte dallo script al primo acquisto: tengono solo i posti, mai schede
      if (/^s[hw]-\d{8}$/.test(String(mc.id == null ? "" : mc.id).trim())) return;

      const p = ensureShopProductRegistered(mc);
      if (!p) return;
      const productId = p.id;
      shown++;

      const name = pickLangField(mc, "name", lang, "it");
      const shortText = pickLangField(mc, "short", lang, "it");
      const longText  = pickLangField(mc, "long", lang, "it");

      const img = imgUrl(mc);

      const date = mc.date || "";
      const time = mc.time || "";
      const level = mc.level || "";

      // testo della scheda (richiesta di Anna): Incluso / Prossima masterclass / Livello / Costo, poi partecipanti e totale
      const perPerson = p.priceCents ? CD.util.fillTemplate(tr("masterclass.costPer", "{price}"), { price: CD.money.format(p.priceCents, lang) }) : "";
      const levelText = level && /^(beginner|any|all|tutti|любой)$/i.test(String(level).trim()) ? tr("masterclass.levelAll", level) : level;
      let metaHtml = `<p class="mc-line"><strong>${esc(tr("masterclass.incLabel"))}</strong> ${esc(tr("masterclass.incText"))}</p>`;
      if (date || time) metaHtml += `<p class="mc-line"><strong>${esc(tr("masterclass.nextLabel"))}</strong><br>${esc(whenText(date, time, lang))}</p>`;
      if (levelText) metaHtml += `<p class="mc-line"><strong>${esc(tr("masterclass.levelLabel"))}</strong> ${esc(levelText)}</p>`;
      if (perPerson) metaHtml += `<p class="mc-line"><strong>${esc(tr("masterclass.costLabel"))}</strong> ${esc(perPerson)}</p>`;
      // posti: solo se tracciati davvero (non il testo libero "Max 6 persone" dei fogli vecchi) o se completo
      if (p.sold || (!p.legacy && p.seatsFree !== null)) metaHtml += seatsHtml(mc, p, lang, esc);
      const bookHtmlCard = bookingHtml(p, lang, esc, "c");
      const bookHtmlModal = bookingHtml(p, lang, esc, "m");

      const canBuy = !!(window.CD?.shop?.addProduct && !p.sold && CD.cart.personsCap(p));
      const pidAttr = esc(productId);

      // CARD
      const card = document.createElement("article");
      card.className = "card";

      const mailtoHref = esc(
        `mailto:ceramist.doronina@gmail.com?subject=${encodeURIComponent("Masterclass: " + name)}`
      );

      card.innerHTML = `
        <div class="media media-single" data-modal-target="mc-modal-${pidAttr}">
          <img src="${esc(img)}" alt="${esc(name)}" loading="lazy" decoding="async">
        </div>
        <div class="body">
          <h4>${esc(name)}</h4>
          <p>${esc(shortText)}</p>
          ${metaHtml}
          ${bookHtmlCard}
          <div class="card-actions">
            ${
              canBuy
                ? `<button class="card-btn primary" type="button" data-add-to-cart="${pidAttr}">${esc(buyLabel)}</button>`
                : `<a class="card-btn primary" href="${mailtoHref}" data-i18n="workshops.cta">${esc(ctaMailLabel)}</a>`
            }
            <button class="card-btn secondary" data-modal-target="mc-modal-${pidAttr}" data-i18n="workshops.details">
              ${esc(detailsLabel)}
            </button>
          </div>
        </div>
      `;
      grid.appendChild(card);

      // MODAL
      if (!modalRoot) return;

      const modal = document.createElement("div");
      modal.className = "modal";
      modal.id = `mc-modal-${productId}`;

      modal.innerHTML = `
        <div class="modal-dialog">
          <div class="modal-header">
            <h2 class="vase-title">${esc(name)}</h2>
            <button type="button" data-modal-close data-i18n-aria-label="modal.close" aria-label="${esc(tr("modal.close", "Close"))}">×</button>
          </div>
          <div class="modal-body">
            <div class="modal-body-inner">
              <div class="vase-detail-panel">
                <h3 class="vase-subtitle">${esc(shortText)}</h3>
                ${metaHtml}
                ${bookHtmlModal}
                <div class="vase-actions">
                  ${
                    canBuy
                      ? `<button type="button" class="vase-btn-primary" data-add-to-cart="${pidAttr}">${esc(buyLabel)}</button>`
                      : `<a class="vase-btn-primary" href="${mailtoHref}" data-i18n="workshops.cta">${esc(ctaMailLabel)}</a>`
                  }
                </div>
                <div class="accordion-panel active">
                  <p>${esc(longText)}</p>
                </div>
              </div>

              <div class="modal-gallery">
                <div class="modal-gallery-main">
                  <img data-src="${esc(img)}" alt="${esc(name)}" class="active" decoding="async">
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
      modalRoot.appendChild(modal);
    });

    // nessuna data in programma: nota tradotta (il mailto "Scrivimi" della sezione resta raggiungibile)
    // e lead "scegli una data" nascosto
    const stdShown = renderStandard(lang);
    const lead = document.getElementById("masterclass-lead");
    if (lead) lead.hidden = shown === 0;
    // senza workshop speciali ma con date standard: niente titolo/nota del calendario speciale
    const header = document.getElementById("masterclass-header");
    if (header) header.hidden = shown === 0 && stdShown > 0;
    if (shown === 0 && stdShown === 0) {
      grid.innerHTML = `<p class="catalogue-empty" role="status" data-i18n="workshops.noEvents">${esc(tr("workshops.noEvents", "No dates scheduled right now, write to me to arrange one."))}</p>`;
    }

    bindPersonsDelegate(grid);
    bindPersonsDelegate(modalRoot);

    // Click “Compra” → aggiungi al carrello Stripe (delegato unico)
    CD.util.bindAddToCart("[data-add-to-cart]");
    return shown;
  }

  // Export
  window.CD = window.CD || {};
  window.CD.masterclass = {
    loadRows,
    render,
    bookingHtml,
    seatsHtml,
    totalText
  };
})();
