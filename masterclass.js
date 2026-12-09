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

  // Calendario (mese) con i giorni prenotabili, orari del giorno scelto, poi persone e pulsante "Prenota".
  // Stato scelto (giorno, mese mostrato, sessione) conservato fra i re-render (cambio lingua, dati live in ritardo).
  const stdState = { kind: "", day: "", month: "", id: "" };
  let stdSessions = [];

  const pad2 = (n) => String(n).padStart(2, "0");

  function stdIntl(lang, opts, y, m, d) {
    try { return new Intl.DateTimeFormat(lang, Object.assign({ timeZone: "UTC" }, opts)).format(new Date(Date.UTC(y, m - 1, d, 12))); }
    catch (e) { return ""; }
  }

  function monthGridHtml(lang, esc, days, month) {
    const [y, m] = month.split("-").map(Number);
    const lead = (new Date(Date.UTC(y, m - 1, 1, 12)).getUTCDay() + 6) % 7;   // lunedi' = 0
    const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
    // 2024-01-01 e' un lunedi'
    const head = Array.from({ length: 7 }, (_, i) => `<span class="std-wd">${esc(stdIntl(lang, { weekday: "short" }, 2024, 1, 1 + i))}</span>`).join("");
    let cells = "";
    for (let i = 0; i < lead; i++) cells += `<span class="std-day std-day--empty"></span>`;
    for (let d = 1; d <= count; d++) {
      const iso = `${y}-${pad2(m)}-${pad2(d)}`;
      const info = days.get(iso);
      if (info && info.open) {
        cells += `<button type="button" class="std-day std-day--avail${iso === stdState.day ? " is-sel" : ""}" data-std-day="${iso}" aria-pressed="${iso === stdState.day}">${d}</button>`;
      } else {
        cells += `<span class="std-day">${d}</span>`;
      }
    }
    return `<div class="std-grid7">${head}${cells}</div>`;
  }

  function drawStandard(lang) {
    const grid = document.getElementById("std-modal-body");
    if (!grid) return;
    const esc = CD.util.escapeHtml;
    const tr = (key) => (window.CD?.i18n?.t?.(key, lang)) || "";
    // giorni con sessioni (open = almeno una con posti liberi)
    const days = new Map();
    stdSessions.filter((s) => s.kind === stdState.kind).forEach((s) => {
      const d = days.get(s.date) || { open: false, list: [] };
      d.list.push(s);
      if (s.seatsFree > 0) d.open = true;
      days.set(s.date, d);
    });
    const openDays = [...days.keys()].filter((k) => days.get(k).open).sort();
    if (!days.has(stdState.day) || !days.get(stdState.day).open) stdState.day = openDays[0] || "";
    const months = [...new Set(openDays.map((k) => k.slice(0, 7)))];
    if (!stdState.month || !months.includes(stdState.month)) stdState.month = (stdState.day || openDays[0] || "").slice(0, 7);
    if (!stdState.month) { grid.innerHTML = ""; return; }
    const mi = months.indexOf(stdState.month);
    const [y, m] = stdState.month.split("-").map(Number);
    const monthTitle = stdIntl(lang, { month: "long", year: "numeric" }, y, m, 1);

    const kindOrder = { sh: 0, sw: 1 };
    const list = (stdState.day ? days.get(stdState.day).list : []).slice().sort((a, b) => a.time.localeCompare(b.time) || kindOrder[a.kind] - kindOrder[b.kind]);
    if (!list.some((s) => s.id === stdState.id && s.seatsFree > 0)) {
      const firstOpen = list.find((s) => s.seatsFree > 0);
      stdState.id = firstOpen ? firstOpen.id : "";
    }

    const times = list.map((s) => {
      const k = STD_KINDS.find((x) => x.kind === s.kind);
      const seats = s.seatsFree === 0 ? tr("masterclass.soldOut")
        : CD.util.fillTemplate(tr(s.seatsFree === 1 ? "masterclass.seatsFreeOne" : "masterclass.seatsFree"), { n: s.seatsFree });
      return `<button type="button" class="std-time${s.id === stdState.id ? " is-sel" : ""}" data-std-session="${esc(s.id)}"${s.seatsFree === 0 ? " disabled" : ""} aria-pressed="${s.id === stdState.id}">` +
        `<strong>${esc(s.time.replace("-", "–"))}</strong><span>${esc(stdMsg(lang, k.name))}</span><small>${esc(seats)}</small></button>`;
    }).join("");

    const p = stdState.id ? window.CD?.shop?.products?.[stdState.id] : null;
    const canBuy = !!(p && window.CD?.shop?.addProduct && !p.sold && CD.cart.personsCap(p));
    const book = p ? bookingHtml(p, lang, esc, "s") +
      (canBuy ? `<div class="card-actions"><button class="card-btn primary" type="button" data-add-to-cart="${esc(p.id)}">${esc(stdMsg(lang, "infoBook"))}</button></div><p class="std-tagline">${esc(stdMsg(lang, "infoTagline"))}</p>` : "") : "";
    const kind = STD_KINDS.find((x) => stdState.id.startsWith(x.kind + "-"));
    const desc = kind ? `<p class="std-desc">${esc(stdMsg(lang, kind.short))}</p>` : "";

    grid.innerHTML = `<div class="std-widget">
      <h4 class="std-step">${esc(stdMsg(lang, "stdStep1"))}</h4>
      <div class="std-cal">
        <div class="std-nav">
          <button type="button" class="std-arrow" data-std-nav="-1" aria-label="${esc(stdMsg(lang, "stdPrevMonth"))}"${mi <= 0 ? " disabled" : ""}>‹</button>
          <strong>${esc(monthTitle)}</strong>
          <button type="button" class="std-arrow" data-std-nav="1" aria-label="${esc(stdMsg(lang, "stdNextMonth"))}"${mi >= months.length - 1 ? " disabled" : ""}>›</button>
        </div>
        ${monthGridHtml(lang, esc, days, stdState.month)}
        <p class="std-legend"><i class="std-dot std-dot--avail"></i>${esc(stdMsg(lang, "stdAvail"))} <i class="std-dot std-dot--sel"></i>${esc(stdMsg(lang, "stdSelected"))} <i class="std-dot"></i>${esc(stdMsg(lang, "stdUnavail"))}</p>
      </div>
      <h4 class="std-step">${esc(stdMsg(lang, "stdStep2"))}</h4>
      <div class="std-times">${times}</div>
      ${desc}
      <div data-std-book>${book}</div>
    </div>`;
  }

  // Apre il calendario (pop-up) del tipo scelto.
  function openStandard(kind, lang) {
    const modal = document.getElementById("std-modal");
    if (!modal) return;
    const k = STD_KINDS.find((x) => x.kind === kind);
    if (stdState.kind !== kind) { stdState.day = ""; stdState.month = ""; stdState.id = ""; }
    stdState.kind = kind;
    const title = modal.querySelector("[data-std-title]");
    if (title && k) title.textContent = stdMsg(lang, k.name);
    drawStandard(lang);
    CD.util.openModal(modal);
  }

  const ICON = {
    group: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 19c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M15 14c3 0 6 1.6 6 5"/></svg>',
    one: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3.1-6.5 7-6.5s7 2.5 7 6.5"/></svg>',
    two: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/></svg>',
    cap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5"/></svg>',
    cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>'
  };

  // Finestra informativa sui workshop (tipi, formati, orari, cosa e' incluso).
  function infoHtml(lang) {
    const esc = CD.util.escapeHtml;
    const t = (k) => esc(stdMsg(lang, k));
    const tr = (key) => esc((window.CD?.i18n?.t?.(key, lang)) || "");
    const bullets = (keys) => '<ul class="info-bullets">' + keys.map((k) => `<li>${t(k)}</li>`).join("") + "</ul>";
    const fmt = (icon, k) => `<li>${ICON[icon]}<span>${t(k)}</span></li>`;
    const day = (k, time) => `<li class="info-row">${ICON.cal}<span>${t(k)}</span><strong>${time}</strong></li>`;
    return `<div class="info-body">
      <section><h4>${t("typesTitle").replace(/:$/, "")}</h4>${bullets(["type1", "type2"])}</section>
      <section><h4>${t("formatsTitle").replace(/:$/, "")}</h4>
        <ul class="info-formats">${fmt("group", "format1")}${fmt("one", "format2")}${fmt("two", "format3")}</ul></section>
      <div class="info-tiles">
        <div>${ICON.clock}<span><small>${t("infoDuration")}</small><strong>${t("infoDurationVal")}</strong></span></div>
        <div>${ICON.cap}<span><small>${t("infoLevel")}</small><strong>${t("infoLevelVal")}</strong></span></div>
      </div>
      <section><h4>${t("groupTitle").replace(/:$/, "")}</h4>
        <ul class="info-days">${day("infoDay1", "18:00")}${day("infoDay2", "11:00")}${day("infoDay3", "11:00")}</ul>
        <p class="info-note">${t("infoOnRequest")}</p></section>
      <section><h4>${t("infoIncTitle")}</h4>
        <ul class="info-checks">${["infoInc1", "infoInc2", "infoInc3", "infoInc4", "infoInc5"].map((k) => `<li>${t(k)}</li>`).join("")}</ul></section>
      <section><h4>${t("infoReadyTitle")}</h4>
        <p>${t("infoReadyText")}</p>
        <p class="info-addr">${ICON.pin}<span><small>${t("infoAddressLabel")}</small>${tr("contact.addressValue")}</span></p></section>
      <button type="button" class="info-book" data-info-book>${t("infoBook")}</button>
      <p class="std-tagline">${t("infoTagline")}</p>
    </div>`;
  }

  function buildInfoModal(modalRoot, lang) {
    const esc = CD.util.escapeHtml;
    const modal = document.createElement("div");
    modal.className = "modal";
    modal.id = "info-modal";
    modal.innerHTML = `
      <div class="modal-dialog std-dialog info-dialog">
        <div class="modal-header">
          <h2 class="vase-title">${esc(stdMsg(lang, "infoTitle"))}</h2>
          <button type="button" data-modal-close aria-label="${esc((window.CD?.i18n?.t?.("modal.close", lang)) || "Close")}">×</button>
        </div>
        <div class="modal-body"><div class="std-modal-inner">${infoHtml(lang)}</div></div>
      </div>`;
    modalRoot.appendChild(modal);
    modal.addEventListener("click", (e) => {
      if (e.target && e.target.closest && e.target.closest("[data-info-book]")) {
        modal.classList.remove("open");
        const box = document.getElementById("standard-workshops");
        if (box && !box.hidden && box.scrollIntoView) box.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  function openInfo() {
    const modal = document.getElementById("info-modal");
    if (modal) CD.util.openModal(modal);
  }

  // Due schede (mano, tornio) con foto; "Prenota" apre il calendario in un pop-up.
  // Ritorna il numero di sessioni offerte (0: il blocco e' nascosto).
  function renderStandard(lang) {
    const box = document.getElementById("standard-workshops");
    const grid = document.getElementById("standard-grid");
    if (!box || !grid) return 0;
    const esc = CD.util.escapeHtml;
    const tr = (key) => (window.CD?.i18n?.t?.(key, lang)) || "";
    // le date arrivano dal server, che ha gia' tolto quelle del foglio DateNoWorkshop
    const list = Array.isArray(window.__standardSessions) ? window.__standardSessions : [];
    stdSessions = list.filter((s) => !CD.util.isPastEvent(s.date));
    stdSessions.forEach(registerStandard);
    const modalRoot = document.getElementById("masterclass-modal-container");
    const wasOpen = !!(modalRoot && modalRoot.querySelector && modalRoot.querySelector(".modal.open"));
    grid.innerHTML = "";
    if (modalRoot) { modalRoot.innerHTML = ""; buildInfoModal(modalRoot, lang); }
    const pageBtn = document.querySelector("[data-workshops-info]");
    if (pageBtn && !pageBtn.dataset.bound) { pageBtn.dataset.bound = "1"; pageBtn.addEventListener("click", openInfo); }
    box.hidden = stdSessions.length === 0;
    if (!stdSessions.length) return 0;

    const cost = CD.util.fillTemplate(tr("masterclass.costPer"), { price: CD.money.format(stdSessions[0].priceCents, lang) });
    const buyLabel = tr("masterclass.book") || "Prenota";
    STD_KINDS.forEach((k) => {
      const hasOpen = stdSessions.some((s) => s.kind === k.kind && s.seatsFree > 0);
      const card = document.createElement("article");
      card.className = "card std-card";
      card.innerHTML = `
        <div class="media media-single"><img src="${esc(IMG_DIR + "/" + k.img)}" alt="${esc(stdMsg(lang, k.name))}" loading="lazy" decoding="async"></div>
        <div class="body">
          <h4>${esc(stdMsg(lang, k.name))}</h4>
          <p>${esc(stdMsg(lang, k.short))}</p>
          <div class="card-price"><span class="price-current">${esc(cost)}</span></div>
          <div class="card-actions">${hasOpen
            ? `<button class="card-btn primary" type="button" data-std-open="${esc(k.kind)}">${esc(buyLabel)}</button>`
            : `<p class="mc-seats mc-seats--full">${esc(stdMsg(lang, "stdNoDates"))}</p>`}
            <button class="card-btn secondary" type="button" data-std-info="${esc(k.kind)}">${esc(stdMsg(lang, "stdInfo"))}</button></div>
        </div>`;
      grid.appendChild(card);
    });

    if (modalRoot) {
      const modal = document.createElement("div");
      modal.className = "modal";
      modal.id = "std-modal";
      modal.innerHTML = `
        <div class="modal-dialog std-dialog">
          <div class="modal-header">
            <h2 class="vase-title" data-std-title></h2>
            <button type="button" data-modal-close aria-label="${esc(tr("modal.close") || "Close")}">×</button>
          </div>
          <div class="modal-body"><div class="std-modal-inner" id="std-modal-body"></div></div>
        </div>`;
      modalRoot.appendChild(modal);
      // cambio lingua con il pop-up aperto: lo si ridisegna
      if (wasOpen && stdState.kind) openStandard(stdState.kind, lang);
    }

    if (!grid.dataset.stdBound) {
      grid.dataset.stdBound = "1";
      grid.addEventListener("click", (e) => {
        const i = e.target && e.target.closest ? e.target.closest("[data-std-info]") : null;
        if (i) { openInfo(); return; }
        const b = e.target && e.target.closest ? e.target.closest("[data-std-open]") : null;
        if (b) openStandard(b.getAttribute("data-std-open"), CD.i18n.getCurrentLang());
      });
    }
    const root = document.getElementById("masterclass-modal-container");
    if (root && !root.dataset.stdBound) {
      root.dataset.stdBound = "1";
      root.addEventListener("click", (e) => {
        const add = e.target && e.target.closest ? e.target.closest("[data-add-to-cart]") : null;
        // aggiunto al carrello: il pop-up si chiude (l'handler globale legge ancora persone e id dal pulsante)
        if (add) { const m = document.getElementById("std-modal"); if (m) setTimeout(() => m.classList.remove("open"), 0); return; }
        const t = e.target && e.target.closest ? e.target.closest("[data-std-day], [data-std-session], [data-std-nav]") : null;
        if (!t || t.disabled) return;
        if (t.hasAttribute("data-std-day")) { stdState.day = t.getAttribute("data-std-day"); stdState.id = ""; }
        else if (t.hasAttribute("data-std-session")) stdState.id = t.getAttribute("data-std-session");
        else {
          const [y, m] = stdState.month.split("-").map(Number);
          const d = new Date(Date.UTC(y, m - 1 + Number(t.getAttribute("data-std-nav")), 1));
          stdState.month = `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}`;
        }
        drawStandard(CD.i18n.getCurrentLang());
      });
      bindPersonsDelegate(root);
    }
    return stdSessions.length;
  }

  // Solo workshop standard (prenotabili dal calendario): i workshop speciali del foglio non sono piu' mostrati.
  // Ritorna il numero di sessioni offerte (0 = blocco nascosto).
  function render(items, lang) {
    // regola unica: si svuotano i prodotti di questa sorgente (sessioni nel frattempo passate o completate)
    CD.util.clearProducts("masterclass");
    const shown = renderStandard(lang);
    // delegato unico "Prenota" (aggiunge al carrello)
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
    totalText,
    openStandard
  };
})();
