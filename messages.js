/* ============================================================
   LINGUE – dizionario di traduzione
============================================================ */

const messages = {
  ru: {
    nav: {
      home: "Главная",
      about: "О бренде",
      catalogue: "Каталог",
      workshops: "Мастер-классы",
      giftcards: "Подарочные сертификаты",
      contact: "Контакты",
      menu: "Открыть/закрыть меню",
      language: "Язык",
      primary: "Основная навигация"
    },
    hero: {
      h1: "Современная художественная керамика ручной работы – Ceramics Doronina",
      tagline:
        "Тактильная интерьерная керамика с бисерной вышивкой, которая превратит ваш дом в место силы и вдохновения.",
      scroll: "Перейти к разделу «О бренде»"
    },
    about: {
      title: "О бренде и студии",
      p1: "Меня зовут Анна Доронина, я художник-керамист и основатель творческой студии Ceramics’ Doronina, расположенной в историческом центре Генуи.",
      p2: "Я создаю авторскую интерьерную керамику, скульптуры и декоративные объекты, экспериментирую с формами, фактурами и различными материалами. Мне нравится контраст между естественным несовершенством и утончённой красотой.",
      p3: "В своей студии я также провожу обучение керамическому искусству. Каждый желающий может принять участие в групповых и индивидуальных мастер-классах по ручной лепке и работе на гончарном круге, воплотить свои творческие идеи и создать уникальное изделие своими руками. Для этого необязательно иметь опыт работы с глиной или художественное образование.",
      philoTitle: "Философия моего творческого пространства",
      p4: "Для меня творчество — это не только возможность создавать что-то своими руками, но и способ лучше понимать себя, раскрыть свой внутренний потенциал и прислушаться к собственным чувствам и желаниям.",
      p5: "В современном мире, где мы постоянно куда-то спешим, легко потерять связь с собой и перестать замечать свои истинные желания. Именно поэтому так важно находить время для себя: остановиться, заземлиться, почувствовать себя в моменте и понимать, в каком направлении хочется двигаться дальше.",
      p6: "Поэтому я создала безопасное творческое пространство, в котором нет места осуждению, сравнению и страху ошибиться. Здесь можно быть собой, свободно выражать свои идеи и экспериментировать. Здесь вы сможете найти близких вам людей по духу, а искусство станет поводом для общения, новых знакомств и дружбы, обмена опытом, взаимного вдохновения и рождения совместных творческих проектов.",
      p7: "Я приглашаю вас в свою студию, чтобы познакомиться с миром керамики, открыть в себе что-то новое, встретить интересных людей и провести время в атмосфере творчества, свободы и вдохновения. Буду рада видеть вас в Ceramics’ Doronina!",
      btnCatalogue: "Каталог",
      btnWorkshops: "Мастер-классы",
      btnGiftCards: "Подарочные сертификаты"
    },
    catalogue: {
      title: "Каталог",
      lead: "Каждое изделие — это уникальная эмоция для вашего пространства",
      addToCart: "Купить",
      viewPhotos: "Подробнее",
      unavailable: "Каталог временно недоступен. Пожалуйста, обновите страницу.",
      spec: {
        height: "Высота",
        diameter: "Диаметр",
        material: "Материал",
        technique: "Техника",
        finish: "Покрытие"
      }
    },
    detail: {
      description: "Описание",
      characteristics: "Характеристики",
      delivery: "Доставка",
      deliveryText: "Отправляем из Лигурии в страны Европейского союза, Норвегию и Швейцарию, надёжно упаковывая каждое изделие."
    },
    workshops: {
      title: "Мастер-Классы",
      scheduleTitle: "Ближайшие мастер-классы",
      scheduleLead: "Выберите дату и напишите мне, чтобы присоединиться к мастер-классу в небольших группах в моей студии в Генуе.",
      lead: "Керамические мастер-классы — это возможность познакомиться с керамическим искусством и освоить различные техники работы с глиной, раскрыть свой творческий потенциал и создать уникальное изделие своими руками.",
      typesTitle: "Виды мастер-классов:",
      type1: "Ручная лепка из глины.",
      type2: "Работа на гончарном круге.",
      type3: "Роспись и декорирование керамики.",
      formatsTitle: "Форматы мастер-классов:",
      format1: "Групповые мастер-классы.",
      format2: "Индивидуальные мастер-классы.",
      format3: "Мастер-классы для двоих.",
      suitable: "Занятия подходят как для начинающих, так и для тех, кто уже имеет опыт работы с глиной.",
      included: "В стоимость мастер-класса включены все необходимые материалы, инструменты, глазуровка и два обжига изделий.",
      groupTitle: "Расписание групповых мастер-классов:",
      sched1: "Пятница — 18:00.",
      sched2: "Суббота — 11:00.",
      sched3: "Воскресенье — 11:00.",
      note: "Если у вас остались вопросы, напишите мне.",
      farewell: "До встречи в творческой студии Ceramics’ Doronina!",
      details: "Подробнее",
      cta: "Написать",
      calendarBtn: "Забронировать по календарю",
      noEvents: "Сейчас дат в расписании нет — напишите мне, и мы договоримся о занятии."
    },
    masterclass: {
      seatsFree: "Свободных мест: {n}",
      seatsFreeOne: "Свободно 1 место",
      seatsAvailable: "Места есть",
      soldOut: "Мест нет",
      persons: "Количество участников",
      personOne: "{n} человек",
      personFew: "{n} человека",
      personMany: "{n} человек",
      personsMax: "Максимум {label}",
      total: "Итого: {total}",
      totalPer: "Итого: {total} ({per} с человека)",
      book: "Забронировать",
      incLabel: "В стоимость включены:",
      incText: "все необходимые материалы и инструменты, ангобы, глазуровка и два обжига изделия.",
      nextLabel: "Ближайший мастер-класс:",
      levelLabel: "Уровень:",
      levelAll: "подходит для всех, в том числе для начинающих.",
      costLabel: "Стоимость:",
      costPer: "{price} за человека."
    },
    giftcards: {
      title: "ПОДАРОЧНЫЕ СЕРТИФИКАТЫ",
      lead: "Дарите вдохновение, творчество и незабываемые впечатления своим близким.",
      intro: "Мастер-классы проходят в керамической студии в историческом центре Генуи. Вы можете выбрать один из трёх форматов подарочного сертификата:",
      list1Name: "Групповой мастер-класс",
      list1: " — знакомство с искусством керамики и создание собственного изделия в уютной творческой атмосфере.",
      list2Name: "Индивидуальный мастер-класс",
      list2: " — возможность воплотить свою творческую задумку в керамике под руководством мастера.",
      list3Name: "Мастер-класс для двоих",
      list3: " — прекрасная возможность провести время вместе с любимым человеком, подругой или кем-то из близких, создавая уникальные изделия своими руками.",
      personalize: "Каждый сертификат можно персонализировать, добавив имя получателя и ваши пожелания. Сертификаты доступны в двух форматах: электронном и печатном. Печатный сертификат можно забрать лично в моей студии по адресу: via San Donato 17r, Genova",
      note: "Если у вас остались вопросы, напишите мне. Буду рада помочь вам подобрать наиболее подходящий формат и сделать ваш подарок по-настоящему особенным.",
      cardsTitle: "Доступны подарочные сертификаты",
      cardsLead: "Выберите номинал и напишите мне, чтобы оформить сертификат.",
      buy: "Купить",
      details: "Подробнее",
      modalTitle: "Подарочный сертификат",
      cta: "Написать"
    },
    booking: {
      title: "Бронирование мастер-класса",
      chooseWorkshop: "Выберите мастер-класс",
      hand: "Ручная лепка",
      wheel: "Гончарный круг",
      meta: "{price} / человек · 2 часа 15 минут",
      step1: "1. Выберите дату",
      step2: "2. Выберите время",
      step3: "3. Количество участников",
      slotGroup: "Групповой мастер-класс",
      avail: "Доступно",
      selected: "Выбрано",
      unavailable: "Недоступно",
      pickDate: "Выберите дату, чтобы увидеть время.",
      persons: "Участники",
      total: "Общая стоимость",
      includes: "Материалы, глазуровка и обжиги включены",
      proceed: "Продолжить в WhatsApp",
      note: "Я отвечу вам в WhatsApp, чтобы подтвердить бронирование.",
      prev: "Предыдущий месяц",
      next: "Следующий месяц",
      msg: "Здравствуйте, Анна! Хочу забронировать мастер-класс «{name}» на {date} в {time}, участников: {n} (итого {total})."
    },
    status: {
      sold: "Продано"
    },
    contact: {
      title: "Контакты",
      addressLabel: "Адрес",
      addressValue: "Via San Donato 17R, 16123 Генуя",
      countrySuffix: ", Италия",
      phoneLabel: "Телефонный номер",
      emailLabel: "Почта",
      hoursLabel: "График работы",
      hoursDays: "Пн–Пт",
      hoursFrom: "10:00",
      hoursTo: "19:00"
    },
    cart: {
      title: "Корзина",
      total: "Итого",
      empty: "Корзина пуста",
      checkout: "Оформить",
      remove: "Удалить",
      qty: "Кол-во",
      open: "Открыть корзину",
      close: "Закрыть корзину",
      alreadyInCart: "Это изделие уже в вашей корзине.",
      addFailed: "Не удалось добавить товар в корзину. Попробуйте ещё раз.",
      maxQty: "Достигнуто максимальное количество для этого товара.",
      processing: "Переход к оплате…",
      removedUnavailable: "Некоторые товары в корзине больше недоступны и были удалены.",
      changed: "Корзина была изменена в другой вкладке. Проверьте её и попробуйте снова.",
      persons: "Человек",
      bookingAdjusted: "Количество человек в бронировании уменьшено по числу свободных мест.",
      notEnoughSeats: "Свободных мест для этого бронирования недостаточно. Выберите меньше человек.",
      soldOut: "Для этого мастер-класса мест больше нет.",
      groupUnavailable: "Такого размера группы для этого мастер-класса нет. Выберите другое количество человек.",
      itemHeld: "Кто-то сейчас оформляет покупку этого изделия. Попробуйте ещё раз примерно через 30 минут: если оплата не пройдёт, изделие снова станет доступным."
    },
    checkoutStatus: {
      success: "Оплата получена. Stripe пришлёт вам чек по электронной почте. Я свяжусь с вами по поводу дальнейших шагов.",
      orderRef: "Номер заказа",
      error: "Не удалось начать оплату. Попробуйте ещё раз или свяжитесь со мной.",
      itemUnavailable: "Один из товаров больше недоступен. Обновите страницу и проверьте корзину.",
      successTitle: "Платёж прошёл успешно",
      cancelTitle: "Платёж отменён",
      cancelBody: "Списания не было. Возвращаю вас в каталог…",
      backToCatalogue: "Вернуться в каталог"
    },
    partials: {
      loadFailed: "Часть страницы не загрузилась. Пожалуйста, обновите страницу."
    },
    view: {
      mobile: "Мобильная версия",
      desktop: "Версия для ПК"
    },
    gallery: {
      prev: "Предыдущее фото",
      next: "Следующее фото"
    },
    modal: {
      close: "Закрыть"
    },
    consent: {
      privacyUrl: "privacy-policy.ru.html",
      privacyPre: "Я прочитал(а) ",
      privacyLink: "политику конфиденциальности",
      privacyPost: " и соглашаюсь на обработку моих персональных данных для оформления заказа (обязательно для завершения заказа) в соответствии с Регламентом ЕС 2016/679 (GDPR) и законодательным декретом Италии № 196/2003.",
      emailMarketing: "Соглашаюсь на хранение данных моего заказа и их использование для отправки мне информации по электронной почте в будущем. Если я сниму эту галочку, ceramicsdoronina не вправе использовать мои данные, чтобы связываться со мной в будущем.",
      otherChannels: "Соглашаюсь также на то, чтобы со мной связывались в будущем по другим каналам (телефон, мессенджеры, социальные сети).",
      thirdParty: "Соглашаюсь на передачу моих данных третьим лицам для опросов и маркетинговых исследований.",
      privacyRequired: "Чтобы продолжить, необходимо принять политику конфиденциальности."
    },
    footer: {
      made: "Сайт на GitHub Pages",
      privacy: "Конфиденциальность",
      privacyUrl: "privacy-policy.ru.html"
    }
  },

  it: {
    nav: {
      home: "Home",
      about: "Il brand",
      catalogue: "Catalogo",
      workshops: "Workshop",
      giftcards: "Carte Regalo",
      contact: "Contatti",
      menu: "Apri/chiudi menu",
      language: "Lingua",
      primary: "Navigazione principale"
    },
    hero: {
      h1: "Ceramica artistica contemporanea fatta a mano – Ceramics Doronina",
      tagline:
        "Ceramica tattile da interno con ricami di perle che trasforma la tua casa in un luogo di forza e ispirazione.",
      scroll: "Scorri alla sezione Il brand"
    },
    about: {
      title: "Il brand e lo studio",
      p1: "Mi chiamo Anna Doronina, sono un’artista ceramista e la fondatrice dello studio creativo Ceramics’ Doronina, nel centro storico di Genova.",
      p2: "Creo ceramiche d’interni d’autore, sculture e oggetti decorativi, sperimentando con forme, texture e materiali diversi. Amo il contrasto tra l’imperfezione naturale e la bellezza raffinata.",
      p3: "Nel mio studio insegno anche l’arte della ceramica. Chiunque lo desideri può partecipare a masterclass di gruppo o individuali di modellazione a mano e di lavoro al tornio, dare forma alle proprie idee creative e realizzare un oggetto unico con le proprie mani. Non servono esperienza con l’argilla né una formazione artistica.",
      philoTitle: "La filosofia del mio spazio creativo",
      p4: "Per me la creatività non è solo la possibilità di creare qualcosa con le proprie mani, ma anche un modo per capire meglio se stessi, scoprire il proprio potenziale interiore e ascoltare i propri sentimenti e desideri.",
      p5: "Nel mondo di oggi, in cui corriamo sempre da qualche parte, è facile perdere il contatto con se stessi e smettere di accorgersi dei propri veri desideri. Proprio per questo è così importante trovare del tempo per sé: fermarsi, radicarsi, sentirsi nel momento e capire in quale direzione si vuole andare.",
      p6: "Per questo ho creato uno spazio creativo sicuro, in cui non c’è posto per il giudizio, il confronto e la paura di sbagliare. Qui puoi essere te stesso, esprimere liberamente le tue idee e sperimentare. Qui potrai trovare persone affini, e l’arte diventerà un’occasione di incontro, nuove conoscenze e amicizia, di scambio di esperienze, ispirazione reciproca e nascita di progetti creativi comuni.",
      p7: "Ti invito nel mio studio per scoprire il mondo della ceramica, trovare in te qualcosa di nuovo, incontrare persone interessanti e trascorrere del tempo in un’atmosfera di creatività, libertà e ispirazione. Sarò felice di vederti da Ceramics’ Doronina!",
      btnCatalogue: "Catalogo",
      btnWorkshops: "Masterclass",
      btnGiftCards: "Carte Regalo"
    },
    catalogue: {
      title: "Catalogo",
      lead: "Ogni pezzo è un’emozione unica per il tuo spazio.",
      addToCart: "Compra",
      viewPhotos: "Dettagli",
      unavailable: "Catalogo non disponibile al momento. Ricarica la pagina.",
      spec: {
        height: "Altezza",
        diameter: "Diametro",
        material: "Materiale",
        technique: "Tecnica",
        finish: "Finitura"
      }
    },
    detail: {
      description: "Descrizione",
      characteristics: "Caratteristiche",
      delivery: "Spedizione",
      deliveryText: "Spediamo dalla Liguria nei paesi dell’Unione Europea, in Norvegia e in Svizzera, con imballaggio protettivo."
    },
    workshops: {
      title: "Workshop",
      scheduleTitle: "Workshop in programma",
      scheduleLead: "Scegli una data e scrivimi per partecipare a una masterclass in piccoli gruppi nel mio studio a Genova.",
      lead: "Le masterclass di ceramica sono l’occasione per conoscere l’arte ceramica e imparare diverse tecniche di lavorazione dell’argilla, scoprire il proprio potenziale creativo e creare un oggetto unico con le proprie mani.",
      typesTitle: "Tipi di masterclass:",
      type1: "Modellazione a mano dell’argilla.",
      type2: "Lavoro al tornio.",
      type3: "Pittura e decorazione della ceramica.",
      formatsTitle: "Formati delle masterclass:",
      format1: "Masterclass di gruppo.",
      format2: "Masterclass individuali.",
      format3: "Masterclass per due.",
      suitable: "Le lezioni sono adatte sia a chi inizia sia a chi ha già esperienza con l’argilla.",
      included: "Nel prezzo della masterclass sono inclusi tutti i materiali e gli strumenti necessari, la smaltatura e due cotture dei pezzi.",
      groupTitle: "Calendario delle masterclass di gruppo:",
      sched1: "Venerdì — 18:00.",
      sched2: "Sabato — 11:00.",
      sched3: "Domenica — 11:00.",
      note: "Se hai domande, scrivimi.",
      farewell: "A presto nello studio creativo Ceramics’ Doronina!",
      details: "Dettagli",
      cta: "Scrivimi",
      calendarBtn: "Prenota con il calendario",
      noEvents: "Al momento non ci sono date in programma: scrivimi per organizzarne una."
    },
    masterclass: {
      seatsFree: "{n} posti liberi",
      seatsFreeOne: "1 posto libero",
      seatsAvailable: "Posti disponibili",
      soldOut: "Completo",
      persons: "Partecipanti",
      personOne: "{n} persona",
      personFew: "{n} persone",
      personMany: "{n} persone",
      personsMax: "Massimo {label}",
      total: "Totale: {total}",
      totalPer: "Totale: {total} ({per} a persona)",
      book: "Prenota",
      incLabel: "Nel prezzo è incluso:",
      incText: "tutti i materiali e gli strumenti necessari, gli ingobbi, la smaltatura e due cotture del pezzo.",
      nextLabel: "Prossima masterclass:",
      levelLabel: "Livello:",
      levelAll: "adatta a tutti, anche a chi comincia.",
      costLabel: "Costo:",
      costPer: "{price} a persona."
    },
    giftcards: {
      title: "CARTE REGALO",
      lead: "Regala ispirazione, creatività e ricordi indimenticabili alle persone care.",
      intro: "Le masterclass si svolgono nello studio di ceramica nel centro storico di Genova. Puoi scegliere uno dei tre formati di carta regalo:",
      list1Name: "Masterclass di gruppo",
      list1: " — per conoscere l’arte della ceramica e creare un proprio oggetto in un’accogliente atmosfera creativa.",
      list2Name: "Masterclass individuale",
      list2: " — la possibilità di realizzare in ceramica la propria idea creativa, guidati dalla maestra.",
      list3Name: "Masterclass per due",
      list3: " — un’ottima occasione per trascorrere del tempo con la persona amata, un’amica o una persona cara, creando oggetti unici con le proprie mani.",
      personalize: "Ogni carta regalo può essere personalizzata con il nome del destinatario e i tuoi auguri. Le carte sono disponibili in due formati: digitale e stampato. La carta stampata si può ritirare di persona nel mio studio, in via San Donato 17r, Genova.",
      note: "Se hai domande, scrivimi. Sarò felice di aiutarti a scegliere il formato più adatto e a rendere il tuo regalo davvero speciale.",
      cardsTitle: "Carte regalo disponibili",
      cardsLead: "Scegli l’importo e richiedi la carta regalo.",
      buy: "Compra",
      details: "Dettagli",
      modalTitle: "Carte regalo",
      cta: "Scrivimi"
    },
    booking: {
      title: "Prenotazione masterclass",
      chooseWorkshop: "Scegli la masterclass",
      hand: "Modellazione a mano",
      wheel: "Tornio",
      meta: "{price} / persona · 2 ore e 15 minuti",
      step1: "1. Scegli la data",
      step2: "2. Scegli l’orario",
      step3: "3. Numero di partecipanti",
      slotGroup: "Masterclass di gruppo",
      avail: "Disponibile",
      selected: "Scelta",
      unavailable: "Non disponibile",
      pickDate: "Scegli una data per vedere l’orario.",
      persons: "Partecipanti",
      total: "Costo totale",
      includes: "Materiali, smaltatura e cotture inclusi",
      proceed: "Continua su WhatsApp",
      note: "Ti risponderò su WhatsApp per confermare la prenotazione.",
      prev: "Mese precedente",
      next: "Mese successivo",
      msg: "Ciao Anna! Vorrei prenotare la masterclass «{name}» per {date} alle {time}, partecipanti: {n} (totale {total})."
    },
    status: {
      sold: "Venduto"
    },
    contact: {
      title: "Contatti",
      addressLabel: "Indirizzo",
      addressValue: "Via San Donato 17R, 16123 Genova",
      countrySuffix: " (Italia)",
      phoneLabel: "Numero di telefono",
      emailLabel: "Email",
      hoursLabel: "Orari",
      hoursDays: "Lun–Ven",
      hoursFrom: "10:00",
      hoursTo: "19:00"
    },
    cart: {
      title: "Carrello",
      total: "Totale",
      empty: "Il carrello è vuoto",
      checkout: "Checkout",
      remove: "Elimina",
      qty: "Quantità",
      open: "Apri il carrello",
      close: "Chiudi il carrello",
      alreadyInCart: "Questo pezzo è già nel tuo carrello.",
      addFailed: "Impossibile aggiungere l’articolo al carrello. Riprova.",
      maxQty: "Hai raggiunto la quantità massima per questo articolo.",
      processing: "Reindirizzamento al pagamento…",
      removedUnavailable: "Alcuni articoli del carrello non sono più disponibili e sono stati rimossi.",
      changed: "Il carrello è stato modificato in un’altra scheda. Controllalo e riprova.",
      persons: "Persone",
      bookingAdjusted: "Il numero di persone di una prenotazione è stato ridotto in base ai posti liberi.",
      notEnoughSeats: "Non ci sono abbastanza posti liberi per questa prenotazione. Scegli meno persone.",
      soldOut: "Questa masterclass è al completo.",
      groupUnavailable: "Questa dimensione di gruppo non è disponibile per la masterclass. Scegli un altro numero di persone.",
      itemHeld: "Qualcuno sta completando l'acquisto di questo pezzo. Riprova tra circa 30 minuti: se il pagamento non va a buon fine tornerà disponibile."
    },
    checkoutStatus: {
      success: "Pagamento ricevuto. Stripe ti invierà la ricevuta via email. Ti contatterò per i passi successivi.",
      orderRef: "Riferimento ordine",
      error: "Impossibile avviare il pagamento. Riprova o contattami.",
      itemUnavailable: "Uno degli articoli non è più disponibile. Aggiorna la pagina e controlla il carrello.",
      successTitle: "Pagamento riuscito",
      cancelTitle: "Pagamento annullato",
      cancelBody: "Nessun addebito effettuato. Ti riporto al catalogo…",
      backToCatalogue: "Torna al catalogo"
    },
    partials: {
      loadFailed: "Una parte della pagina non è stata caricata. Ricarica la pagina."
    },
    view: {
      mobile: "Mobile",
      desktop: "Desktop"
    },
    gallery: {
      prev: "Immagine precedente",
      next: "Immagine successiva"
    },
    modal: {
      close: "Chiudi"
    },
    consent: {
      privacyUrl: "privacy-policy.html",
      privacyPre: "Ho letto l'",
      privacyLink: "informativa sulla privacy",
      privacyPost: " e acconsento al trattamento dei miei dati personali per l'elaborazione dell'ordine (obbligatorio per completare l'ordine), ai sensi del Regolamento UE 2016/679 (GDPR) e del D.Lgs. 196/2003.",
      emailMarketing: "Acconsento a conservare i dati del mio ordine e a usarli per inviarmi in futuro informazioni via e-mail. Se deseleziono questa casella, ceramicsdoronina non ha il diritto di usare i miei dati per contattarmi in futuro.",
      otherChannels: "Acconsento a essere contattato/a in futuro anche su altri canali (telefono, app di messaggistica, social network).",
      thirdParty: "Acconsento alla comunicazione dei miei dati a terzi per indagini e ricerche di mercato.",
      privacyRequired: "Per procedere devi accettare l'informativa sulla privacy."
    },
    footer: {
      made: "Realizzato con GitHub Pages",
      privacy: "Privacy",
      privacyUrl: "privacy-policy.html"
    }
  },

  en: {
    nav: {
      home: "Home",
      about: "About",
      catalogue: "Catalogue",
      workshops: "Masterclass",
      giftcards: "Gift Cards",
      contact: "Contact",
      menu: "Open/close menu",
      language: "Language",
      primary: "Primary navigation"
    },
    hero: {
      h1: "Handmade contemporary artistic ceramics – Ceramics Doronina",
      tagline:
        "Tactile interior ceramics with pearl embroidery that turns your home into a place of strength and inspiration.",
      scroll: "Scroll to the About section"
    },
    about: {
      title: "The brand and the studio",
      p1: "My name is Anna Doronina. I am a ceramic artist and the founder of the creative studio Ceramics’ Doronina, in the historic centre of Genoa.",
      p2: "I create original interior ceramics, sculptures and decorative objects, experimenting with shapes, textures and different materials. I love the contrast between natural imperfection and refined beauty.",
      p3: "In my studio I also teach the art of ceramics. Anyone can join group or individual masterclasses in hand-building and wheel throwing, give shape to their creative ideas and make a unique piece with their own hands. No experience with clay or art education is needed.",
      philoTitle: "The philosophy of my creative space",
      p4: "For me, creativity is not only a chance to make something with your hands, but also a way to understand yourself better, discover your inner potential and listen to your own feelings and desires.",
      p5: "In today’s world, where we are always rushing somewhere, it is easy to lose touch with yourself and stop noticing what you truly want. That is why it is so important to find time for yourself: to stop, ground yourself, feel the moment and understand which direction you want to go next.",
      p6: "That is why I created a safe creative space with no room for judgement, comparison or fear of making mistakes. Here you can be yourself, express your ideas freely and experiment. Here you can find like-minded people, and art becomes a reason to meet, make new friends, share experiences, inspire each other and start shared creative projects.",
      p7: "I invite you to my studio to discover the world of ceramics, find something new in yourself, meet interesting people and spend time in an atmosphere of creativity, freedom and inspiration. I would be happy to see you at Ceramics’ Doronina!",
      btnCatalogue: "Catalogue",
      btnWorkshops: "Masterclass",
      btnGiftCards: "Gift Cards"
    },
    catalogue: {
      title: "Catalogue",
      lead: "Each piece is a unique emotion for your space.",
      addToCart: "Buy",
      viewPhotos: "Details",
      unavailable: "The catalogue is currently unavailable. Please reload the page.",
      spec: {
        height: "Height",
        diameter: "Diameter",
        material: "Material",
        technique: "Technique",
        finish: "Finish"
      }
    },
    detail: {
      description: "Description",
      characteristics: "Characteristics",
      delivery: "Shipping",
      deliveryText: "We ship from Liguria, Italy, to EU countries, Norway and Switzerland."
    },
    workshops: {
      title: "Workshops",
      scheduleTitle: "Upcoming workshops",
      scheduleLead: "Choose a date and write to me to join a small group masterclass in my studio in Genoa.",
      lead: "Ceramic masterclasses are a chance to get to know the art of ceramics and learn different clay techniques, discover your creative potential and make a unique piece with your own hands.",
      typesTitle: "Types of masterclass:",
      type1: "Hand-building with clay.",
      type2: "Pottery wheel.",
      type3: "Painting and decorating ceramics.",
      formatsTitle: "Masterclass formats:",
      format1: "Group masterclasses.",
      format2: "Individual masterclasses.",
      format3: "Masterclasses for two.",
      suitable: "The classes suit both beginners and those who already have experience with clay.",
      included: "The masterclass price includes all necessary materials, tools, glazing and two firings of your pieces.",
      groupTitle: "Schedule of group masterclasses:",
      sched1: "Friday — 18:00.",
      sched2: "Saturday — 11:00.",
      sched3: "Sunday — 11:00.",
      note: "If you have any questions, write to me.",
      farewell: "See you at the creative studio Ceramics’ Doronina!",
      details: "Details",
      cta: "Write me",
      calendarBtn: "Book with the calendar",
      noEvents: "No dates scheduled right now, write to me to arrange one."
    },
    masterclass: {
      seatsFree: "{n} seats left",
      seatsFreeOne: "1 seat left",
      seatsAvailable: "Seats available",
      soldOut: "Fully booked",
      persons: "Participants",
      personOne: "{n} person",
      personFew: "{n} people",
      personMany: "{n} people",
      personsMax: "Maximum {label}",
      total: "Total: {total}",
      totalPer: "Total: {total} ({per} per person)",
      book: "Book",
      incLabel: "Included in the price:",
      incText: "all necessary materials and tools, engobes, glazing and two firings of your piece.",
      nextLabel: "Next masterclass:",
      levelLabel: "Level:",
      levelAll: "suitable for everyone, including beginners.",
      costLabel: "Price:",
      costPer: "{price} per person."
    },
    giftcards: {
      title: "GIFT CARDS",
      lead: "Give your loved ones inspiration, creativity and unforgettable experiences.",
      intro: "The masterclasses take place in the ceramics studio in the historic centre of Genoa. You can choose one of three gift card formats:",
      list1Name: "Group masterclass",
      list1: " — an introduction to the art of ceramics and making your own piece in a cosy creative atmosphere.",
      list2Name: "Individual masterclass",
      list2: " — a chance to turn your own creative idea into ceramics, guided by the artist.",
      list3Name: "Masterclass for two",
      list3: " — a lovely way to spend time with a partner, a friend or someone close, making unique pieces with your own hands.",
      personalize: "Every gift card can be personalised with the recipient’s name and your wishes. Cards come in two formats: digital and printed. The printed card can be collected in person at my studio: via San Donato 17r, Genoa.",
      note: "If you have any questions, write to me. I will be happy to help you choose the most suitable format and make your gift truly special.",
      cardsTitle: "Available Gift Cards",
      cardsLead: "Choose an amount and request a gift card.",
      buy: "Buy",
      details: "Details",
      modalTitle: "Gift Card",
      cta: "Write me"
    },
    booking: {
      title: "Masterclass booking",
      chooseWorkshop: "Choose the masterclass",
      hand: "Hand-building",
      wheel: "Pottery wheel",
      meta: "{price} / person · 2 hours 15 minutes",
      step1: "1. Choose a date",
      step2: "2. Choose a time",
      step3: "3. Number of participants",
      slotGroup: "Group masterclass",
      avail: "Available",
      selected: "Selected",
      unavailable: "Unavailable",
      pickDate: "Choose a date to see the time.",
      persons: "Participants",
      total: "Total cost",
      includes: "Materials, glazing and firings included",
      proceed: "Continue on WhatsApp",
      note: "I will reply on WhatsApp to confirm your booking.",
      prev: "Previous month",
      next: "Next month",
      msg: "Hello Anna! I would like to book the masterclass “{name}” on {date} at {time}, participants: {n} (total {total})."
    },
    status: {
      sold: "Sold out"
    },
    contact: {
      title: "Contact",
      addressLabel: "Address",
      addressValue: "Via San Donato 17R, 16123 Genoa",
      countrySuffix: ", Italy",
      phoneLabel: "Phone number",
      emailLabel: "Email",
      hoursLabel: "Opening hours",
      hoursDays: "Mon–Fri",
      hoursFrom: "10:00",
      hoursTo: "19:00"
    },
    cart: {
      title: "Cart",
      total: "Total",
      empty: "Your cart is empty",
      checkout: "Checkout",
      remove: "Remove",
      qty: "Quantity",
      open: "Open cart",
      close: "Close cart",
      alreadyInCart: "This piece is already in your cart.",
      addFailed: "Could not add the item to your cart. Please try again.",
      maxQty: "You have reached the maximum quantity for this item.",
      processing: "Redirecting to payment…",
      removedUnavailable: "Some items in your cart are no longer available and were removed.",
      changed: "Your cart was changed in another tab. Please review it and try again.",
      persons: "People",
      bookingAdjusted: "The number of people in a booking was reduced to match the free seats.",
      notEnoughSeats: "There are not enough free seats for this booking. Please choose fewer people.",
      soldOut: "This masterclass is fully booked.",
      groupUnavailable: "This group size is not available for the masterclass. Please choose another number of people.",
      itemHeld: "Someone else is completing the purchase of this piece. Please try again in about 30 minutes: if their payment does not go through, it becomes available again."
    },
    checkoutStatus: {
      success: "Payment received. Stripe will email you the receipt. I will contact you about the next steps.",
      orderRef: "Order reference",
      error: "Could not start payment. Please try again or contact me.",
      itemUnavailable: "One of the items is no longer available. Please refresh the page and check your cart.",
      successTitle: "Payment successful",
      cancelTitle: "Payment cancelled",
      cancelBody: "No charge was made. Redirecting you to the catalogue…",
      backToCatalogue: "Back to the catalogue"
    },
    partials: {
      loadFailed: "Part of the page could not be loaded. Please reload the page."
    },
    view: {
      mobile: "Mobile",
      desktop: "Desktop"
    },
    gallery: {
      prev: "Previous image",
      next: "Next image"
    },
    modal: {
      close: "Close"
    },
    consent: {
      privacyUrl: "privacy-policy.en.html",
      privacyPre: "I have read the ",
      privacyLink: "privacy notice",
      privacyPost: " and I consent to the processing of my personal data to handle my order (mandatory to complete the order), pursuant to EU Regulation 2016/679 (GDPR) and Italian Legislative Decree 196/2003.",
      emailMarketing: "I consent to ceramicsdoronina keeping my order data and using it to send me information by e-mail in the future. If I untick this box, ceramicsdoronina has no right to use my data to contact me in the future.",
      otherChannels: "I also consent to being contacted in the future through other channels (phone, messaging apps, social networks).",
      thirdParty: "I consent to my data being shared with third parties for surveys and market research.",
      privacyRequired: "To continue you must accept the privacy notice."
    },
    footer: {
      made: "Made with GitHub Pages",
      privacy: "Privacy",
      privacyUrl: "privacy-policy.en.html"
    }
  }
};

window.messages = messages;

