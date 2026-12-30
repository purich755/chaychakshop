/* Каталог и настройки сайта. Файл собирает админка из content/site.json — руками не править:
   при следующем сохранении он перезапишется. Собрать заново: php admin/tools/build.php */
window.CATEGORIES = [
  {"id":"all","name":"Все","tone":"paper"},
  {"id":"tea","name":"Чай","tone":"sky"},
  {"id":"sweets","name":"Сладости","tone":"rose"},
  {"id":"honey","name":"Мёд и урбеч","tone":"lime"},
  {"id":"drinks","name":"Напитки","tone":"mint"},
  {"id":"meat","name":"Казылык и суджук","tone":"rose"},
  {"id":"chests","name":"Сундуки","tone":"lilac"},
  {"id":"gifts","name":"Подарочные наборы","tone":"lime"},
  {"id":"souvenirs","name":"Сувениры","tone":"sky"},
];

window.PRODUCTS = [
  {"id":"chay-bogatyh-tatar","category":"tea","name":"Чай Богатых Татар","short":"Чёрный чай с травами в пачке с золотом","description":"Крупнолистовой чёрный чай с листьями смородины и брусники, мятой, чабрецом, душицей, липой и ромашкой. Подарочная чёрная пачка с золотыми буквами — упаковывать не нужно.","weight":"75 г","price":400,"images":["img/products/chay-bogatyh-tatar-1.webp","img/products/chay-bogatyh-tatar-2.webp"],"video":"video/chay-bogatyh-tatar.mp4","featured":true,"for":["mom","colleague","self"],"gift":"Нарядная пачка — подарок без обёртки"},
  {"id":"chay-milli","category":"tea","name":"Чай «Милли»","short":"Восемь сортов — от зелёного до улуна","description":"Чай «Милли» в чёрных пакетах с татарским орнаментом. Восемь сортов: зелёный, чёрный, чёрный «Кения», «Китай Премиум», улун, с чабрецом, татарский и чёрный с типсами «Кения».","weight":null,"price":300,"variants":[{"label":"Зелёный","price":300},{"label":"Чёрный","price":300},{"label":"Чёрный «Кения»","price":300},{"label":"«Китай Премиум»","price":300},{"label":"Улун","price":350},{"label":"С чабрецом","price":350},{"label":"Татарский","price":350},{"label":"Чёрный с типсами «Кения»","price":350}],"variantsWord":"сортов","images":["img/products/chay-milli-1.webp"],"for":["mom","colleague","self"],"gift":"Восемь сортов — найдётся на любой вкус"},
  {"id":"tatar-mohito","category":"tea","name":"«Татарский мохито»","short":"Травяной чай с цитрусом","description":"Травяной сбор с цитрусом в крафтовом пакете. В окошке видно травы и сушёные дольки.","weight":null,"price":400,"images":["img/products/tatar-mohito-1.webp","img/products/tatar-mohito-2.webp","img/products/tatar-mohito-3.webp"],"for":["friend","self"],"gift":"Летний чай с цитрусом"},
  {"id":"kazanskiy-chay","category":"tea","name":"Казанский прессованный чай","short":"Зелёный, чёрный или фруктовый — плиткой","description":"Чай, спрессованный плиткой, в коробке с окошком и татарским узором. Три вкуса: зелёный, чёрный и фруктовый.","weight":"150 г","price":650,"images":["img/products/kazanskiy-chay-1.webp","img/products/kazanskiy-chay-2.webp","img/products/kazanskiy-chay-3.webp"],"for":["mom","colleague"],"gift":"Чай плиткой — такого дома ещё нет"},
  {"id":"blue-tea","category":"tea","name":"Blue tea — синий чай","short":"Без красителей, две фасовки","description":"Синий чай без красителей в фиолетовой пачке. Две фасовки — 30 и 50 граммов.","weight":"30 г / 50 г","price":450,"variants":[{"label":"30 г","price":450},{"label":"50 г","price":650}],"images":["img/products/blue-tea-1.webp","img/products/blue-tea-2.webp"],"for":["colleague","friend","self"],"gift":"Синий чай — разговор за столом обеспечен"},
  {"id":"sbiten","category":"tea","name":"Сбитень","short":"«Тәмле», «Хаир», «Татарстан», «Байрам»","description":"Четыре сбитня в высоких коробках с узором: «Тәмле», «Хаир», «Татарстан» и «Байрам». На каждой написано: мёд, травы, пряности.","weight":null,"price":null,"images":["img/products/sbiten-1.webp"],"for":["mom","colleague"],"gift":"Мёд, травы и пряности в одной коробке"},
  {"id":"tihie-travy","category":"tea","name":"Чай «Тихие травы»","short":"Травяной сбор ручной работы","description":"Травяной сбор «Тихие травы», собранный вручную.","weight":null,"price":500,"images":[],"for":["mom","self"],"gift":"Сбор ручной работы — к вечернему чаю"},
  {"id":"chay-travyanoy","category":"tea","name":"Чай травяной","short":"Сбор из трав","description":"Травяной чай — сбор из трав для заваривания.","weight":null,"price":400,"images":[],"for":["mom","self"],"gift":"Травяной чай к семейному столу"},
  {"id":"chak-chak","category":"sweets","name":"Чак-чак на натуральном мёду","short":"Без красителей и консервантов","description":"Тот самый чак-чак, за которым к нам приезжают из других городов. На натуральном мёду, без красителей и консервантов. Две коробки — 200 и 300 г.","weight":"200 / 300 г","price":250,"variants":[{"label":"200 г","price":250},{"label":"300 г","price":350}],"images":["img/products/chak-chak-1.webp","img/products/chak-chak-2.webp","img/products/chak-chak-3.webp","img/products/chak-chak-4.webp","img/products/chak-chak-5.webp","img/products/chak-chak-6.webp"],"featured":true,"for":["mom","colleague","friend","kid","self"],"gift":"Главный казанский гостинец — свежий, на мёду"},
  {"id":"chak-chak-baton","category":"sweets","name":"Чак-чак батончик","short":"Чак-чак на один перекус","description":"Порция чак-чака в яркой обёртке — удобно взять в дорогу или раздать в офисе.","weight":"45 г","price":50,"images":["img/products/chak-chak-baton-1.webp"],"for":["colleague","kid","self"],"gift":"Хватит на весь офис"},
  {"id":"baursak","category":"sweets","name":"Баурсак","short":"В круглой коробке с Кремлём","description":"Баурсак в круглой прозрачной коробке, на крышке — Казанский кремль и надпись «Сила традиций».","weight":"250 / 150 г","price":300,"variants":[{"label":"250 г","price":300},{"label":"150 г","price":800}],"images":["img/products/baursak-1.webp","img/products/baursak-2.webp","img/products/baursak-3.webp"],"for":["mom","kid"],"gift":"К чаю на всю семью"},
  {"id":"shcherbet","category":"sweets","name":"Казанский щербет","short":"Нарезается ломтиками к чаю","description":"Казанский щербет в круглой упаковке с татарским узором. Плотная сладость с орехами — режут ломтиками и подают к чаю.","weight":"250 г","price":350,"images":["img/products/shcherbet-1.webp","img/products/shcherbet-2.webp"],"for":["mom","colleague","friend"],"gift":"Гордость казанских кондитеров"},
  {"id":"findi","category":"sweets","name":"Финики в шоколаде «Казанские»","short":"В пакете с видами Казани","description":"Финики в шоколаде в пакетах с казанскими видами. Две серии: «Рәхим итегез» и «С любовью из Казани».","weight":"150 г","price":380,"images":["img/products/findi-1.webp","img/products/findi-2.webp"],"for":["mom","colleague"],"gift":"Пакет с Казанью — уже открытка"},
  {"id":"pryaniki","category":"sweets","name":"Расписные пряники","short":"«Из Татарстана с любовью»","description":"Пряники с рисунком глазурью: Кремль, мальчик и девочка в национальных костюмах. Каждый — в своём пакете с лентой. Два размера.","weight":null,"price":250,"variants":[{"label":"Маленький","price":250},{"label":"Большой","price":350}],"images":["img/products/pryaniki-1.webp","img/products/pryaniki-2.webp","img/products/pryaniki-3.webp"],"for":["mom","kid"],"gift":"Жалко есть — красиво"},
  {"id":"smakers","category":"sweets","name":"«Смакерс»","short":"Чак-чак с карамелью и арахисом","description":"Чак-чак, карамель и арахис в одной пачке.","weight":"250 г","price":300,"images":["img/products/smakers-1.webp"],"for":["friend","kid"],"gift":"Чак-чак, который выбирают дети"},
  {"id":"chak-chak-shokolad","category":"sweets","name":"Чак-чак в шоколаде","short":"В белой и тёмной глазури","description":"Порционный чак-чак в шоколадной глазури — белой и тёмной — в прозрачной коробке.","weight":null,"price":null,"images":["img/products/chak-chak-shokolad-1.webp"],"for":["friend","kid"],"gift":"Чак-чак для сладкоежек"},
  {"id":"shokolad-kuchtenech","category":"sweets","name":"Шоколад «Кучтәнәч» с клубникой","short":"«Кучтәнәч» — и есть гостинец","description":"Шоколад с клубникой в белой обёртке с татарским узором. «Кучтәнәч» по-татарски — гостинец, так его и дарите.","weight":"100 г","price":650,"images":["img/products/shokolad-kuchtenech-1.webp"],"for":["mom","colleague","friend"],"gift":"Название уже всё сказало: гостинец"},
  {"id":"shokolad-yaratam","category":"sweets","name":"Шоколад «Яратам»","short":"«Яратам» — по-татарски «люблю»","description":"Казанский шоколад в обёртке с девушкой в калфаке. Открытка, которую можно съесть.","weight":null,"price":null,"images":["img/products/shokolad-yaratam-1.webp"],"for":["mom","friend"],"gift":"«Люблю» по-татарски"},
  {"id":"dubai-shokolad","category":"sweets","name":"Дубайский шоколад","short":"Тот самый — только сделан в Казани","description":"Плитка с зелёной начинкой, как у дубайского, только сделана в Казани — на коробке так и написано: Made in Kazan.","weight":null,"price":null,"images":["img/products/dubai-shokolad-1.webp","img/products/dubai-shokolad-2.webp","img/products/dubai-shokolad-3.webp"],"for":["friend","self"],"gift":"Модный шоколад казанского производства"},
  {"id":"echpochmak-desert","category":"sweets","name":"Шоколадный десерт «Өчпочмак»","short":"Треугольник, как настоящий эчпочмак","description":"Шоколадный десерт в форме эчпочмака, в коробке-треугольнике с лентой.","weight":null,"price":null,"images":["img/products/echpochmak-desert-1.webp"],"for":["friend","kid"],"gift":"Эчпочмак, но шоколадный"},
  {"id":"chak-chak-kakao","category":"sweets","name":"Чак-чак с какао","short":"Шоколадный вкус, коробка 300 г","description":"Чак-чак с какао — для тех, кто любит к чаю шоколадное. Коробка 300 г.","weight":"300 г","price":400,"images":[],"for":["friend","kid","self"],"gift":"Чак-чак для сладкоежек"},
  {"id":"fruktovaya-kolbasa","category":"sweets","name":"Фруктовая колбаса","short":"Сладость к чаю","description":"Фруктовая колбаса — сладость к чаю, нарезается кружочками.","weight":"150 г","price":350,"images":[],"for":["friend","kid","self"],"gift":"Необычная сладость к чаю"},
  {"id":"myod","category":"honey","name":"Натуральный деревенский мёд","short":"С собственной пасеки","description":"Мёд с собственной пасеки в стеклянной банке с синей лентой.","weight":"250 мл","price":300,"images":["img/products/myod-1.webp","img/products/myod-2.webp","img/products/myod-3.webp"],"featured":true,"for":["mom","colleague","self"],"gift":"Мёд с пасеки — к чаю всей семьёй"},
  {"id":"urbech","category":"honey","name":"Урбеч","short":"Шесть вкусов, перетёрт на жерновах","description":"Паста из орехов и семян, перетёртая на каменных жерновах. Шесть вкусов: кешью, фундук, арахис, кунжут, абрикос и ассорти.","weight":"265 г","price":390,"variants":[{"label":"Арахис","price":390},{"label":"Кунжут","price":390},{"label":"Абрикос","price":390},{"label":"Фундук","price":400},{"label":"Ассорти","price":450},{"label":"Кешью","price":550}],"variantsWord":"вкусов","images":["img/products/urbech-1.webp","img/products/urbech-2.webp","img/products/urbech-3.webp"],"for":["mom","self"],"gift":"Ореховая паста к утренней каше"},
  {"id":"emiz","category":"drinks","name":"Эликсир «ЭмиЗ»","short":"Безалкогольный, из винограда","description":"Безалкогольный концентрат из винограда в бутылке с бугельной пробкой — так написано на этикетке. В магазине им угощают гостей вместе с чаем. Три объёма.","weight":null,"price":2100,"variants":[{"label":"0,33 л","price":2100},{"label":"0,5 л","price":2300},{"label":"0,75 л","price":2400}],"images":["img/products/emiz-1.webp","img/products/emiz-2.webp","img/products/emiz-3.webp"],"for":["mom","colleague","friend"],"wow":true,"gift":"Им угощают гостей в самом магазине"},
  {"id":"kvas","category":"drinks","name":"Казанский квас","short":"Холодный — из холодильника в зале","description":"Домашний квас в литровых бутылках — берите холодным из холодильника в зале.","weight":"1 л","price":270,"images":["img/products/kvas-1.webp"],"for":["friend","self"],"gift":"Казань на вкус — прямо в дороге"},
  {"id":"limonad-bazr","category":"drinks","name":"Лимонад «BAZR»","short":"В стеклянной бутылке 0,5 л","description":"Лимонад «BAZR» в стеклянной бутылке с бугельной пробкой.","weight":"0,5 л","price":190,"images":["img/products/limonad-bazr-1.webp"],"for":["friend","kid","self"],"gift":"Красивая бутылка — и вкусно"},
  {"id":"tatarskiy-limonad","category":"drinks","name":"Татарский лимонад","short":"Литровая бутылка","description":"Татарский лимонад в литровой бутылке.","weight":"1 л","price":300,"images":[],"for":["friend","kid","self"],"gift":"Холодный лимонад в дорогу"},
  {"id":"kazylyk","category":"meat","name":"Казылык","short":"Татарская вяленая колбаса","description":"Казылык — татарская вяленая колбаса, традиционное угощение праздничного стола. Три веса: 140, 220 и 300 г.","weight":null,"price":750,"variants":[{"label":"140 г","price":750},{"label":"220 г","price":750},{"label":"300 г","price":850}],"images":[],"for":["mom","colleague","friend"],"gift":"Традиционный татарский деликатес"},
  {"id":"sudzhuk","category":"meat","name":"Суджук","short":"Вяленая колбаса","description":"Суджук — вяленая колбаса, 160 г.","weight":"160 г","price":520,"images":[],"for":["colleague","friend","self"],"gift":"К столу и в дорогу"},
  {"id":"sunduk-super-vip","category":"chests","name":"Сундук SUPER VIP","short":"Метровый сундук приданого, под заказ","description":"Большой метровый татарский сундук ручной работы — сундук приданого. Длина 100 см, ширина 50 см, высота 40 см. Только под заказ: без обшивки — от 7 до 14 дней, с внутренней обшивкой (бархат или ткань) — от 14 дней.","weight":"100 × 50 × 40 см","price":19000,"priceNote":"с внутренней обшивкой — 56 000 ₽","images":["img/products/sunduk-super-vip-1.webp","img/products/sunduk-super-vip-2.webp","img/products/sunduk-super-vip-3.webp","img/products/sunduk-super-vip-4.webp"],"featured":true,"for":["mom","friend"],"wow":true,"gift":"Сундук приданого — на никах"},
  {"id":"sunduk-premium","category":"chests","name":"Сундук PREMIUM","short":"Большой сундук ручной работы","description":"Большой татарский сундук ручной работы: длина 75 см, ширина 40 см, высота 38 см.","weight":"75 × 40 × 38 см","price":16000,"images":["img/products/sunduk-premium-1.webp"],"for":["mom","friend"],"wow":true,"gift":"Большой сундук ручной работы"},
  {"id":"sunduk-vip","category":"chests","name":"Сундук VIP","short":"Внутрь помещаются гостинцы","description":"Татарский сундук ручной работы 36 × 27 × 20 см. Внутрь помещаются гостинцы — можно собрать подарок с чаем, мёдом и сладостями.","weight":"36 × 27 × 20 см","price":9000,"priceNote":"с внутренней обшивкой — 15 000 ₽","images":["img/products/sunduk-vip-1.webp","img/products/sunduk-vip-2.webp","img/products/sunduk-vip-3.webp","img/products/sunduk-vip-4.webp"],"for":["mom","colleague","friend"],"wow":true,"gift":"Сундук, в который соберём гостинцы"},
  {"id":"sunduk-hanskiy","category":"chests","name":"Ханский сундук","short":"Внутрь помещаются гостинцы","description":"Татарский сундук ручной работы 30 × 20 × 17 см. Внутрь помещаются гостинцы — можно собрать подарок.","weight":"30 × 20 × 17 см","price":5000,"priceNote":"с внутренней обшивкой — 11 000 ₽","images":["img/products/sunduk-hanskiy-1.webp","img/products/sunduk-hanskiy-2.webp","img/products/sunduk-hanskiy-3.webp","img/products/sunduk-hanskiy-4.webp"],"for":["mom","colleague"],"wow":true,"gift":"Сундук с гостинцами внутри"},
  {"id":"sunduk-syuyumbike","category":"chests","name":"Сундук «Сөембикә»","short":"Внутрь помещаются гостинцы","description":"Татарский сундук ручной работы 25 × 14 × 12 см. Внутрь помещаются гостинцы — можно собрать небольшой подарок.","weight":"25 × 14 × 12 см","price":4000,"priceNote":"с внутренней обшивкой — 10 000 ₽","images":["img/products/sunduk-syuyumbike-1.webp","img/products/sunduk-syuyumbike-2.webp","img/products/sunduk-syuyumbike-3.webp","img/products/sunduk-syuyumbike-4.webp"],"for":["mom","colleague","friend"],"wow":true,"gift":"Небольшой сундук для гостинцев"},
  {"id":"sunduk-suvenirny","category":"chests","name":"Сувенирный сундук","short":"Подарок сам по себе","description":"Маленький татарский сундук ручной работы 20 × 10 × 8 см. Это подарок сам по себе — гостинцы в него уже не помещаются.","weight":"20 × 10 × 8 см","price":3000,"priceNote":"с внутренней обшивкой — 9 500 ₽","images":["img/products/sunduk-suvenirny-1.webp","img/products/sunduk-suvenirny-2.webp","img/products/sunduk-suvenirny-3.webp"],"for":["colleague","friend","kid"],"wow":true,"gift":"Маленький сундук на память о Казани"},
  {"id":"novogodniy-boks","category":"gifts","name":"Новогодний бокс с наполнением","short":"Чай, мёд и пряники в деревянной коробке","description":"Новогодний подарок в деревянной коробке: душистый травяной чай, натуральный деревенский мёд и имбирные пряники. Наполнение уточняйте при заказе.","weight":null,"price":1290,"images":["img/products/novogodniy-boks-1.webp","img/products/novogodniy-boks-2.webp"],"featured":true,"for":["mom","colleague","friend","kid"],"wow":true,"gift":"Готовый новогодний подарок"},
  {"id":"keramika","category":"gifts","name":"Подарочный набор «Керамика»","short":"Сервиз в татарском стиле ручной работы","description":"Сервиз в татарском стиле: чайник и чашки с расписными тюльпанами. Каждую деталь мастер расписывает вручную.","weight":null,"price":7500,"images":["img/products/keramika-1.webp","img/products/keramika-2.webp"],"for":["mom","friend"],"wow":true,"gift":"Сервиз, который останется в семье"},
  {"id":"nabor-milli","category":"gifts","name":"Подарочный набор «Милли»","short":"В цветах флага Татарстана — наполнение на выбор","description":"Подарочный набор «Милли» — воплощение любви к Республике Татарстан. Дизайн выполнен в цветах триколора флага республики. В бокс можно положить чай, травяные сборы, мёд, сбитень, пасты и национальные сладости — получится подарок, отражающий богатство татарской гастрономической культуры. Отлично подойдёт и как корпоративный подарок.","weight":null,"price":2100,"priceFrom":true,"priceNote":"до 3 500 ₽ — зависит от наполнения","images":["img/products/nabor-milli-1.webp","img/products/nabor-milli-2.webp","img/products/nabor-milli-3.webp","img/products/nabor-milli-4.webp","img/products/nabor-milli-5.webp"],"for":["mom","colleague","kid","self"],"wow":true,"gift":"Набор в цветах флага Татарстана"},
  {"id":"sunduk-napolnenie","category":"gifts","name":"Татарский сундук с наполнением","short":"Сундук, а внутри — гостинцы","description":"Белый сундук с золотой чеканкой, а внутри — чай, мёд, сладости и сувенир.","weight":"6 кг","price":6500,"images":["img/products/sunduk-napolnenie-1.webp"],"for":["colleague","friend","kid","self"],"wow":true,"gift":"Сразу и сундук, и всё к чаю"},
  {"id":"tatarskiy-domik","category":"souvenirs","name":"Татарский домик","short":"Ночник или копилка — ручная работа","description":"Татарские домики ручной работы с резными наличниками. Домик-ночник даёт мягкий свет, домик-копилка — для монет и мечт. Есть маленькие домики и мини-копилки.","weight":null,"price":400,"variants":[{"label":"Мини","price":400},{"label":"Мини-копилка","price":700},{"label":"Копилка","price":2500},{"label":"Ночник","price":3000}],"images":["img/products/tatarskiy-domik-1.webp","img/products/tatarskiy-domik-2.webp","img/products/tatarskiy-domik-3.webp"],"featured":true,"for":["mom","friend","kid"],"gift":"Домик-ночник — уют на всю зиму"},
  {"id":"kotik","category":"souvenirs","name":"Мягкая игрушка «Мяу»","short":"Котик с нашивкой «Котик из Казани»","description":"Серый плюшевый кот с круглой нашивкой «Котик из Казани».","weight":null,"price":600,"images":["img/products/kotik-1.webp","img/products/kotik-2.webp"],"for":["kid"],"gift":"Мягкий друг «из Казани»"},
  {"id":"kotik-brelok","category":"souvenirs","name":"Брелок «Котик»","short":"Держит эчпочмак — как положено","description":"Брелок-котик, который обнимает эчпочмак. Есть чёрный, бежевый и рыжий.","weight":null,"price":500,"images":["img/products/kotik-brelok-1.webp","img/products/kotik-brelok-2.webp","img/products/kotik-brelok-3.webp"],"for":["colleague","friend","kid"],"gift":"На ключи или рюкзак"},
  {"id":"tarelka","category":"souvenirs","name":"Сувенирная тарелка","short":"Кремль, Кул Шариф, старые улицы","description":"Сувенирная тарелка с видами Казани — цветная или в сепии. Большая и маленькая.","weight":null,"price":500,"variants":[{"label":"Маленькая","price":500},{"label":"Большая","price":800}],"images":["img/products/tarelka-1.webp","img/products/tarelka-2.webp","img/products/tarelka-3.webp"],"for":["mom","colleague"],"gift":"Казань на стене кухни"},
  {"id":"magnit","category":"souvenirs","name":"Магнит из Казани","short":"Большой и маленький","description":"Магнит на память о Казани — большой и маленький. На полке есть вышитые вручную — с тюльпаном и татарским узором.","weight":null,"price":250,"variants":[{"label":"Маленький","price":250},{"label":"Большой","price":300}],"images":["img/products/magnit-1.webp","img/products/magnit-2.webp","img/products/magnit-3.webp"],"for":["mom","colleague","friend"],"gift":"Маленький, но на память"},
  {"id":"shoper","category":"souvenirs","name":"Сумка-шопер с афоризмами","short":"«Татары на 80% состоят из чая»","description":"Холщовая сумка с надписями: «Татары на 80% состоят из чая», «Татары могут не поесть, а чай попьют обязательно!» и другими.","weight":null,"price":700,"images":["img/products/shoper-1.webp","img/products/shoper-2.webp","img/products/shoper-3.webp","img/products/shoper-4.webp"],"for":["friend","self"],"gift":"Смешно — и каждый день с собой"},
  {"id":"bannaya-shapka","category":"souvenirs","name":"Банная шапка «Җиңел пар белән!»","short":"«С лёгким паром!» по-татарски","description":"Войлочная шапка для бани с вышитым тюльпаном и надписью «Җиңел пар белән!» — «С лёгким паром!».","weight":null,"price":500,"images":["img/products/bannaya-shapka-1.webp"],"for":["friend","self"],"gift":"Для тех, кто любит баню"},
  {"id":"tatarskoe-zerkalo","category":"souvenirs","name":"Татарское зеркало","short":"Зеркало в татарском стиле","description":"Зеркало в татарском стиле.","weight":null,"price":2200,"images":[],"for":["mom","friend"],"wow":true,"gift":"Красивая вещь для дома"},
  {"id":"igrushka-treugolnik","category":"souvenirs","name":"Мягкая игрушка «Треугольник»","short":"Мягкий татарский треугольник","description":"Мягкая игрушка-треугольник.","weight":null,"price":1200,"images":[],"for":["friend","kid"],"gift":"Треугольник, который можно обнять"},
  {"id":"brelok-treugolnik","category":"souvenirs","name":"Брелок «Треугольник»","short":"На ключи или рюкзак","description":"Брелок-треугольник на ключи или рюкзак.","weight":null,"price":250,"images":[],"for":["colleague","friend","kid"],"gift":"Маленький сувенир для всех"},
  {"id":"dzhutovoe-mylo","category":"souvenirs","name":"Джутовое мыло","short":"Мыло в джутовом мешочке","description":"Мыло в джутовом мешочке.","weight":null,"price":400,"images":[],"for":["mom","colleague","friend"],"gift":"Приятная мелочь в подарок"},
];

