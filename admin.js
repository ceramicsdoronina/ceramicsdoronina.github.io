// Area amministrativa, tappa 1: accesso con Google e dashboard in sola lettura (offerte, workshop prenotabili, ordini, certificati).
// Tutto il testo dei dati e' inserito con textContent (mai come HTML): niente iniezioni dai dati del foglio.
(function () {
  "use strict";
  const CFG = window.CD_ADMIN || {};
  const TOKEN_KEY = "cd_admin_token";
  const LANG_KEY = "cd_admin_lang";

  const T = {
    it: { title: "Amministrazione", loginTitle: "Accesso riservato", loginText: "Accedi con l'account Google autorizzato.", logout: "Esci", loading: "Caricamento…",
      notConfigured: "Accesso Google non ancora configurato (manca l'ID client).", denied: "Questo account Google non e' autorizzato.", failed: "Accesso non riuscito. Riprova.", sessionEnd: "Sessione scaduta: accedi di nuovo.",
      tabOffers: "Offerte", tabStd: "Workshop prenotabili", tabOrders: "Ordini", tabCerts: "Certificati",
      vasi: "Vasi", masterclass: "Workshop (righe del foglio)", certificati: "Carte regalo", readOnly: "Sola lettura: le modifiche si fanno ancora nel foglio Google.",
      none: "Nessun dato.", noOrders: "Ordini non disponibili (controlla lo Script Apps).", role: { admin: "amministratore", viewer: "sola lettura" },
      date: "Data", time: "Orario", kind: "Tipo", seats: "Posti liberi", price: "Prezzo", id: "ID" },
    en: { title: "Administration", loginTitle: "Restricted access", loginText: "Sign in with your authorised Google account.", logout: "Sign out", loading: "Loading…",
      notConfigured: "Google sign-in is not configured yet (client ID missing).", denied: "This Google account is not authorised.", failed: "Sign-in failed. Please retry.", sessionEnd: "Session expired: please sign in again.",
      tabOffers: "Offers", tabStd: "Bookable workshops", tabOrders: "Orders", tabCerts: "Gift certificates",
      vasi: "Vases", masterclass: "Workshops (sheet rows)", certificati: "Gift cards", readOnly: "Read-only: changes are still made in the Google sheet.",
      none: "No data.", noOrders: "Orders not available (check the Apps Script).", role: { admin: "administrator", viewer: "read-only" },
      date: "Date", time: "Time", kind: "Type", seats: "Free seats", price: "Price", id: "ID" },
    ru: { title: "Администрирование", loginTitle: "Закрытый доступ", loginText: "Войдите через авторизованный аккаунт Google.", logout: "Выйти", loading: "Загрузка…",
      notConfigured: "Вход через Google ещё не настроен (нет ID клиента).", denied: "Этот аккаунт Google не авторизован.", failed: "Не удалось войти. Повторите попытку.", sessionEnd: "Сессия истекла: войдите снова.",
      tabOffers: "Предложения", tabStd: "Доступные мастер-классы", tabOrders: "Заказы", tabCerts: "Сертификаты",
      vasi: "Вазы", masterclass: "Мастер-классы (строки таблицы)", certificati: "Подарочные сертификаты", readOnly: "Только просмотр: изменения пока вносятся в таблице Google.",
      none: "Нет данных.", noOrders: "Заказы недоступны (проверьте Apps Script).", role: { admin: "администратор", viewer: "только просмотр" },
      date: "Дата", time: "Время", kind: "Тип", seats: "Свободных мест", price: "Цена", id: "ID" },
  };
  const HANDS = { sh: { it: "Modellazione a mano", en: "Hand-building", ru: "Ручная лепка" }, sw: { it: "Tornio", en: "Pottery wheel", ru: "Гончарный круг" } };

  let lang = ["it", "en", "ru"].includes(localStorage.getItem(LANG_KEY)) ? localStorage.getItem(LANG_KEY) : (["it", "en", "ru"].includes((navigator.language || "").slice(0, 2)) ? navigator.language.slice(0, 2) : "it");
  let data = null;
  let tab = "offers";
  const $ = (id) => document.getElementById(id);
  const t = (k) => T[lang][k];

  function el(tag, props, children) {
    const n = document.createElement(tag);
    Object.entries(props || {}).forEach(([k, v]) => { if (k === "text") n.textContent = v; else if (k === "class") n.className = v; else n.setAttribute(k, v); });
    (children || []).forEach((c) => n.appendChild(c));
    return n;
  }

  function table(columns, rows) {
    if (!rows || !rows.length) return el("p", { class: "adm-empty", text: t("none") });
    const head = el("tr", {}, columns.map((c) => el("th", { text: c.label })));
    const body = rows.map((r) => el("tr", {}, columns.map((c) => el("td", { class: c.wrap ? "wrap" : "", text: String(c.get(r) == null ? "" : c.get(r)) }))));
    return el("div", { class: "adm-scroll" }, [el("table", {}, [el("thead", {}, [head]), el("tbody", {}, body)])]);
  }
  const col = (label, key, wrap) => ({ label, get: (r) => r[key], wrap });

  function offerCols(rows) {
    // mostra le colonne piu' utili che esistono nelle righe del foglio
    const want = ["id", "name_it", "name_ru", "name_en", "price", "price_1", "amount_eur", "venduto", "seats_total", "seats_booked", "date", "img1"];
    const has = new Set(); (rows || []).forEach((r) => Object.keys(r).forEach((k) => has.add(k)));
    return want.filter((k) => has.has(k)).map((k) => col(k, k, k.startsWith("name_")));
  }

  function render() {
    document.documentElement.lang = lang;
    document.querySelectorAll(".adm-lang button").forEach((b) => b.classList.toggle("on", b.dataset.lang === lang));
    $("adm-title").textContent = t("title");
    $("adm-login-title").textContent = t("loginTitle");
    $("adm-login-text").textContent = t("loginText");
    $("adm-logout").textContent = t("logout");
    if (!data) return;
    const tabs = [["offers", t("tabOffers")], ["std", t("tabStd")], ["orders", t("tabOrders")], ["certs", t("tabCerts")]];
    const nav = $("adm-tabs"); nav.textContent = "";
    tabs.forEach(([k, label]) => { const b = el("button", { type: "button", class: k === tab ? "on" : "", text: label }); b.addEventListener("click", () => { tab = k; render(); }); nav.appendChild(b); });
    const p = $("adm-panel"); p.textContent = "";
    p.appendChild(el("p", { class: "adm-note", text: t("readOnly") }));
    const o = data.orders;
    if (tab === "offers") {
      [["vasi", "vasi"], ["masterclass", "masterclass"], ["certificati", "certificati"]].forEach(([k, l]) => {
        p.appendChild(el("h3", { text: `${t(l)} (${(data.offers[k] || []).length})` }));
        p.appendChild(table(offerCols(data.offers[k]), data.offers[k]));
      });
    } else if (tab === "std") {
      p.appendChild(table([
        { label: t("date"), get: (r) => r.date }, { label: t("time"), get: (r) => r.time },
        { label: t("kind"), get: (r) => (HANDS[r.kind] || {})[lang] || r.kind }, { label: t("seats"), get: (r) => `${r.seatsFree}/${r.seatsTotal}` },
        { label: t("price"), get: (r) => (r.priceCents / 100).toFixed(2) + " €" }, { label: t("id"), get: (r) => r.id }], data.standard));
    } else if (tab === "orders") {
      if (!o) { p.appendChild(el("p", { class: "adm-empty", text: t("noOrders") })); return; }
      const cols = ["data_ora", "tipo", "nome", "email", "item_id", "prodotto", "quantita", "persone", "importo_riga", "totale_ordine"].map((k) => col(k, k, k === "prodotto"));
      [["vasi", "vasi"], ["masterclass", "masterclass"], ["certificati", "certificati"]].forEach(([k, l]) => { p.appendChild(el("h3", { text: `${t(l)} (${(o[k] || []).length})` })); p.appendChild(table(cols, o[k])); });
    } else {
      if (!o) { p.appendChild(el("p", { class: "adm-empty", text: t("noOrders") })); return; }
      p.appendChild(table(["numero", "data_ora", "stato", "formato", "destinatario", "mittente", "persone", "email_acquirente", "email_destinatario", "valido_fino", "email_inviata"].map((k) => col(k, k)), o.emessi));
    }
  }

  function showMsg(key, info) { const m = $("adm-msg"); m.textContent = key ? t(key) + (info ? ` [${info}]` : "") : ""; m.hidden = !key; }
  function show(loggedIn) {
    $("adm-login").hidden = loggedIn; $("adm-dash").hidden = !loggedIn;
    $("adm-logout").hidden = !loggedIn; $("adm-user").hidden = !loggedIn;
  }
  function logout(msg, info) { sessionStorage.removeItem(TOKEN_KEY); data = null; show(false); showMsg(msg || "", info); }

  async function load() {
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (!token) { show(false); return; }
    try {
      const res = await fetch(`${CFG.api}?action=data`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.status === 401 || res.status === 403) { logout(res.status === 401 ? "sessionEnd" : "denied"); return; }
      if (!res.ok) { let info = `HTTP ${res.status}`; try { const b = await res.json(); info += ` ${b.error || ""}`.trimEnd(); } catch (_) { /* corpo non JSON */ } logout("failed", info); return; }
      data = await res.json();
      show(true);
      $("adm-user").textContent = `${data.user.email} · ${t("role")[data.user.role] || data.user.role}`;
      render();
    } catch (err) { logout("failed", "network"); }
  }

  async function onCredential(resp) {
    showMsg("");
    try {
      const res = await fetch(`${CFG.api}?action=login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ credential: resp.credential }) });
      if (res.status === 403) {
        let info = "";
        try { const b = await res.json(); info = `${b.reason || ""} env=${b.env_list} sheet=${b.sheet_list}${b.signed_in_as ? " account=" + b.signed_in_as : ""}`.trim(); } catch (_) { /* corpo non JSON */ }
        showMsg("denied", info); return;
      }
      if (!res.ok) {
        let info = `HTTP ${res.status}`;
        try { const b = await res.json(); info += ` ${b.error || ""} ${b.reason || ""}`.trimEnd(); } catch (_) { /* corpo non JSON */ }
        showMsg("failed", info); return;
      }
      sessionStorage.setItem(TOKEN_KEY, (await res.json()).token);
      await load();
    } catch (err) { showMsg("failed", "network"); }
  }

  function initGoogle() {
    if (!CFG.clientId) { showMsg("notConfigured"); return; }
    if (!window.google || !google.accounts || !google.accounts.id) { setTimeout(initGoogle, 250); return; }
    google.accounts.id.initialize({ client_id: CFG.clientId, callback: onCredential, auto_select: false });
    google.accounts.id.renderButton($("adm-google"), { theme: "outline", size: "large", locale: lang });
  }

  document.querySelectorAll(".adm-lang button").forEach((b) => b.addEventListener("click", () => {
    lang = b.dataset.lang; localStorage.setItem(LANG_KEY, lang); render();
    const g = $("adm-google"); if (g && !sessionStorage.getItem(TOKEN_KEY)) { g.textContent = ""; initGoogle(); }
  }));
  $("adm-logout").addEventListener("click", () => logout(""));
  render();
  if (sessionStorage.getItem(TOKEN_KEY)) load(); else { show(false); initGoogle(); }
})();
