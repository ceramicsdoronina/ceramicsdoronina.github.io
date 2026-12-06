// booking.js - finestra "Prenotazione masterclass" con calendario (richiesta di Anna).
// Date prenotabili: venerdi' 18:00, sabato e domenica 11:00 (corsi di gruppo di 2 ore 15 minuti).
// La prenotazione NON passa dal carrello: la data scelta (con persone e totale) diventa un
// messaggio WhatsApp precompilato per Anna, che conferma la disponibilita' (i posti per data
// non sono tracciati sul sito, quindi nessun pagamento qui).
(function (root) {
  const PHONE = "393806327838";
  const MAX_PERSONS = 6;
  const HORIZON_DAYS = 183;                       // si prenota fino a circa 6 mesi avanti
  const DEFAULT_PRICE_CENTS = 4500;               // se il prezzo del prodotto non e' disponibile (scheda scaduta)
  const WORKSHOPS = [
    { key: "hand", id: "mc1" },
    { key: "wheel", id: "mc2" }
  ];
  // giorno della settimana (UTC) -> orario di inizio; durata fissa 2 h 15
  const START = { 5: "18:00", 6: "11:00", 0: "11:00" };

  // ── funzioni pure (testate in test/booking.test.js) ──
  const dayKey = (y, m, d) => y * 10000 + m * 100 + d;
  const dow = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const pad = (n) => String(n).padStart(2, "0");

  function addMinutes(hhmm, minutes) {
    const [h, m] = hhmm.split(":").map(Number);
    const t = h * 60 + m + minutes;
    return pad(Math.floor(t / 60) % 24) + ":" + pad(t % 60);
  }

  // {start, end} del corso di quel giorno, oppure null se non c'e' corso.
  function slotFor(y, m, d) {
    const start = START[dow(y, m, d)];
    return start ? { start, end: addMinutes(start, 135) } : null;
  }

  function daysBetween(a, b) {   // b - a in giorni, da {y,m,d}
    return Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86400000);
  }

  // prenotabile: c'e' un corso quel giorno, e' dopo oggi (Europe/Rome) ed entro l'orizzonte.
  function isBookable(y, m, d, today) {
    if (!slotFor(y, m, d)) return false;
    const n = daysBetween(today, { y, m, d });
    return n >= 1 && n <= HORIZON_DAYS;
  }

  // Griglia del mese a settimane che iniziano di lunedi': {offset: celle vuote iniziali, days}.
  function monthGrid(y, m) {
    return { offset: (dow(y, m, 1) + 6) % 7, days: new Date(Date.UTC(y, m, 0)).getUTCDate() };
  }

  function shiftMonth(y, m, delta) {
    const t = (y * 12 + (m - 1)) + delta;
    return { y: Math.floor(t / 12), m: (t % 12) + 1 };
  }

  function fill(tpl, vars) {
    return String(tpl == null ? "" : tpl).replace(/\{(\w+)\}/g, (all, k) => (vars && vars[k] != null ? String(vars[k]) : all));
  }

  function whatsappUrl(text) {
    return "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(text);
  }

  const pure = { slotFor, isBookable, monthGrid, shiftMonth, daysBetween, addMinutes, whatsappUrl, fill, MAX_PERSONS, HORIZON_DAYS, PHONE };

  // ── interfaccia (solo nel browser) ──
  function init(win) {
    const doc = win.document;
    const CD = win.CD;
    const esc = (s) => CD.util.escapeHtml(s);
    let state = null;     // null = chiusa
    let root = null;

    const lang = () => CD.i18n.getCurrentLang();
    const tr = (key, vars) => fill(CD.i18n.t("booking." + key, lang()) || "", vars);
    const today = () => CD.util.romeToday();
    const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    const fmtDate = (y, m, d, opts) => {
      try { return new Intl.DateTimeFormat(lang(), Object.assign({ timeZone: "UTC" }, opts)).format(new Date(Date.UTC(y, m - 1, d))); }
      catch (e) { return y + "-" + pad(m) + "-" + pad(d); }
    };

    function product(ws) {
      return (CD.shop && CD.shop.products && CD.shop.products[ws.id]) || null;
    }
    function priceCents(ws) {
      const p = product(ws);
      return p && p.priceCents ? p.priceCents : DEFAULT_PRICE_CENTS;
    }
    function wsName(ws) {
      const p = product(ws);
      return (p && p.titles && p.titles[lang()]) || tr(ws.key);
    }

    function monthHtml() {
      const { y, m } = state.month;
      const t = today();
      const grid = monthGrid(y, m);
      const first = shiftMonth(t.y, t.m, 0), last = shiftMonth(t.y, t.m, 6);
      const canPrev = dayKey(y, m, 1) > dayKey(first.y, first.m, 1);
      const canNext = dayKey(y, m, 1) < dayKey(last.y, last.m, 1);
      const wd = [0, 1, 2, 3, 4, 5, 6].map((i) => `<span class="bk-wd">${esc(fmtDate(2024, 1, 1 + i, { weekday: "short" }))}</span>`).join("");
      let cells = "";
      for (let i = 0; i < grid.offset; i++) cells += `<span class="bk-day bk-empty"></span>`;
      for (let d = 1; d <= grid.days; d++) {
        const ok = isBookable(y, m, d, t);
        const sel = state.date && state.date.y === y && state.date.m === m && state.date.d === d;
        const label = fmtDate(y, m, d, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
        cells += `<button type="button" class="bk-day${ok ? " is-avail" : ""}${sel ? " is-sel" : ""}" data-bk-day="${y}-${m}-${d}"${ok ? "" : " disabled"} aria-label="${esc(label)}"${sel ? ' aria-pressed="true"' : ""}>${d}</button>`;
      }
      return `<div class="bk-cal">
        <div class="bk-cal-head">
          <button type="button" class="bk-nav" data-bk-nav="-1" aria-label="${esc(tr("prev"))}"${canPrev ? "" : " disabled"}>‹</button>
          <strong>${esc(cap(fmtDate(y, m, 1, { month: "long", year: "numeric" })))}</strong>
          <button type="button" class="bk-nav" data-bk-nav="1" aria-label="${esc(tr("next"))}"${canNext ? "" : " disabled"}>›</button>
        </div>
        <div class="bk-grid">${wd}${cells}</div>
        <div class="bk-legend"><span><i class="bk-dot is-avail"></i>${esc(tr("avail"))}</span><span><i class="bk-dot is-sel"></i>${esc(tr("selected"))}</span><span><i class="bk-dot"></i>${esc(tr("unavailable"))}</span></div>
      </div>`;
    }

    function render() {
      if (!root || !state) return;
      const ws = WORKSHOPS.find((w) => w.key === state.ws) || WORKSHOPS[0];
      const cents = priceCents(ws);
      const fmt = (c) => CD.money.format(c, lang());
      const slot = state.date ? slotFor(state.date.y, state.date.m, state.date.d) : null;
      const total = cents * state.n;

      let href = "#";
      if (slot) {
        const dateTxt = fmtDate(state.date.y, state.date.m, state.date.d, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
        href = whatsappUrl(tr("msg", { name: wsName(ws), date: dateTxt, time: slot.start + "–" + slot.end, n: state.n, total: fmt(total) }));
      }

      const chips = WORKSHOPS.map((w) =>
        `<button type="button" class="bk-chip${w.key === ws.key ? " is-sel" : ""}" data-bk-ws="${w.key}" aria-pressed="${w.key === ws.key}">${esc(tr(w.key))}</button>`).join("");

      root.querySelector(".bk-body").innerHTML = `
        <p class="bk-label">${esc(tr("chooseWorkshop"))}</p>
        <div class="bk-chips">${chips}</div>
        <p class="bk-meta"><strong>${esc(wsName(ws))}</strong><br>${esc(tr("meta", { price: fmt(cents) }))}<br>Via San Donato 17r, Genova</p>

        <h4 class="bk-step">${esc(tr("step1"))}</h4>
        ${monthHtml()}

        <h4 class="bk-step">${esc(tr("step2"))}</h4>
        ${slot
          ? `<div class="bk-slot"><span>${esc(slot.start)} – ${esc(slot.end)}</span><small>${esc(tr("slotGroup"))}</small></div>`
          : `<p class="bk-hint">${esc(tr("pickDate"))}</p>`}

        <h4 class="bk-step">${esc(tr("step3"))}</h4>
        <div class="bk-persons">
          <span>${esc(tr("persons"))}<small>${esc(tr("meta", { price: fmt(cents) }).split(" · ")[0])}</small></span>
          <span class="bk-stepper">
            <button type="button" data-bk-n="-1" aria-label="−"${state.n <= 1 ? " disabled" : ""}>−</button>
            <output aria-live="polite">${state.n}</output>
            <button type="button" data-bk-n="1" aria-label="+"${state.n >= MAX_PERSONS ? " disabled" : ""}>+</button>
          </span>
        </div>
        <div class="bk-total"><span>${esc(tr("total"))}</span><strong>${esc(fmt(total))}</strong></div>
        <a class="vase-btn-primary bk-go${slot ? "" : " is-off"}" href="${esc(href)}" target="_blank" rel="noopener"${slot ? "" : ' aria-disabled="true" tabindex="-1"'}>${esc(tr("proceed"))}</a>
        <p class="bk-note">${esc(tr("includes"))}. ${esc(tr("note"))}</p>`;
      root.querySelector(".bk-title").textContent = tr("title");
    }

    function ensureRoot() {
      if (root) return root;
      root = doc.createElement("div");
      root.className = "modal booking-modal";
      root.id = "booking-modal";
      root.setAttribute("role", "dialog");
      root.setAttribute("aria-modal", "true");
      root.setAttribute("aria-labelledby", "booking-title");
      root.innerHTML = `<div class="modal-dialog booking-dialog">
          <div class="modal-header"><h2 class="vase-title bk-title" id="booking-title"></h2>
            <button type="button" data-modal-close aria-label="${esc(CD.i18n.t("modal.close", lang()) || "Close")}">×</button></div>
          <div class="modal-body"><div class="bk-body"></div></div>
        </div>`;
      doc.body.appendChild(root);

      root.addEventListener("click", (e) => {
        const t = e.target.closest ? e.target : null;
        if (!t) return;
        let el;
        if ((el = t.closest("[data-bk-ws]"))) { state.ws = el.getAttribute("data-bk-ws"); render(); return; }
        if ((el = t.closest("[data-bk-nav]"))) { state.month = shiftMonth(state.month.y, state.month.m, Number(el.getAttribute("data-bk-nav"))); render(); return; }
        if ((el = t.closest("[data-bk-day]")) && !el.disabled) {
          const [y, m, d] = el.getAttribute("data-bk-day").split("-").map(Number);
          state.date = { y, m, d }; render(); return;
        }
        if ((el = t.closest("[data-bk-n]"))) {
          state.n = Math.min(MAX_PERSONS, Math.max(1, state.n + Number(el.getAttribute("data-bk-n")))); render(); return;
        }
        if ((el = t.closest(".bk-go")) && el.getAttribute("aria-disabled") === "true") e.preventDefault();
      });
      // il bottone "Chiudi" e lo sfondo sono gestiti dal delegato comune dei modali (util.bindModalDelegate)
      new win.MutationObserver(() => { if (state) render(); }).observe(doc.documentElement, { attributes: true, attributeFilter: ["lang"] });
      doc.addEventListener("keydown", (e) => { if (e.key === "Escape" && root.classList.contains("open")) root.classList.remove("open"); });
      return root;
    }

    function open(wsKey) {
      const t = today();
      state = { ws: WORKSHOPS.some((w) => w.key === wsKey) ? wsKey : WORKSHOPS[0].key, month: { y: t.y, m: t.m }, date: null, n: 1 };
      ensureRoot();
      render();
      root.classList.add("open");
      const close = root.querySelector("[data-modal-close]");
      if (close && close.focus) close.focus();
    }

    doc.addEventListener("click", (e) => {
      const trg = e.target.closest ? e.target.closest("[data-booking-open]") : null;
      if (!trg) return;
      e.preventDefault();
      open(trg.getAttribute("data-booking-open") || undefined);
    });
    CD.booking.open = open;
  }

  root.CD = root.CD || {};
  root.CD.booking = pure;
  if (typeof module !== "undefined" && module.exports) module.exports = pure;
  if (root.document) {
    const start = () => { if (root.CD && root.CD.util && root.CD.i18n && root.CD.money) init(root); };
    if (root.document.readyState === "loading") root.document.addEventListener("DOMContentLoaded", start);
    else start();
  }
})(typeof window !== "undefined" ? window : globalThis);