window.SITE = {
    "phone": "+7 (962) 552-71-98",
    "wa": "79625527198",
    "maxLink": "https://max.ru/u/f9LHodD0cOIKUvjd7cvY-jWt1MK2R9RXixmPrLS16L-vmaucLIfczNHrqEA",
    "mapOid": "136296826032",
    "mapTitle": "Дом татарской продукции, ул. Мартына Межлаука, 6",
    "tag": "Дом татарской продукции · Казань",
    "hours": {
        "0": [
            600,
            1080
        ],
        "1": [
            540,
            1140
        ],
        "2": [
            540,
            1140
        ],
        "3": [
            540,
            1140
        ],
        "4": [
            540,
            1140
        ],
        "5": [
            540,
            1140
        ],
        "6": [
            540,
            1140
        ]
    },
    "zones": [
        {
            "cat": "tea",
            "title": "Чай и травы",
            "text": "Стеллажи слева: «Чай Богатых Татар», прессованный казанский, синий чай, сбитень."
        },
        {
            "cat": "sweets",
            "title": "Чак-чак и сладости",
            "text": "Прилавок в центре — горы свежего чак-чака. Здесь же и дают попробовать."
        },
        {
            "cat": "drinks",
            "title": "Квас и напитки",
            "text": "Холодильник справа: казанский домашний квас — берите холодным."
        },
        {
            "cat": "souvenirs",
            "title": "Сувениры",
            "text": "Котики с эчпочмаком, вышитые магниты, тарелки и шоперы."
        },
        {
            "cat": "chests",
            "title": "Сундуки",
            "text": "Внизу у стены — сундуки ручной чеканки, золотые и зелёные."
        }
    ],
    "shots": [
        [
            "img/hall/hall-counter.webp",
            "Прилавок с чак-чаком, за ним голубое полотно с орнаментом"
        ],
        [
            "img/hall/hall-shelf.webp",
            "Стеллаж: игрушки, чай, мёд, урбеч и шоперы"
        ],
        [
            "img/hall/hall-shelf-2.webp",
            "Второй стеллаж с чаем и сувенирами"
        ],
        [
            "img/hall/hall-evening.webp",
            "Зал вечером: гирлянда на окне и полотна у стены"
        ],
        [
            "img/polotna/hero-polotno.webp",
            "Голубое полотно с орнаментом — висит у стены в зале"
        ]
    ],
    "strip": [
        "chak-chak",
        "chay-bogatyh-tatar",
        "kazanskiy-chay",
        "sbiten",
        "myod",
        "urbech",
        "blue-tea",
        "shcherbet",
        "chay-milli",
        "findi",
        "pryaniki",
        "kotik-brelok",
        "magnit",
        "tarelka"
    ],
    "kinds": [
        {
            "name": "VIP",
            "clip": "vip",
            "photo": "",
            "label": "Сундук VIP, 36 × 27 × 20 см, открывается — внутри дерево, без обшивки"
        },
        {
            "name": "Ханский",
            "clip": "hanskiy",
            "photo": "",
            "label": "Ханский сундук, 30 × 20 × 17 см, открывается — без обшивки"
        },
        {
            "name": "Сөембикә",
            "clip": "gold",
            "photo": "",
            "label": "Сундук «Сөембикә», 25 × 14 × 12 см, открывается — без обшивки"
        },
        {
            "name": "набор «Милли»",
            "clip": "photo",
            "photo": "img/products/large/nabor-milli-1.webp",
            "label": "Подарочный набор «Милли» в цветах флага Татарстана"
        }
    ],
    "chest": {
        "open": "Открыть сундук",
        "close": "Закрыть сундук",
        "empty": "В сундуке пока пусто"
    },
    "who": {
        "mom": "маме или бабушке",
        "colleague": "коллеге",
        "friend": "другу",
        "kid": "ребёнку",
        "self": "себе"
    },
    "budget": {
        "low": "до 500 ₽",
        "mid": "500–1 500 ₽",
        "high": "хочу удивить"
    },
    "limits": [
        500,
        1500
    ]
};
