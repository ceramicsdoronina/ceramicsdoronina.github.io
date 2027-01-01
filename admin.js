// Area amministrativa: accesso con Google, incassi e statistiche, modifica delle offerte, ordini e certificati.
// Tutto il testo dei dati e' inserito con textContent (mai come HTML): niente iniezioni dai dati del foglio.
(function () {
  "use strict";
  const CFG = window.CD_ADMIN || {};
  const TOKEN_KEY = "cd_admin_token";
  const LANG_KEY = "cd_admin_lang";
  const LANGS = ["it", "en", "ru"];

  // ---------- testi dell'interfaccia ----------
  const T = {
    it: { title: "Amministrazione", loginTitle: "Accesso riservato", loginText: "Accedi con l'account Google autorizzato.", logout: "Esci", loading: "Caricamento…",
      stdEditNote: "Qui puoi escludere date (ferie, eventi) o riattivarle. Si scrive nella scheda DateNoWorkshop del foglio. Le prenotazioni gia' fatte non vengono cancellate.", stdRange: "Escludi o riattiva un intervallo di date", from: "Dal", to: "Al", exclude: "Escludi", reactivate: "Riattiva", excluded: "Escluso", bookable: "Prenotabile", errRange: "Intervallo non valido (massimo 120 giorni).", rangeDone: "Fatto. La pagina si aggiorna.", day: "Giorno", status: "Stato", handSeats: "Posti mano", wheelSeats: "Posti tornio",
      chartTrend: "Andamento (grafico a barre)", chartType: "Per tipo di acquisto (torta)", chartCountry: "Per provenienza (torta)", other: "Altri", chartHint: "Tocca una barra per vedere quel periodo.",
      notConfigured: "Accesso Google non ancora configurato (manca l'ID client).", denied: "Questo account Google non e' autorizzato.", failed: "Accesso non riuscito. Riprova.", sessionEnd: "Sessione scaduta: accedi di nuovo.",
      tabRevenue: "Incassi", tabOffers: "Offerte", tabStd: "Workshop prenotabili", tabOrders: "Ordini", tabCerts: "Certificati",
      readOnly: "Sola lettura: il tuo accesso non permette modifiche.", none: "Nessun dato.", noOrders: "Dati non disponibili (aggiorna lo Script Apps alla versione 16).",
      role: { admin: "amministratore", viewer: "sola lettura" },
      date: "Data", time: "Orario", kind: "Tipo", seats: "Posti liberi", price: "Prezzo", id: "ID",
      revTotal: "Incassato in totale", revWeek: "Questa settimana", revMonth: "Questo mese", revYear: "Quest'anno", orders: "ordini",
      revNote: "Incassi = totale pagato dai clienti (sconti detratti, spedizione inclusa), prima delle commissioni di Stripe e dei costi. Una riga per ordine.",
      by: "Periodo", week: "Settimana", month: "Mese", year: "Anno", byType: "Per tipo di acquisto", byCountry: "Per provenienza (paese)", trend: "Andamento",
      type: "Tipo", amount: "Importo", ordersCol: "Ordini", unknown: "Non indicato",
      types: { vasi: "Vasi", masterclass: "Workshop", certificati: "Carte regalo" },
      newItem: "+ Nuova", edit: "Modifica", hide: "Nascondi", show: "Mostra", hidden: "nascosta", save: "Salva", cancel: "Annulla", saved: "Salvato.", saving: "Salvataggio…",
      newTitle: "Nuova offerta", editTitle: "Modifica offerta", idLabel: "Codice (ID)", idHelp: "Non modificabile dopo la creazione.",
      confirmHide: "Nascondere questa offerta dal sito? Si puo' rimostrare in qualsiasi momento.",
      errValue: "Valore non valido", errExists: "Esiste gia' un'offerta con questo codice.", errId: "Codice non valido (es. v12, mc5, gc-10).", errGeneric: "Salvataggio non riuscito. Riprova.", errReadOnly: "Il tuo accesso e' in sola lettura.",
      sitePropagation: "Le modifiche compaiono sul sito entro pochi minuti.", photoNote: "Le foto si caricano con il pulsante \"Carica foto\" accanto a ogni campo foto.", upPhoto: "Carica foto", upBusy: "Caricamento…", upDone: "Foto caricata: compare sul sito entro 1-2 minuti.", upErrBig: "Foto troppo grande.", upErrImage: "Formato non valido: usa una foto JPG, PNG o WebP.", upErrConf: "Caricamento non attivo: manca la configurazione GitHub.", upErrGeneric: "Caricamento non riuscito. Riprova.", tabPhotos: "Foto vasi", tabOld: "Vasi vecchi", del: "Elimina", close: "Chiudi", done: "Fatto.", loadingShort: "Caricamento…", errBusy: "GitHub è occupato: riprova tra un attimo.", confirmDel: "Eliminare questo vaso? Le sue foto e la scheda completa vengono salvate in Vasi vecchi; il vaso sparisce dal sito e dalla tabella.", delFailed: "Eliminazione non riuscita. Riprova.", delHalf: "Foto e scheda sono state salvate in Vasi vecchi, ma il vaso è ancora nella tabella. Riprova a eliminarlo.", delScript: "Serve la versione 19 dello script Google: ridistribuiscilo.", libTitle: "Foto vasi (da usare per i nuovi vasi)", libUpload: "Carica foto (anche più di una)", libEmpty: "Nessuna foto in attesa.", libDelSel: "Elimina le selezionate", libConfirm: "Eliminare definitivamente le foto selezionate?", thumbNote: "Le miniature compaiono 1-2 minuti dopo il caricamento.", oldTitle: "Vasi vecchi (archivio dei vasi eliminati)", oldEmpty: "Nessun vaso archiviato.", oldCard: "Scheda", oldCopy: "Copia le foto selezionate in Foto vasi", oldDel: "Elimina definitivamente", oldConfirm: "Eliminare definitivamente questo vaso archiviato con tutte le sue foto? Non si può annullare.", oldNoCard: "La scheda non è ancora disponibile: riprova tra 1-2 minuti.", oldPick: "Seleziona le foto da copiare.", copied: "Foto copiate in Foto vasi.", pickLib: "Da Foto vasi", pickOld: "Da Vasi vecchi", pickTitle: "Scegli una foto", pickLibHelp: "La foto scelta viene spostata nella cartella del sito al salvataggio.", pickOldHelp: "La foto scelta viene copiata: l'archivio resta com'è.", pickNone: "Nessuna foto disponibile.", chosenLib: "Da Foto vasi: verrà spostata al salvataggio.", chosenOld: "Da Vasi vecchi: verrà copiata al salvataggio.", dup: "Duplica", dupFailed: "Duplicazione non riuscita. Riprova.", dupHint: "Copia creata: è NASCOSTA sul sito. Cambia prezzi, testi e foto, salva, poi premi Mostra nell'elenco.", dupDropped: "valore non copiato, da reinserire" },
    en: { title: "Administration", loginTitle: "Restricted access", loginText: "Sign in with your authorised Google account.", logout: "Sign out", loading: "Loading…",
      stdEditNote: "Here you can exclude dates (holidays, events) or reactivate them. It writes to the DateNoWorkshop tab of the sheet. Existing bookings are not cancelled.", stdRange: "Exclude or reactivate a range of dates", from: "From", to: "To", exclude: "Exclude", reactivate: "Reactivate", excluded: "Excluded", bookable: "Bookable", errRange: "Invalid range (120 days at most).", rangeDone: "Done. The page refreshes.", day: "Day", status: "Status", handSeats: "Hand-building seats", wheelSeats: "Wheel seats",
      chartTrend: "Trend (bar chart)", chartType: "By type of purchase (pie)", chartCountry: "By origin (pie)", other: "Other", chartHint: "Tap a bar to see that period.",
      notConfigured: "Google sign-in is not configured yet (client ID missing).", denied: "This Google account is not authorised.", failed: "Sign-in failed. Please retry.", sessionEnd: "Session expired: please sign in again.",
      tabRevenue: "Revenue", tabOffers: "Offers", tabStd: "Bookable workshops", tabOrders: "Orders", tabCerts: "Gift certificates",
      readOnly: "Read-only: your access does not allow changes.", none: "No data.", noOrders: "Data not available (update the Apps Script to version 16).",
      role: { admin: "administrator", viewer: "read-only" },
      date: "Date", time: "Time", kind: "Type", seats: "Free seats", price: "Price", id: "ID",
      revTotal: "Total revenue", revWeek: "This week", revMonth: "This month", revYear: "This year", orders: "orders",
      revNote: "Revenue = total paid by customers (discounts deducted, shipping included), before Stripe fees and costs. One entry per order.",
      by: "Period", week: "Week", month: "Month", year: "Year", byType: "By type of purchase", byCountry: "By origin (country)", trend: "Trend",
      type: "Type", amount: "Amount", ordersCol: "Orders", unknown: "Not given",
      types: { vasi: "Vases", masterclass: "Workshops", certificati: "Gift cards" },
      newItem: "+ New", edit: "Edit", hide: "Hide", show: "Show", hidden: "hidden", save: "Save", cancel: "Cancel", saved: "Saved.", saving: "Saving…",
      newTitle: "New offer", editTitle: "Edit offer", idLabel: "Code (ID)", idHelp: "Cannot be changed after creation.",
      confirmHide: "Hide this offer from the site? You can show it again at any time.",
      errValue: "Invalid value", errExists: "An offer with this code already exists.", errId: "Invalid code (e.g. v12, mc5, gc-10).", errGeneric: "Could not save. Please retry.", errReadOnly: "Your access is read-only.",
      sitePropagation: "Changes appear on the site within a few minutes.", photoNote: "Photos are uploaded with the \"Upload photo\" button next to each photo field.", upPhoto: "Upload photo", upBusy: "Uploading…", upDone: "Photo uploaded: it shows on the site within 1-2 minutes.", upErrBig: "Photo too large.", upErrImage: "Invalid format: use a JPG, PNG or WebP photo.", upErrConf: "Upload is off: the GitHub setup is missing.", upErrGeneric: "Upload failed. Please retry.", tabPhotos: "Vase photos", tabOld: "Old vases", del: "Delete", close: "Close", done: "Done.", loadingShort: "Loading…", errBusy: "GitHub is busy: retry in a moment.", confirmDel: "Delete this vase? Its photos and full card are saved in Old vases; the vase disappears from the site and from the table.", delFailed: "Could not delete. Please retry.", delHalf: "Photos and card were saved in Old vases, but the vase is still in the table. Retry the deletion.", delScript: "Version 19 of the Google script is needed: redeploy it.", libTitle: "Vase photos (for future vases)", libUpload: "Upload photos (several at once)", libEmpty: "No photos waiting.", libDelSel: "Delete selected", libConfirm: "Permanently delete the selected photos?", thumbNote: "Thumbnails appear 1-2 minutes after the upload.", oldTitle: "Old vases (archive of deleted vases)", oldEmpty: "No archived vases.", oldCard: "Card", oldCopy: "Copy selected photos to Vase photos", oldDel: "Delete permanently", oldConfirm: "Permanently delete this archived vase with all its photos? This cannot be undone.", oldNoCard: "The card is not available yet: retry in 1-2 minutes.", oldPick: "Select the photos to copy.", copied: "Photos copied to Vase photos.", pickLib: "From Vase photos", pickOld: "From Old vases", pickTitle: "Choose a photo", pickLibHelp: "The chosen photo is moved to the site folder when you save.", pickOldHelp: "The chosen photo is copied: the archive stays as it is.", pickNone: "No photos available.", chosenLib: "From Vase photos: it will be moved on save.", chosenOld: "From Old vases: it will be copied on save.", dup: "Duplicate", dupFailed: "Could not duplicate. Please retry.", dupHint: "Copy created: it is HIDDEN on the site. Change prices, texts and photos, save, then press Show in the list.", dupDropped: "value not copied, please re-enter" },
    ru: { title: "Администрирование", loginTitle: "Закрытый доступ", loginText: "Войдите через авторизованный аккаунт Google.", logout: "Выйти", loading: "Загрузка…",
      stdEditNote: "Здесь можно исключить даты (отпуск, события) или вернуть их. Изменения записываются во вкладку DateNoWorkshop таблицы. Уже сделанные бронирования не отменяются.", stdRange: "Исключить или вернуть диапазон дат", from: "С", to: "По", exclude: "Исключить", reactivate: "Вернуть", excluded: "Исключена", bookable: "Доступна", errRange: "Неверный диапазон (не более 120 дней).", rangeDone: "Готово. Страница обновляется.", day: "День", status: "Статус", handSeats: "Места: лепка", wheelSeats: "Места: круг",
      chartTrend: "Динамика (столбчатая диаграмма)", chartType: "По типу покупки (круговая)", chartCountry: "По происхождению (круговая)", other: "Другие", chartHint: "Нажмите на столбец, чтобы увидеть этот период.",
      notConfigured: "Вход через Google ещё не настроен (нет ID клиента).", denied: "Этот аккаунт Google не авторизован.", failed: "Не удалось войти. Повторите попытку.", sessionEnd: "Сессия истекла: войдите снова.",
      tabRevenue: "Доходы", tabOffers: "Предложения", tabStd: "Доступные мастер-классы", tabOrders: "Заказы", tabCerts: "Сертификаты",
      readOnly: "Только просмотр: ваш доступ не позволяет вносить изменения.", none: "Нет данных.", noOrders: "Данные недоступны (обновите Apps Script до версии 16).",
      role: { admin: "администратор", viewer: "только просмотр" },
      date: "Дата", time: "Время", kind: "Тип", seats: "Свободных мест", price: "Цена", id: "ID",
      revTotal: "Всего получено", revWeek: "Эта неделя", revMonth: "Этот месяц", revYear: "Этот год", orders: "заказов",
      revNote: "Доходы = сумма, оплаченная клиентами (за вычетом скидок, с доставкой), до комиссий Stripe и расходов. Одна запись на заказ.",
      by: "Период", week: "Неделя", month: "Месяц", year: "Год", byType: "По типу покупки", byCountry: "По происхождению (страна)", trend: "Динамика",
      type: "Тип", amount: "Сумма", ordersCol: "Заказы", unknown: "Не указано",
      types: { vasi: "Вазы", masterclass: "Мастер-классы", certificati: "Подарочные сертификаты" },
      newItem: "+ Новое", edit: "Изменить", hide: "Скрыть", show: "Показать", hidden: "скрыто", save: "Сохранить", cancel: "Отмена", saved: "Сохранено.", saving: "Сохранение…",
      newTitle: "Новое предложение", editTitle: "Изменить предложение", idLabel: "Код (ID)", idHelp: "Нельзя изменить после создания.",
      confirmHide: "Скрыть это предложение с сайта? Его можно снова показать в любой момент.",
      errValue: "Недопустимое значение", errExists: "Предложение с таким кодом уже существует.", errId: "Недопустимый код (например v12, mc5, gc-10).", errGeneric: "Не удалось сохранить. Повторите попытку.", errReadOnly: "У вас доступ только для просмотра.",
      sitePropagation: "Изменения появятся на сайте через несколько минут.", photoNote: "Фото загружаются кнопкой «Загрузить фото» рядом с каждым полем фото.", upPhoto: "Загрузить фото", upBusy: "Загрузка…", upDone: "Фото загружено: появится на сайте через 1-2 минуты.", upErrBig: "Фото слишком большое.", upErrImage: "Неверный формат: используйте фото JPG, PNG или WebP.", upErrConf: "Загрузка отключена: не настроен GitHub.", upErrGeneric: "Не удалось загрузить. Повторите попытку.", tabPhotos: "Фото ваз", tabOld: "Старые вазы", del: "Удалить", close: "Закрыть", done: "Готово.", loadingShort: "Загрузка…", errBusy: "GitHub занят: повторите через минуту.", confirmDel: "Удалить эту вазу? Её фото и полная карточка сохранятся в «Старых вазах»; ваза исчезнет с сайта и из таблицы.", delFailed: "Не удалось удалить. Повторите попытку.", delHalf: "Фото и карточка сохранены в «Старых вазах», но ваза ещё в таблице. Повторите удаление.", delScript: "Нужна версия 19 скрипта Google: разверните его заново.", libTitle: "Фото ваз (для новых ваз)", libUpload: "Загрузить фото (можно несколько)", libEmpty: "Нет фото в ожидании.", libDelSel: "Удалить выбранные", libConfirm: "Удалить выбранные фото навсегда?", thumbNote: "Миниатюры появятся через 1-2 минуты после загрузки.", oldTitle: "Старые вазы (архив удалённых ваз)", oldEmpty: "Нет вазов в архиве.", oldCard: "Карточка", oldCopy: "Скопировать выбранные фото в «Фото ваз»", oldDel: "Удалить навсегда", oldConfirm: "Удалить эту архивную вазу со всеми фото навсегда? Отменить нельзя.", oldNoCard: "Карточка пока недоступна: повторите через 1-2 минуты.", oldPick: "Выберите фото для копирования.", copied: "Фото скопированы в «Фото ваз».", pickLib: "Из «Фото ваз»", pickOld: "Из «Старых ваз»", pickTitle: "Выберите фото", pickLibHelp: "Выбранное фото переносится в папку сайта при сохранении.", pickOldHelp: "Выбранное фото копируется: архив не меняется.", pickNone: "Нет доступных фото.", chosenLib: "Из «Фото ваз»: будет перенесено при сохранении.", chosenOld: "Из «Старых ваз»: будет скопировано при сохранении.", dup: "Дублировать", dupFailed: "Не удалось дублировать. Повторите попытку.", dupHint: "Копия создана: на сайте она СКРЫТА. Измените цены, тексты и фото, сохраните и нажмите «Показать» в списке.", dupDropped: "значение не скопировано, введите заново" },
  };

  // ---------- nomi delle colonne (comprensibili in ogni lingua) ----------
  const BASE = {
    name: { it: "Nome", en: "Name", ru: "Название" }, short: { it: "Descrizione breve", en: "Short description", ru: "Краткое описание" }, long: { it: "Descrizione completa", en: "Full description", ru: "Полное описание" },
    material: { it: "Materiale", en: "Material", ru: "Материал" }, technique: { it: "Tecnica", en: "Technique", ru: "Техника" }, finish: { it: "Finitura", en: "Finish", ru: "Покрытие" },
  };
  const LNAME = { it: { it: "italiano", en: "inglese", ru: "russo" }, en: { it: "Italian", en: "English", ru: "Russian" }, ru: { it: "итальянский", en: "английский", ru: "русский" } };
  const FIXED = {
    id: { it: "Codice (ID)", en: "Code (ID)", ru: "Код (ID)" }, height: { it: "Altezza (cm)", en: "Height (cm)", ru: "Высота (см)" }, diameter: { it: "Diametro (cm)", en: "Diameter (cm)", ru: "Диаметр (см)" },
    venduto: { it: "Venduto", en: "Sold", ru: "Продано" }, price_old: { it: "Prezzo precedente (€)", en: "Previous price (€)", ru: "Прежняя цена (€)" }, price_new: { it: "Prezzo (€)", en: "Price (€)", ru: "Цена (€)" },
    visibile: { it: "Visibile sul sito", en: "Visible on the site", ru: "Видно на сайте" }, date: { it: "Data", en: "Date", ru: "Дата" }, time: { it: "Orario", en: "Time", ru: "Время" },
    level: { it: "Livello", en: "Level", ru: "Уровень" }, seats_total: { it: "Posti totali", en: "Total seats", ru: "Всего мест" }, seats_booked: { it: "Posti prenotati", en: "Seats booked", ru: "Занято мест" },
    amount_eur: { it: "Importo (€)", en: "Amount (€)", ru: "Сумма (€)" },
    data_ora: { it: "Data e ora", en: "Date and time", ru: "Дата и время" }, session_id: { it: "ID pagamento", en: "Payment ID", ru: "ID платежа" }, tipo: { it: "Tipo", en: "Type", ru: "Тип" },
    nome: { it: "Cliente", en: "Customer", ru: "Клиент" }, email: { it: "E-mail", en: "E-mail", ru: "Эл. почта" }, item_id: { it: "Articolo (ID)", en: "Item (ID)", ru: "Товар (ID)" },
    prodotto: { it: "Prodotto", en: "Product", ru: "Товар" }, quantita: { it: "Quantità", en: "Quantity", ru: "Количество" }, persone: { it: "Persone", en: "People", ru: "Человек" },
    importo_riga: { it: "Importo riga (€)", en: "Line amount (€)", ru: "Сумма строки (€)" }, totale_ordine: { it: "Totale ordine (€)", en: "Order total (€)", ru: "Итого по заказу (€)" },
    fatt_paese: { it: "Paese", en: "Country", ru: "Страна" }, lingua: { it: "Lingua", en: "Language", ru: "Язык" },
    numero: { it: "Numero", en: "Number", ru: "Номер" }, stato: { it: "Stato", en: "Status", ru: "Статус" }, formato: { it: "Formato", en: "Format", ru: "Формат" },
    destinatario: { it: "Destinatario", en: "Recipient", ru: "Получатель" }, mittente: { it: "Da parte di", en: "From", ru: "От кого" },
    email_acquirente: { it: "E-mail di chi ha pagato", en: "Buyer's e-mail", ru: "Почта плательщика" }, email_destinatario: { it: "E-mail del destinatario", en: "Recipient's e-mail", ru: "Почта получателя" },
    valido_fino: { it: "Valido fino al", en: "Valid until", ru: "Действителен до" }, email_inviata: { it: "E-mail inviata", en: "E-mail sent", ru: "Письмо отправлено" }, link_pdf: { it: "PDF", en: "PDF", ru: "PDF" },
  };
  function label(col, lang) {
    if (FIXED[col]) return FIXED[col][lang];
    let m = /^(name|short|long)_(it|en|ru)$/.exec(col);
    if (m) return `${BASE[m[1]][lang]} (${LNAME[lang][m[2]]})`;
    m = /^(material|technique|finish)(?:-(en|ru))?$/.exec(col);
    if (m) return `${BASE[m[1]][lang]} (${LNAME[lang][m[2] || "it"]})`;
    m = /^img(\d)$/.exec(col);
    if (m) return ({ it: "Foto ", en: "Photo ", ru: "Фото " })[lang] + m[1];
    m = /^price_(\d)$/.exec(col);
    if (m) return ({ it: `Totale per ${m[1]} pers. (€)`, en: `Total for ${m[1]} people (€)`, ru: `Итого за ${m[1]} чел. (€)` })[lang];
    return col;
  }
  const STATES = { pagato: { it: "Pagato", en: "Paid", ru: "Оплачен" }, "pronto per il ritiro": { it: "Pronto per il ritiro", en: "Ready for pickup", ru: "Готов к выдаче" }, consegnato: { it: "Consegnato", en: "Handed over", ru: "Выдан" }, usato: { it: "Usato", en: "Used", ru: "Использован" },
    elettronica: { it: "Elettronica", en: "Electronic", ru: "Электронный" }, stampata: { it: "Stampata", en: "Printed", ru: "Печатный" }, si: { it: "Sì", en: "Yes", ru: "Да" }, no: { it: "No", en: "No", ru: "Нет" },
    vasi: { it: "Vasi", en: "Vases", ru: "Вазы" }, masterclass: { it: "Workshop", en: "Workshops", ru: "Мастер-классы" }, certificati: { it: "Carte regalo", en: "Gift cards", ru: "Сертификаты" } };
  const value = (col, v, lang) => (["stato", "formato", "email_inviata", "tipo", "venduto", "visibile"].includes(col) && STATES[String(v).toLowerCase()] ? STATES[String(v).toLowerCase()][lang] : v);

  // campi modificabili (specchio dello Script Apps, che li ricontrolla): tipo di campo
  const FIELDS = {
    vasi: { name_it: "text", name_en: "text", name_ru: "text", price_new: "money", price_old: "money", venduto: "sold", short_it: "long", short_en: "long", short_ru: "long", long_it: "long", long_en: "long", long_ru: "long",
      height: "text", diameter: "text", material: "text", "material-en": "text", "material-ru": "text", technique: "text", "technique-en": "text", "technique-ru": "text", finish: "text", "finish-en": "text", "finish-ru": "text",
      img1: "text", img2: "text", img3: "text", img4: "text", img5: "text", img6: "text" },
    masterclass: { name_it: "text", name_en: "text", name_ru: "text", date: "text", time: "text", level: "text", seats_total: "int", price_1: "money", price_2: "money", price_3: "money", price_4: "money", price_5: "money", price_6: "money", price_7: "money", price_8: "money",
      short_it: "long", short_en: "long", short_ru: "long", long_it: "long", long_en: "long", long_ru: "long", img1: "text" },
    certificati: { name_it: "text", name_en: "text", name_ru: "text", amount_eur: "money", short_it: "long", short_en: "long", short_ru: "long", long_it: "long", long_en: "long", long_ru: "long", img1: "text" },
  };
  const ID_PREFIX = { vasi: "v", masterclass: "mc", certificati: "gc-" };
  const LISTCOLS = { vasi: ["id", "name", "price_new", "venduto", "visibile"], masterclass: ["id", "name", "date", "time", "seats_total", "seats_booked", "price_1", "visibile"], certificati: ["id", "name", "amount_eur", "visibile"] };
  const HANDS = { sh: { it: "Modellazione a mano", en: "Hand-building", ru: "Ручная лепка" }, sw: { it: "Tornio", en: "Pottery wheel", ru: "Гончарный круг" } };

  let lang = LANGS.includes(localStorage.getItem(LANG_KEY)) ? localStorage.getItem(LANG_KEY) : (LANGS.includes((navigator.language || "").slice(0, 2)) ? navigator.language.slice(0, 2) : "it");
  let data = null;
  let tab = "revenue";
  let period = { kind: "month", key: "" };
  const $ = (id) => document.getElementById(id);
  const t = (k) => T[lang][k];

  function el(tag, props, children) {
    const n = document.createElement(tag);
    Object.entries(props || {}).forEach(([k, v]) => { if (v === undefined || v === null) return; if (k === "text") n.textContent = v; else if (k === "class") n.className = v; else n.setAttribute(k, v); });
    (children || []).forEach((c) => c && n.appendChild(c));
    return n;
  }
  function table(columns, rows) {
    if (!rows || !rows.length) return el("p", { class: "adm-empty", text: t("none") });
    const head = el("tr", {}, columns.map((c) => el("th", { class: c.node ? "act" : "", text: c.label })));
    const body = rows.map((r) => el("tr", {}, columns.map((c) => { const cell = c.node ? c.node(r) : null; return cell ? el("td", { class: "act" }, [cell]) : el("td", { class: c.wrap ? "wrap" : "", text: String(c.get(r) == null ? "" : c.get(r)) }); })));
    return el("div", { class: "adm-scroll" }, [el("table", {}, [el("thead", {}, [head]), el("tbody", {}, body)])]);
  }
  const col = (c, wrap) => ({ label: label(c, lang), get: (r) => value(c, r[c], lang), wrap });
  const eur = (n) => new Intl.NumberFormat(lang === "ru" ? "ru-RU" : lang === "en" ? "en-GB" : "it-IT", { style: "currency", currency: "EUR" }).format(n || 0);
  const country = (code) => { if (!code || code === "?") return t("unknown"); try { return new Intl.DisplayNames([lang], { type: "region" }).of(code) || code; } catch (_) { return code; } };
  const nameOf = (r) => r["name_" + lang] || r.name_it || r.name_en || r.name_ru || "";

  // ---------- grafici (SVG senza librerie, si adattano alla larghezza) ----------
  const NS = "http://www.w3.org/2000/svg";
  const svg = (tag, attrs, children) => { const n = document.createElementNS(NS, tag); Object.entries(attrs || {}).forEach(([k, v]) => n.setAttribute(k, String(v))); (children || []).forEach((c) => c && n.appendChild(c)); return n; };
  const TYPE_COLORS = { vasi: "#7a1f16", masterclass: "#2a6f77", certificati: "#d4a017" };
  const PALETTE = ["#7a1f16", "#2a6f77", "#d4a017", "#6b4c9a", "#3f8f4f", "#c25a2c", "#8a8a8a"];
  const shortKey = (kind, key) => (kind === "week" ? key.slice(5) : kind === "month" ? `${key.slice(5)}/${key.slice(2, 4)}` : key);
  const compact = (n) => (n >= 1000 ? `${Math.round(n / 100) / 10}k` : String(Math.round(n)));

  function barChart(list, kind) {
    const rows = list.slice().reverse().slice(kind === "year" ? -10 : -12); // dal piu' vecchio al piu' recente
    const W = 640, H = 290, L = 50, R = 8, Tp = 12, B = 38;
    const order = ["vasi", "masterclass", "certificati"];
    const totals = rows.map((r) => Math.max(r.revenue, Object.values(r.byType).reduce((a, b) => a + b, 0)));
    const max = Math.max(10, ...totals);
    const step = Math.pow(10, Math.floor(Math.log10(max / 4))) * ([1, 2, 5, 10].find((m) => (Math.pow(10, Math.floor(Math.log10(max / 4))) * m) >= max / 4) || 10);
    const top = Math.ceil(max / step) * step;
    const y = (v) => Tp + (H - Tp - B) * (1 - v / top);
    const slot = (W - L - R) / Math.max(1, rows.length);
    const bw = Math.min(46, slot * 0.7);
    const g = svg("svg", { viewBox: `0 0 ${W} ${H}`, class: "adm-chart", role: "img", preserveAspectRatio: "xMidYMid meet" });
    for (let v = 0; v <= top; v += step) {
      g.appendChild(svg("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), stroke: "#eee6da" }));
      const tx = svg("text", { x: L - 6, y: y(v) + 4, "text-anchor": "end", "font-size": 15, fill: "#6b6560" }); tx.textContent = compact(v); g.appendChild(tx);
    }
    rows.forEach((r, i) => {
      const x = L + slot * i + (slot - bw) / 2;
      let acc = 0;
      const bar = svg("g", { class: "adm-bar", tabindex: "0", role: "button" });
      const tt = svg("title", {}); tt.textContent = `${r.key}: ${eur(r.revenue)} · ${r.orders} ${t("orders")}`; bar.appendChild(tt);
      const parts = [...order, ...Object.keys(r.byType).filter((k) => !order.includes(k))];
      parts.forEach((k) => {
        const v = r.byType[k] || 0; if (!v) return;
        bar.appendChild(svg("rect", { x, y: y(acc + v), width: bw, height: Math.max(0, y(acc) - y(acc + v)), fill: TYPE_COLORS[k] || "#8a8a8a", rx: 2 }));
        acc += v;
      });
      if (!acc) bar.appendChild(svg("rect", { x, y: y(r.revenue), width: bw, height: Math.max(1, y(0) - y(r.revenue)), fill: "#8a8a8a", rx: 2 }));
      bar.appendChild(svg("rect", { x: x - 2, y: Tp, width: bw + 4, height: H - Tp - B, fill: "transparent" })); // zona di tocco piu' ampia
      bar.addEventListener("click", () => { period.key = r.key; render(); });
      g.appendChild(bar);
      if (rows.length <= 6 || i % 2 === 0) { const lx = svg("text", { x: x + bw / 2, y: H - 14, "text-anchor": "middle", "font-size": 15, fill: r.key === period.key ? "#7a1f16" : "#6b6560", "font-weight": r.key === period.key ? "700" : "400" }); lx.textContent = shortKey(kind, r.key); g.appendChild(lx); }
    });
    const legend = el("div", { class: "adm-legend" }, order.map((k) => el("span", {}, [el("i", { style: `background:${TYPE_COLORS[k]}` }), document.createTextNode(t("types")[k])])));
    return el("div", {}, [g, legend, el("p", { class: "adm-note", text: t("chartHint") })]);
  }

  function donut(items, centerText) {
    const total = items.reduce((a, b) => a + b.value, 0);
    if (!total) return el("p", { class: "adm-empty", text: t("none") });
    const S = 200, c = S / 2, rOut = 92, rIn = 56;
    const g = svg("svg", { viewBox: `0 0 ${S} ${S}`, class: "adm-donut", role: "img" });
    let a0 = -Math.PI / 2;
    const pt = (r, a) => [c + r * Math.cos(a), c + r * Math.sin(a)];
    items.forEach((it, i) => {
      const frac = it.value / total;
      const color = it.color || PALETTE[i % PALETTE.length];
      const tt = svg("title", {}); tt.textContent = `${it.label}: ${eur(it.value)} (${Math.round(frac * 100)}%)`;
      if (frac >= 0.9999) { g.appendChild(svg("circle", { cx: c, cy: c, r: (rOut + rIn) / 2, fill: "none", stroke: color, "stroke-width": rOut - rIn }, [tt])); return; }
      const a1 = a0 + frac * 2 * Math.PI, large = frac > 0.5 ? 1 : 0;
      const [x0, y0] = pt(rOut, a0), [x1, y1] = pt(rOut, a1), [x2, y2] = pt(rIn, a1), [x3, y3] = pt(rIn, a0);
      g.appendChild(svg("path", { d: `M${x0} ${y0} A${rOut} ${rOut} 0 ${large} 1 ${x1} ${y1} L${x2} ${y2} A${rIn} ${rIn} 0 ${large} 0 ${x3} ${y3} Z`, fill: color }, [tt]));
      a0 = a1;
    });
    const tx = svg("text", { x: c, y: c + 5, "text-anchor": "middle", "font-size": 15, "font-weight": "700", fill: "#2b2522" }); tx.textContent = centerText; g.appendChild(tx);
    const legend = el("ul", { class: "adm-legend-list" }, items.map((it, i) => el("li", {}, [el("i", { style: `background:${it.color || PALETTE[i % PALETTE.length]}` }), el("span", { text: it.label }), el("strong", { text: `${eur(it.value)} · ${Math.round((it.value / total) * 100)}%` })])));
    return el("div", { class: "adm-donut-box" }, [g, legend]);
  }

  // sezione a comparsa: aperta di default solo dove c'e' spazio (schermi larghi)
  function section(title, openDesktop, build) {
    const d = el("details", { class: "adm-section" }, [el("summary", { text: title }), build()]);
    if (openDesktop || (window.matchMedia && window.matchMedia("(min-width: 700px)").matches)) d.setAttribute("open", "open");
    return d;
  }

  // ---------- scheda Incassi ----------
  function renderRevenue(p) {
    const s = data.stats;
    if (!s) { p.appendChild(el("p", { class: "adm-empty", text: t("noOrders") })); return; }
    const card = (k, v) => el("div", { class: "adm-stat" }, [el("small", { text: t(k) }), el("strong", { text: eur(v.revenue ?? v) }), v.orders !== undefined ? el("span", { text: `${v.orders} ${t("orders")}` }) : null]);
    p.appendChild(el("div", { class: "adm-stats" }, [card("revTotal", s.total), card("revWeek", s.thisWeek), card("revMonth", s.thisMonth), card("revYear", s.thisYear)]));
    p.appendChild(el("p", { class: "adm-note", text: t("revNote") }));
    const list = s.periods[period.kind] || [];
    const bar = el("div", { class: "adm-filters" });
    const kindSel = el("select", {}, ["week", "month", "year"].map((k) => el("option", { value: k, text: t(k), ...(k === period.kind ? { selected: "selected" } : {}) })));
    kindSel.addEventListener("change", () => { period = { kind: kindSel.value, key: "" }; render(); });
    const cur = list.find((x) => x.key === period.key) || list[0];
    const keySel = el("select", {}, list.map((x) => el("option", { value: x.key, text: x.key, ...(cur && x.key === cur.key ? { selected: "selected" } : {}) })));
    keySel.addEventListener("change", () => { period.key = keySel.value; render(); });
    bar.appendChild(el("label", {}, [el("span", { text: t("by") + " " }), kindSel])); bar.appendChild(keySel);
    p.appendChild(bar);
    if (!cur) { p.appendChild(el("p", { class: "adm-empty", text: t("none") })); return; }
    p.appendChild(section(t("chartTrend"), true, () => barChart(list, period.kind)));
    p.appendChild(el("h3", { text: `${cur.key} · ${eur(cur.revenue)} · ${cur.orders} ${t("orders")}` }));
    const typeItems = Object.entries(cur.byType).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: t("types")[k] || k, value: v, color: TYPE_COLORS[k] }));
    const countries = Object.entries(cur.byCountry).sort((a, b) => b[1].amount - a[1].amount);
    const top = countries.slice(0, 5).map(([k, v]) => ({ label: country(k), value: v.amount }));
    const rest = countries.slice(5).reduce((a, [, v]) => a + v.amount, 0);
    if (rest > 0) top.push({ label: t("other"), value: rest, color: "#8a8a8a" });
    p.appendChild(el("div", { class: "adm-donuts" }, [
      section(t("chartType"), false, () => donut(typeItems, eur(cur.revenue))),
      section(t("chartCountry"), false, () => donut(top, eur(cur.revenue))),
    ]));
    p.appendChild(el("h4", { text: t("byType") }));
    p.appendChild(table([{ label: t("type"), get: (r) => t("types")[r[0]] || r[0] }, { label: t("amount"), get: (r) => eur(r[1]) }],
      Object.entries(cur.byType).sort((a, b) => b[1] - a[1])));
    p.appendChild(el("h4", { text: t("byCountry") }));
    p.appendChild(table([{ label: label("fatt_paese", lang), get: (r) => country(r[0]) }, { label: t("amount"), get: (r) => eur(r[1].amount) }, { label: t("ordersCol"), get: (r) => r[1].orders }],
      Object.entries(cur.byCountry).sort((a, b) => b[1].amount - a[1].amount)));
    p.appendChild(el("h4", { text: t("trend") }));
    p.appendChild(table([{ label: t("by"), get: (r) => r.key }, { label: t("amount"), get: (r) => eur(r.revenue) }, { label: t("ordersCol"), get: (r) => r.orders },
      ...["vasi", "masterclass", "certificati"].map((k) => ({ label: t("types")[k], get: (r) => eur(r.byType[k] || 0) }))], list));
  }

  // ---------- scheda Offerte (modificabili) ----------
  function renderOffers(p, kind) {
    if (!data.catalogue) {
      p.appendChild(el("p", { class: "adm-empty", text: t("noOrders") }));
      return;
    }
    if (data.canEdit) p.appendChild(el("p", { class: "adm-note", text: `${t("sitePropagation")} ${t("photoNote")}` }));
    else p.appendChild(el("p", { class: "adm-note", text: t("readOnly") }));
    [kind].forEach((k) => {
      const rows = (data.catalogue[k] || {}).rows || [];
      const bar = el("div", { class: "adm-filters" }, [el("h3", { text: `${t("types")[k]} (${rows.length})` })]);
      if (data.canEdit) { const b = el("button", { type: "button", class: "adm-btn", text: t("newItem") }); b.addEventListener("click", () => openForm(k, null)); bar.appendChild(b); }
      p.appendChild(bar);
      const cols = LISTCOLS[k].map((c) => (c === "name" ? { label: label("name_" + lang, lang), get: nameOf, wrap: true } : c === "visibile" ? { label: label("visibile", lang), get: (r) => STATES[/^(no|0|false|nascosto|hidden)$/i.test(String(r.visibile || "").trim()) ? "no" : "si"][lang] } : col(c)));
      if (data.canEdit) cols.push({ label: "", node: (r) => {
        const box = el("span", { class: "adm-actions" });
        const e = el("button", { type: "button", class: "adm-btn", text: t("edit") }); e.addEventListener("click", () => openForm(k, r));
        const isHidden = /^(no|0|false|nascosto|hidden)$/i.test(String(r.visibile || "").trim());
        const h = el("button", { type: "button", class: "adm-btn", text: isHidden ? t("show") : t("hide") });
        h.addEventListener("click", async () => { if (!isHidden && !confirm(t("confirmHide"))) return; await post("visibility", { tab: k, id: r.id, hidden: !isHidden }); await load(); });
        box.appendChild(e); box.appendChild(h);
        if (k === "vasi") {
          const d = el("button", { type: "button", class: "adm-btn danger", text: t("del") });
          d.addEventListener("click", async () => {
            if (!confirm(t("confirmDel"))) return;
            d.disabled = true;
            const res = await post("archive", { tab: "vasi", id: r.id });
            if (res.ok) { photos = null; await load(); return; }
            d.disabled = false;
            alert(res.error === "script_outdated" ? t("delScript") : res.error === "row_not_deleted" ? t("delHalf") : res.error === "github_busy" ? t("errBusy") : t("delFailed"));
          });
          box.appendChild(d);
        }
        const dup = el("button", { type: "button", class: "adm-btn", text: t("dup") });
          dup.addEventListener("click", async () => {
            dup.disabled = true;
            const res = await post("duplicate", { tab: k, id: r.id });
            dup.disabled = false;
            if (!res.ok) { alert(res.error === "github_busy" ? t("errBusy") : t("dupFailed")); return; }
            photos = null;
            await load();
            const made = ((data.catalogue[k] || {}).rows || []).find((x) => x.id === res.id);
            if (made) openForm(k, made, t("dupHint") + (res.dropped && res.dropped.length ? ` (${res.dropped.map((c) => label(c, lang)).join(", ")}: ${t("dupDropped")})` : ""));
          });
          box.insertBefore(dup, e.nextSibling);
        return box;
      } });
      p.appendChild(table(cols, rows));
    });
  }

  function nextId(k) {
    const rows = (data.catalogue[k] || {}).rows || [];
    const pre = ID_PREFIX[k];
    const nums = rows.map((r) => (r.id.startsWith(pre) ? parseInt(r.id.slice(pre.length), 10) : NaN)).filter(Number.isFinite);
    return pre + (k === "certificati" ? "new" + (nums.length + 1) : (nums.length ? Math.max(...nums) : 0) + 1);
  }

  // ---------- foto: ridimensionate nel browser e caricate su GitHub dalla funzione ----------
  function photoName(orig) {
    const base = orig.replace(/\.[^.]*$/, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
    return base || "foto";
  }
  async function shrink(file) {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const cv = document.createElement("canvas"); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
    const ctx = cv.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cv.width, cv.height); ctx.drawImage(bmp, 0, 0, cv.width, cv.height);
    const blob = await new Promise((ok) => cv.toBlob(ok, "image/jpeg", 0.85));
    return new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1] || ""); r.onerror = ko; r.readAsDataURL(blob); });
  }
  // uploads one photo (shrunk) to images/<folder> ("vasi"/"masterclass"/"certificati") or to FotoVasi ("fotovasi");
  // a taken name gets -2, -3... Returns {ok, name} or {ok:false, error}.
  async function uploadOne(target, f) {
    const data = await shrink(f);
    const stem = photoName(f.name);
    let res = null;
    for (let n = 1; n <= 6; n++) {
      const name = `${stem}${n > 1 ? "-" + n : ""}.jpg`;
      res = await post("upload", { tab: target, name, data });
      if (res.ok) return { ok: true, name };
      if (res.error !== "file_exists") break;
    }
    return { ok: false, error: res.error };
  }
  const upError = (e) => (e === "too_large" ? t("upErrBig") : e === "bad_image" ? t("upErrImage") : e === "github_not_configured" ? t("upErrConf") : e === "read_only" ? t("errReadOnly") : e === "github_busy" ? t("errBusy") : t("upErrGeneric"));

  let photos = null; // {library:[{name,size}], vecchi:[{id,files,scheda}]}
  async function getPhotos(force) {
    if (photos && !force) return photos;
    try {
      const res = await fetch(`${CFG.api}?action=photos`, { headers: { Authorization: `Bearer ${sessionStorage.getItem(TOKEN_KEY)}` } });
      if (res.status === 401) { logout("sessionEnd"); return null; }
      const out = await res.json();
      photos = res.ok ? out : { error: out.error || "failed" };
    } catch (_) { photos = { error: "network" }; }
    return photos;
  }
  const photoUrl = (path) => "/" + path.split("/").map(encodeURIComponent).join("/");
  const tile = (path, name, box) => el("label", { class: "adm-tile" }, [box, el("img", { src: photoUrl(path), alt: "", loading: "lazy", class: "adm-thumb" }), el("small", { text: name })]);

  // photo chooser inside the form: upload, or (vases) pick from Foto vasi / Vasi vecchi
  function photoPicker(k, input) {
    const wrap = el("small", { class: "adm-photo" });
    const file = el("input", { type: "file", accept: "image/jpeg,image/png,image/webp,image/*", hidden: "hidden" });
    const btn = el("button", { type: "button", class: "adm-btn", text: t("upPhoto") });
    const note = el("span", { class: "adm-photo-note", role: "status" });
    const clearPick = () => { delete input.dataset.pick; };
    input.addEventListener("input", () => { clearPick(); note.textContent = ""; });
    btn.addEventListener("click", () => file.click());
    file.addEventListener("change", async () => {
      const f = file.files && file.files[0];
      if (!f) return;
      btn.disabled = true; note.textContent = " " + t("upBusy");
      try {
        const res = await uploadOne(k, f);
        if (res.ok) { input.value = res.name; clearPick(); }
        note.textContent = " " + (res.ok ? t("upDone") : upError(res.error));
      } catch (_) { note.textContent = " " + t("upErrImage"); }
      btn.disabled = false; file.value = "";
    });
    wrap.appendChild(btn); wrap.appendChild(file);
    if (k === "vasi") {
      [["fotovasi", "pickLib"], ["vecchi", "pickOld"]].forEach(([source, key]) => {
        const b = el("button", { type: "button", class: "adm-btn", text: t(key) });
        b.addEventListener("click", () => openPicker(source, (pick) => {
          input.value = pick.file; input.dataset.pick = JSON.stringify(pick);
          note.textContent = " " + t(source === "fotovasi" ? "chosenLib" : "chosenOld");
        }));
        wrap.appendChild(b);
      });
    }
    wrap.appendChild(note);
    return wrap;
  }

  async function openPicker(source, done) {
    const dlg = $("adm-picker"); dlg.textContent = "";
    const box = el("div", { class: "adm-form" }, [el("h3", { text: t("pickTitle") }), el("p", { class: "adm-note", text: t(source === "fotovasi" ? "pickLibHelp" : "pickOldHelp") }), el("p", { class: "adm-empty", text: t("loadingShort") })]);
    const close = el("button", { type: "button", class: "adm-btn", text: t("close") });
    close.addEventListener("click", () => dlg.close());
    dlg.appendChild(box); dlg.showModal();
    const ph = await getPhotos(true);
    box.lastChild.remove();
    const choose = (pick) => { dlg.close(); done(pick); };
    const grid = el("div", { class: "adm-grid" });
    if (!ph || ph.error) box.appendChild(el("p", { class: "adm-error", text: t("upErrGeneric") }));
    else if (source === "fotovasi") {
      ph.library.forEach((f) => { const b = el("button", { type: "button", class: "adm-tile pick" }, [el("img", { src: photoUrl("FotoVasi/" + f.name), alt: "", loading: "lazy", class: "adm-thumb" }), el("small", { text: f.name })]); b.addEventListener("click", () => choose({ source, file: f.name })); grid.appendChild(b); });
      box.appendChild(ph.library.length ? grid : el("p", { class: "adm-empty", text: t("pickNone") }));
    } else {
      ph.vecchi.forEach((v) => {
        if (!v.files.length) return;
        box.appendChild(el("h4", { text: v.id }));
        const g = el("div", { class: "adm-grid" });
        v.files.forEach((n) => { const b = el("button", { type: "button", class: "adm-tile pick" }, [el("img", { src: photoUrl(`VasiVecchi/${v.id}/${n}`), alt: "", loading: "lazy", class: "adm-thumb" }), el("small", { text: n })]); b.addEventListener("click", () => choose({ source, id: v.id, file: n })); g.appendChild(b); });
        box.appendChild(g);
      });
      if (!ph.vecchi.some((v) => v.files.length)) box.appendChild(el("p", { class: "adm-empty", text: t("pickNone") }));
    }
    box.appendChild(el("div", { class: "adm-form-actions" }, [close]));
  }

  // page "Foto vasi": library of photos waiting for a future vase (several uploads at once, view, delete)
  async function renderPhotosTab(p) {
    p.appendChild(el("h3", { text: t("libTitle") }));
    p.appendChild(el("p", { class: "adm-note", text: t("thumbNote") }));
    const status = el("p", { class: "adm-note", role: "status" });
    const holder = el("div");
    if (data.canEdit) {
      const file = el("input", { type: "file", accept: "image/jpeg,image/png,image/webp,image/*", multiple: "multiple", hidden: "hidden" });
      const up = el("button", { type: "button", class: "adm-btn primary", text: t("libUpload") });
      up.addEventListener("click", () => file.click());
      file.addEventListener("change", async () => {
        const list = [...(file.files || [])]; if (!list.length) return;
        up.disabled = true; let fail = "";
        for (let i = 0; i < list.length; i++) {
          status.textContent = `${t("upBusy")} ${i + 1}/${list.length}`;
          try { const r = await uploadOne("fotovasi", list[i]); if (!r.ok) fail = upError(r.error); } catch (_) { fail = t("upErrImage"); }
        }
        status.textContent = fail || t("upDone"); up.disabled = false; file.value = "";
        await fill(true);
      });
      p.appendChild(el("div", { class: "adm-filters" }, [up, file]));
    }
    p.appendChild(status); p.appendChild(holder);
    async function fill(force) {
      holder.textContent = t("loadingShort");
      const ph = await getPhotos(force);
      holder.textContent = "";
      if (!ph || ph.error) { holder.appendChild(el("p", { class: "adm-error", text: ph && ph.error === "github_not_configured" ? t("upErrConf") : t("upErrGeneric") })); return; }
      if (!ph.library.length) { holder.appendChild(el("p", { class: "adm-empty", text: t("libEmpty") })); return; }
      const boxes = [];
      const grid = el("div", { class: "adm-grid" });
      ph.library.forEach((f) => { const cb = el("input", { type: "checkbox" }); cb.dataset.name = f.name; boxes.push(cb); grid.appendChild(tile("FotoVasi/" + f.name, f.name, cb)); });
      holder.appendChild(grid);
      if (data.canEdit) {
        const del = el("button", { type: "button", class: "adm-btn danger", text: t("libDelSel") });
        del.addEventListener("click", async () => {
          const names = boxes.filter((b) => b.checked).map((b) => b.dataset.name);
          if (!names.length || !confirm(t("libConfirm"))) return;
          del.disabled = true;
          const r = await post("fotodelete", { files: names });
          status.textContent = r.ok ? t("done") : r.error === "github_busy" ? t("errBusy") : t("delFailed");
          await fill(true);
        });
        holder.appendChild(el("div", { class: "adm-filters" }, [del]));
      }
    }
    await fill(false);
  }

  // page "Vasi vecchi": archive of deleted vases: card, copy photos to Foto vasi, delete for good
  async function renderOldTab(p) {
    p.appendChild(el("h3", { text: t("oldTitle") }));
    p.appendChild(el("p", { class: "adm-note", text: t("thumbNote") }));
    const status = el("p", { class: "adm-note", role: "status" });
    const holder = el("div");
    p.appendChild(status); p.appendChild(holder);
    async function fill(force) {
      holder.textContent = t("loadingShort");
      const ph = await getPhotos(force);
      holder.textContent = "";
      if (!ph || ph.error) { holder.appendChild(el("p", { class: "adm-error", text: ph && ph.error === "github_not_configured" ? t("upErrConf") : t("upErrGeneric") })); return; }
      if (!ph.vecchi.length) { holder.appendChild(el("p", { class: "adm-empty", text: t("oldEmpty") })); return; }
      ph.vecchi.forEach((v) => {
        const boxes = [];
        const grid = el("div", { class: "adm-grid" });
        v.files.forEach((n) => { const cb = el("input", { type: "checkbox" }); cb.dataset.name = n; boxes.push(cb); grid.appendChild(tile(`VasiVecchi/${v.id}/${n}`, n, cb)); });
        const bar = el("div", { class: "adm-filters" }, [el("h4", { text: v.id })]);
        const card = el("button", { type: "button", class: "adm-btn", text: t("oldCard") });
        card.addEventListener("click", () => openCard(v.id));
        bar.appendChild(card);
        if (data.canEdit) {
          const copy = el("button", { type: "button", class: "adm-btn", text: t("oldCopy") });
          copy.addEventListener("click", async () => {
            const names = boxes.filter((b) => b.checked).map((b) => b.dataset.name);
            if (!names.length) { status.textContent = t("oldPick"); return; }
            copy.disabled = true;
            const r = await post("vecchicopy", { id: v.id, files: names });
            copy.disabled = false;
            if (r.ok) photos = null;
            status.textContent = r.ok ? t("copied") : r.error === "github_busy" ? t("errBusy") : t("delFailed");
          });
          const del = el("button", { type: "button", class: "adm-btn danger", text: t("oldDel") });
          del.addEventListener("click", async () => {
            if (!confirm(t("oldConfirm"))) return;
            del.disabled = true;
            const r = await post("vecchidelete", { id: v.id });
            status.textContent = r.ok ? t("done") : r.error === "github_busy" ? t("errBusy") : t("delFailed");
            await fill(true);
          });
          bar.appendChild(copy); bar.appendChild(del);
        }
        holder.appendChild(bar); holder.appendChild(grid);
      });
    }
    await fill(true);
  }

  async function openCard(id) {
    const dlg = $("adm-picker"); dlg.textContent = "";
    const box = el("div", { class: "adm-form" }, [el("h3", { text: `${t("oldCard")} ${id}` })]);
    const close = el("button", { type: "button", class: "adm-btn", text: t("close") });
    close.addEventListener("click", () => dlg.close());
    let card = null;
    try { const r = await fetch(photoUrl(`VasiVecchi/${id}/scheda.json`), { cache: "no-store" }); if (r.ok) card = await r.json(); } catch (_) { /* card not published yet */ }
    if (!card || typeof card !== "object") box.appendChild(el("p", { class: "adm-empty", text: t("oldNoCard") }));
    else {
      const dl = el("dl", { class: "adm-card-dl" });
      Object.entries(card.fields || {}).forEach(([k, v]) => { if (k === "price_new" || k === "price_old" || v === "" || v === null || v === undefined) return; dl.appendChild(el("dt", { text: label(k, lang) })); dl.appendChild(el("dd", { text: String(v) })); });
      if (card.deleted_at) { dl.appendChild(el("dt", { text: "deleted_at" })); dl.appendChild(el("dd", { text: `${String(card.deleted_at).slice(0, 10)} · ${card.deleted_by || ""}` })); }
      box.appendChild(dl);
    }
    box.appendChild(el("div", { class: "adm-form-actions" }, [close]));
    dlg.appendChild(box); dlg.showModal();
  }

  function openForm(k, row, hint) {
    const creating = !row;
    const dlg = $("adm-dialog"); dlg.textContent = "";
    const form = el("form", { class: "adm-form", novalidate: "novalidate" });
    form.appendChild(el("h3", { text: creating ? t("newTitle") : t("editTitle") }));
    if (hint) form.appendChild(el("p", { class: "adm-note", text: hint }));
    const idIn = el("input", { type: "text", name: "id", maxlength: "32", ...(creating ? {} : { readonly: "readonly" }) }); idIn.value = creating ? nextId(k) : row.id;
    form.appendChild(el("label", { class: "adm-field" }, [el("span", { text: t("idLabel") }), idIn, el("small", { text: t("idHelp") })]));
    const inputs = {};
    Object.entries(FIELDS[k]).forEach(([f, type]) => {
      let inp;
      if (type === "long") { inp = el("textarea", { name: f, rows: "3", maxlength: "3000" }); }
      else if (type === "sold") { inp = el("select", { name: f }, ["", "no", "si"].map((v) => el("option", { value: v, text: v ? STATES[v][lang] : "—" }))); }
      else inp = el("input", { type: "text", name: f, maxlength: "300", ...(type === "money" || type === "int" ? { inputmode: "decimal" } : {}) });
      inp.value = creating ? "" : (row[f] || "");
      inputs[f] = inp;
      const kids = [el("span", { text: label(f, lang) }), inp];
      if (/^img\d$/.test(f)) kids.push(photoPicker(k, inp));
      form.appendChild(el("label", { class: "adm-field" }, kids));
    });
    const msg = el("p", { class: "adm-error", role: "alert", hidden: "hidden" });
    const actions = el("div", { class: "adm-form-actions" });
    const save = el("button", { type: "submit", class: "adm-btn primary", text: t("save") });
    const cancel = el("button", { type: "button", class: "adm-btn", text: t("cancel") });
    cancel.addEventListener("click", () => dlg.close());
    actions.appendChild(save); actions.appendChild(cancel);
    form.appendChild(msg); form.appendChild(actions);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      msg.hidden = true; save.disabled = true; save.textContent = t("saving");
      const picked = Object.entries(inputs).filter(([, inp]) => inp.dataset && inp.dataset.pick);
      if (picked.length) { // photos chosen from Foto vasi (moved) or Vasi vecchi (copied): done now, the names may get a suffix
        const r = await post("usephoto", { items: picked.map(([, inp]) => JSON.parse(inp.dataset.pick)) });
        if (!r.ok) { msg.textContent = r.error === "github_busy" ? t("errBusy") : t("upErrGeneric"); msg.hidden = false; save.disabled = false; save.textContent = t("save"); return; }
        picked.forEach(([, inp], n) => { inp.value = r.names[n]; delete inp.dataset.pick; });
        photos = null;
      }
      const fields = {};
      Object.entries(inputs).forEach(([f, inp]) => { const v = inp.value.trim(); if (creating ? v !== "" : v !== String(row[f] || "")) fields[f] = v; });
      if (!Object.keys(fields).length) { dlg.close(); return; }
      const res = await post("save", { tab: k, id: idIn.value.trim(), create: creating, fields });
      save.disabled = false; save.textContent = t("save");
      if (res.ok) { dlg.close(); await load(); return; }
      msg.textContent = res.error === "bad_value" ? `${t("errValue")}: ${label(res.field, lang)}` : res.error === "id_exists" ? t("errExists") : (res.error === "bad_new_id" || res.error === "bad_id") ? t("errId") : res.error === "read_only" ? t("errReadOnly") : t("errGeneric");
      msg.hidden = false;
    });
    dlg.appendChild(form);
    dlg.showModal();
  }

  async function post(action, body) {
    try {
      const res = await fetch(`${CFG.api}?action=${action}`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${sessionStorage.getItem(TOKEN_KEY)}` }, body: JSON.stringify(body) });
      let out = {}; try { out = await res.json(); } catch (_) { /* corpo non JSON */ }
      if (res.status === 401) { logout("sessionEnd"); return { ok: false, error: "unauthorized" }; }
      return res.ok ? { ok: true, ...out } : { ok: false, error: out.error || "failed", field: out.field };
    } catch (_) { return { ok: false, error: "network" }; }
  }

  // ---------- scheda Workshop prenotabili (date escludibili) ----------
  function renderStdTab(p) {
    const list = data.workshopDates;
    if (!list) {  // script piu' vecchio della versione 17: solo l'elenco delle sessioni libere
      p.appendChild(table([
        { label: t("date"), get: (r) => r.date }, { label: t("time"), get: (r) => r.time },
        { label: t("kind"), get: (r) => (HANDS[r.kind] || {})[lang] || r.kind }, { label: t("seats"), get: (r) => `${r.seatsFree}/${r.seatsTotal}` },
        { label: t("price"), get: (r) => eur(r.priceCents / 100) }, { label: t("id"), get: (r) => r.id }], data.standard));
      return;
    }
    const seats = {};
    (data.standard || []).forEach((r) => { (seats[r.date] = seats[r.date] || {})[r.kind] = `${r.seatsFree}/${r.seatsTotal}`; });
    const wd = (iso) => new Intl.DateTimeFormat(lang, { weekday: "long", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));
    const dfmt = (iso) => new Intl.DateTimeFormat(lang, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));
    if (!data.canEdit) p.appendChild(el("p", { class: "adm-note", text: t("readOnly") }));
    else {
      p.appendChild(el("p", { class: "adm-note", text: t("stdEditNote") }));
      const from = el("input", { type: "date" }), to = el("input", { type: "date" });
      const msg = el("p", { class: "adm-error", role: "alert", hidden: "hidden" });
      const run = async (blocked) => {
        msg.hidden = true;
        if (!from.value) { msg.textContent = t("errRange"); msg.hidden = false; return; }
        const res = await post("nodates", { from: from.value, to: to.value || from.value, blocked });
        if (!res.ok) { msg.textContent = res.error === "bad_range" || res.error === "bad_request" ? t("errRange") : t("errGeneric"); msg.hidden = false; return; }
        await load();
      };
      const bx = el("button", { type: "button", class: "adm-btn", text: t("exclude") }), br = el("button", { type: "button", class: "adm-btn", text: t("reactivate") });
      bx.addEventListener("click", () => run(true)); br.addEventListener("click", () => run(false));
      p.appendChild(el("h4", { text: t("stdRange") }));
      p.appendChild(el("div", { class: "adm-filters" }, [el("label", {}, [el("span", { text: t("from") + " " }), from]), el("label", {}, [el("span", { text: t("to") + " " }), to]), bx, br]));
      p.appendChild(msg);
    }
    const cols = [
      { label: t("date"), get: (r) => dfmt(r.date) }, { label: t("day"), get: (r) => wd(r.date) }, { label: t("time"), get: (r) => r.time },
      { label: t("status"), get: (r) => (r.blocked ? t("excluded") : t("bookable")) },
      { label: t("handSeats"), get: (r) => (r.blocked ? "" : (seats[r.date] || {}).sh || "") }, { label: t("wheelSeats"), get: (r) => (r.blocked ? "" : (seats[r.date] || {}).sw || "") },
    ];
    if (data.canEdit) cols.push({ label: "", node: (r) => { const b = el("button", { type: "button", class: "adm-btn", text: r.blocked ? t("reactivate") : t("exclude") }); b.addEventListener("click", async () => { const res = await post("nodates", { from: r.date, blocked: !r.blocked }); if (res.ok) await load(); }); return b; } });
    const wrap = table(cols, list);
    wrap.querySelectorAll && wrap.querySelectorAll("tbody tr").forEach((tr, i) => { if (list[i] && list[i].blocked) tr.className = "adm-row-off"; });
    p.appendChild(wrap);
  }

  // ---------- render ----------
  function render() {
    document.documentElement.lang = lang;
    document.querySelectorAll(".adm-lang button").forEach((b) => b.classList.toggle("on", b.dataset.lang === lang));
    $("adm-title").textContent = t("title");
    $("adm-login-title").textContent = t("loginTitle");
    $("adm-login-text").textContent = t("loginText");
    $("adm-logout").textContent = t("logout");
    if (!data) return;
    $("adm-user").textContent = `${data.user.email} · ${t("role")[data.user.role] || data.user.role}`;
    const tabs = [["revenue", t("tabRevenue")], ["vasi", t("types").vasi], ["masterclass", t("types").masterclass], ["certificati", t("types").certificati], ["std", t("tabStd")], ["orders", t("tabOrders")], ["certs", t("tabCerts")], ["photos", t("tabPhotos")], ["old", t("tabOld")]];
    const nav = $("adm-tabs"); nav.textContent = "";
    tabs.forEach(([k, name]) => { const b = el("button", { type: "button", class: k === tab ? "on" : "", text: name }); b.addEventListener("click", () => { tab = k; render(); }); nav.appendChild(b); });
    const p = $("adm-panel"); p.textContent = "";
    const o = data.orders;
    if (tab === "revenue") renderRevenue(p);
    else if (tab === "vasi" || tab === "masterclass" || tab === "certificati") renderOffers(p, tab);
    else if (tab === "photos") renderPhotosTab(p);
    else if (tab === "old") renderOldTab(p);
    else if (tab === "std") renderStdTab(p);
    else if (tab === "orders") {
      if (!o) { p.appendChild(el("p", { class: "adm-empty", text: t("noOrders") })); return; }
      const cols = ["data_ora", "nome", "email", "item_id", "prodotto", "quantita", "persone", "importo_riga", "totale_ordine"].map((c) => col(c, c === "prodotto"));
      ["vasi", "masterclass", "certificati"].forEach((k) => { p.appendChild(el("h3", { text: `${t("types")[k]} (${(o[k] || []).length})` })); p.appendChild(table(cols, o[k])); });
    } else {
      if (!o) { p.appendChild(el("p", { class: "adm-empty", text: t("noOrders") })); return; }
      p.appendChild(table(["numero", "data_ora", "stato", "formato", "destinatario", "mittente", "persone", "email_acquirente", "email_destinatario", "valido_fino", "email_inviata"].map((c) => col(c)), o.emessi));
    }
  }

  function showMsg(key, info) { const m = $("adm-msg"); m.textContent = key ? t(key) + (info ? ` [${info}]` : "") : ""; m.hidden = !key; }
  function show(loggedIn) { $("adm-login").hidden = loggedIn; $("adm-dash").hidden = !loggedIn; $("adm-logout").hidden = !loggedIn; $("adm-user").hidden = !loggedIn; }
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
