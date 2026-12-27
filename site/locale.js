(() => {
  'use strict';

  const russian = {
    "Check": "Уточнить",
    "Asscher": "Ашер", "Princess": "Принцесса", "Heart": "Сердце",
    "Emerald & Round": "Изумрудная и круглая", "Pear & Round": "Груша и круглая",
    "Baguette & Round": "Багет и круглая",
    "Bespoke order": "Индивидуальный заказ",
    "No charge or shipment. Your bag is unchanged.": "Списания и отправки товара нет. Товары остались в корзине.",
    "On success, your order, contact details and address will be sent to the seller via Telegram. Use sample data only.": "После успешной симуляции продавец получит состав заказа, контакты и адрес в Telegram. Используйте только тестовые данные.",
    "Sending test order to Telegram…": "Отправляем тестовый заказ в Telegram…",
    "Telegram accepted the notification.": "Telegram принял уведомление.",
    "Delivery to Telegram could not be confirmed. Save your order summary.": "Не удалось подтвердить отправку в Telegram. Сохраните сводку заказа.",
    "Test checkout": "Тестовый заказ",
    "Use sample details. No payment or shipment will be made.": "Используйте тестовые данные. Деньги не спишутся, украшения не будут отправлены.",
    "Fill in sample details": "Заполнить тестовыми данными",
    "Test payment": "Тестовая оплата",
    "Payment result": "Результат оплаты",
    "Approved": "Успешная оплата",
    "Declined": "Отказ в оплате",
    "Simulate payment": "Провести тестовую оплату",
    "Test payment declined. Choose Approved and try again.": "Тестовая оплата отклонена. Выберите «Успешная оплата» и повторите попытку.",
    "Test order confirmed": "Тестовый заказ оформлен",
    "Test order number": "Номер тестового заказа",
    "No charge or shipment. This order was created only in your browser. Your bag is unchanged.": "Списания и отправки нет. Заказ создан только в вашем браузере. Товары остались в корзине.",
    "Download test receipt": "Скачать сводку заказа",
    "Test only. No card details required.": "Симуляция без списания. Данные карты не нужны.",
    "Test receipt": "Сводка тестового заказа",
    "Czechia": "Чехия",
    "Prague": "Прага",
    "Test Customer": "Тестовый покупатель",
    "No money was charged.": "Деньги не списаны.",
    "Contact details": "Контактные данные",
    "Full name": "Имя и фамилия",
    "Phone with country code": "Телефон с кодом страны",
    "Shipping address": "Адрес доставки",
    "Country or region": "Страна или регион",
    "City": "Город",
    "Street, house and apartment": "Улица, дом и квартира",
    "State or province (optional)": "Область или штат (необязательно)",
    "Postal code (if applicable)": "Почтовый индекс (если есть)",
    "Delivery method": "Способ доставки",
    "Standard delivery": "Стандартная доставка",
    "Worldwide within two weeks. Free on orders of \u20ac2,000 or more.": "По всему миру до двух недель. Бесплатно при заказе от 2 000 €.",
    "Express delivery": "Экспресс-доставка",
    "Timing and cost by arrangement.": "Срок и стоимость по согласованию.",
    "Review order": "Проверить заказ",
    "Order review": "Проверка заказа",
    "Edit details": "Изменить данные",
    "Enter a valid phone number.": "Введите корректный номер телефона.",
    "Please fill in this field.": "Заполните это поле.",
    "Items subtotal": "Стоимость украшений",
    "Delivery is not included in this amount.": "Доставка в эту сумму не включена.",
    "Open Telegram": "Открыть Telegram",
    "Share via another app": "Поделиться через другое приложение",
    "Copy the message and paste it into your preferred app.": "Скопируйте сообщение и вставьте его в нужное приложение.",
    "Ask an advisor": "Задать вопрос консультанту",
    "Hello! I have a question about this piece.": "Здравствуйте! У меня вопрос об украшении.",
    "Your question": "Ваш вопрос",
    "Is this piece in stock?": "Есть ли это украшение в наличии?",
    "The message includes the piece, selected options and a link.": "К вопросу добавятся название украшения, выбранные параметры и ссылка.",
    "Copy message": "Скопировать сообщение",
    "Message copied": "Сообщение скопировано",
    "Select and copy the message below.": "Выделите и скопируйте сообщение ниже.",
    "Worldwide delivery": "Доставка по всему миру",
    "Delivery takes up to two weeks and is free on orders of €2,000 or more. Express delivery is also available.": "Срок доставки — до двух недель. При заказе от 2 000 € доставка бесплатна. Также доступна экспресс-доставка.",
    "Warranty": "Гарантия",
    "1 year": "1 год",
    "Watch the film": "Смотреть фильм",
    "Replay the film": "Смотреть снова",
    "Pause the film": "Приостановить фильм",
    "Resume the film": "Продолжить фильм",
    "It began with a letter.": "Всё началось с письма.",
    "The gift was a surprise.": "Подарок оказался неожиданным.",
    "A woman writes a letter with an ink pen by candlelight. A velvet box opens to reveal the Cognac Oval. The film shows the whole ring and the setting before the stone catches the light on the hand.": "Женщина пишет письмо чернильным пером при свече. В бархатном футляре открывается кольцо Cognac Oval. Сначала кольцо показано целиком, затем видна оправа, а в финале камень ловит свет на руке.",
    "From Candlelight to Daylight": "От света свечи к дневному свету",
    "Illustrated reconstruction of an eighteenth-century jeweller’s bench": "Иллюстрация. Реконструкция рабочего стола ювелира XVIII века",
    "The way a diamond catches the light has occupied cutters and jewellers for centuries. Three chapters follow that question from seventeenth-century Europe to the Cognac Oval.": "Уже несколько столетий огранщики и ювелиры ищут способы раскрыть свет в бриллианте. Три главы ведут от европейских мастерских XVII века к кольцу Cognac Oval.",
    "17th century · By candlelight": "XVII век · При свете свечей",
    "A rose-cut diamond has triangular facets rising above a flat base. In the candlelit rooms of seventeenth-century Europe, each small movement shifted the reflections across those facets. By the end of the century, cutters were developing early brilliant cuts with more facets.": "В огранке «роза» над плоским основанием сходятся треугольные грани. В комнатах Европы XVII века, освещённых свечами, при каждом движении блики переходили с грани на грань. К концу столетия мастера начали создавать ранние бриллиантовые огранки с бо́льшим числом граней.",
    "History of jewellery at the V&A": "История украшений в музее Виктории и Альберта",
    "18th century · From stone to setting": "XVIII век · Камень и оправа",
    "Cut and setting worked together. An English brooch from around 1790 pairs a rose-cut diamond with smaller stones, each set in silver on a rose-gold base. Its leaves show how many separate points of light a jeweller could arrange in one piece.": "Огранка и оправа работали вместе. В английской броши около 1790 года бриллиант огранки «роза» окружён мелкими камнями. Каждый закреплён в серебре на основе из розового золота. На листьях броши видно, как ювелир собрал десятки отдельных бликов в одном украшении.",
    "See the brooch at Museums Victoria": "Посмотреть брошь в коллекции Museums Victoria",
    "Today · The Cognac Oval": "Сегодня · Cognac Oval",
    "Two pale baguettes bring out the warmth of the oval between them. The claws curl around the edge of the stone, and the rose-gold band catches a different light when the hand moves across the fabric. In the film, that change is what brings the gift into view.": "Два светлых багета оттеняют тёплый овал между ними. Лапки охватывают край камня, а когда рука скользит по ткани, по шинке из розового золота проходит блик. В фильме именно в этот момент мы видим подарок целиком.",
    "Back to the film": "Вернуться к фильму",
    "The Cognac Oval on a hand resting on sunlit fabric": "Кольцо Cognac Oval на руке модели в солнечном свете",
    "Cognac in Daylight": "Коньячный бриллиант при дневном свете",
    "As the hand glides over the fabric, the oval shifts from deep brown to amber. Two tapered baguettes frame the centre stone, and rose gold carries its warmth into the band.": "Рука скользит по ткани, и тёмно-коричневый овал отливает янтарным. Два сужающихся багета обрамляют центральный камень, а розовое золото подхватывает его тёплый оттенок.",
    "Diamond certificates": "Сертификаты бриллиантов",
    "No lab report is published for this piece.": "Для этого украшения заключение лаборатории не опубликовано.",
    "Report numbers": "Номера заключений",
    "A laboratory report describes the diamond examined. It may list carat weight, colour, clarity and cut.": "В заключении лаборатория описывает исследованный бриллиант. В нём могут быть указаны масса в каратах, цвет, чистота и огранка.",
    "What to check": "Что сверить",
    "Compare the report with the centre stone\u2019s origin, shape and weight.": "Сверьте с заключением происхождение, форму и массу центрального камня.",
    "For a report on one stud, use the weight of one diamond. Check each stone separately.": "Если заключение выдано на один бриллиант, сверяйте массу каждого камня отдельно.",
    "The listed weight is an average. For an individual report, check the exact weight of the stone it covers.": "В карточке указана средняя масса камня. Для сверки с индивидуальным заключением нужна точная масса конкретного бриллианта.",
    "The listed weight covers several diamonds. Check whether the report covers one stone or the whole piece.": "В карточке указана общая масса нескольких бриллиантов. Уточните, на что выдано заключение — на один камень или на всё украшение.",
    "If you have a report, enter its number on the issuing laboratory\u2019s website.": "Если у вас есть заключение, введите его номер на сайте выдавшей его лаборатории.",
    "Check a {lab} report (opens in a new tab)": "Проверить заключение {lab} (откроется в новой вкладке)",
    "Catalogue weight": "Масса по каталогу",
    "Silver": "Серебро 925 пробы",
    "14k Rose Gold": "Розовое золото 585 пробы",
    "14k White Gold": "Белое золото 585 пробы",
    "14k Yellow Gold": "Жёлтое золото 585 пробы",
    "Choose metal": "Выберите металл",
    "Diamond color": "Цвет бриллианта",
    "Clarity": "Чистота",
    "Light Cognac": "Светло-коньячный",
    "Deep Cognac": "Тёмно-коньячный",
    "Light Yellow": "Светло-жёлтый",
    "Intense Yellow": "Ярко-жёлтый",
    "Light Pink": "Светло-розовый",
    "Intense Pink": "Ярко-розовый",
    "The photo shows the original diamond shade.": "На фото исходный оттенок камня.",
    "Color & clarity": "Цвет и чистота",
    "Demo prices and grades. Metal colours are approximate.": "Цены и характеристики бриллиантов демонстрационные. Оттенки металлов на фото показаны приблизительно.",
    "Demo prices and diamond grades": "Цены и характеристики бриллиантов демонстрационные",
    "Preview unavailable. Original {metal} setting shown.": "Предпросмотр недоступен. На фото исходная оправа — {metal}.",
    "No pieces match the current filters in {metal}.": "С текущими фильтрами изделий из выбранного металла ({metal}) нет.",
    "Show all metals": "Показать все металлы",
    "Compare": "Сравнить",
    "Compare {name}": "Сравнить: {name}",
    "Compare pieces": "Сравнить украшения",
    "Selected for comparison": "Выбрано",
    "Choose one more piece to compare": "Выберите ещё одно украшение для сравнения",
    "Two pieces selected": "Выбрано два украшения",
    "Carat weight": "Вес в каратах",
    "Size": "Размер",
    "Price": "Цена",
    "mm": "мм",
    "18k Rose Gold": "Розовое золото 750 пробы",
    "18k White Gold": "Белое золото 750 пробы",
    "18k Yellow Gold": "Жёлтое золото 750 пробы",
    "360° view of the Cognac Oval": "Коньячный овал, обзор на 360°",
    "5.00 ct emerald-cut diamond · White gold": "Бриллиант изумрудной огранки 5,00 кар. · Белое золото",
    "5.00 ct round brilliant (concept) · White gold": "Круглый бриллиант 5,00 кар. (концепт) · Белое золото",
    "Pause photos": "Приостановить показ",
    "Play photos": "Возобновить показ",
    "View Ring Photos": "Смотреть фото колец",
    "Zoom ring photo": "Увеличить фото кольца",
    "5.02 ct oval diamond · 18k rose gold": "Овальный бриллиант 5,02 кар. · Розовое золото 750 пробы",
    "5.04 ct cushion-cut diamond · Yellow gold": "Бриллиант огранки «кушон» 5,04 кар. · Жёлтое золото",
    "A Guide to Diamond Cuts": "Гид по огранкам бриллиантов",
    "A band of round stones glints in small flashes, while step-cut diamonds give the row a more defined outline. Compare a full circle of diamonds with a half-eternity band, which has a smooth section beneath the finger.": "Дорожка круглых камней даёт мелкие блики, а ступенчатые огранки подчёркивают контур ряда. Сравните сплошной круг бриллиантов с половинной дорожкой, у которой под пальцем остаётся гладкий участок.",
    "A cognac oval and an emerald-cut solitaire ask for different settings. The oval in our collection is framed by tapered baguettes, with rose gold picking up the warm colour of the centre stone. A slender platinum band lets the straight edges and clipped corners of the emerald cut stand out.": "Для коньячного овала и солитера изумрудной огранки нужны разные закрепки. В нашей коллекции овал обрамлён сужающимися багетами, а розовое золото подчёркивает тёплый цвет центрального камня. Тонкая платиновая шинка выделяет прямые грани и срезанные углы изумрудной огранки.",
    "A cognac oval diamond and two tapered baguettes in a rose gold ring worn on the hand": "Кольцо из розового золота с овальным коньячным бриллиантом и двумя сужающимися багетами на руке",
    "A cut determines the outline of a diamond and the pattern of light you see as you turn it.": "От огранки зависят контур бриллианта и рисунок бликов при повороте камня.",
    "A diamond tennis bracelet curves around a wrist against folds of copper-coloured silk": "Теннисный браслет огибает запястье на фоне шёлка медного оттенка",
    "A blonde model wears a diamond tennis bracelet": "Блондинка с бриллиантовым теннисным браслетом",
    "Close-up of the same tennis bracelet beside a taupe cuff": "Тот же теннисный браслет у серо-коричневого манжета крупным планом",
    "A model holds her bejewelled wrist beside her face": "Модель держит запястье с теннисным браслетом у лица",
    "Close-up of alternating emerald and round diamonds beside a silk cuff": "Чередование изумрудной и круглой огранок у шёлкового манжета крупным планом",
    "A model rests her chin above her diamond tennis bracelet": "Модель с теннисным браслетом опирается подбородком на руку",
    "Close-up of the platinum tennis bracelet against a dark sleeve": "Платиновый теннисный браслет на запястье с тёмным рукавом крупным планом",
    "Bracelet photos": "Фотографии браслета",
    "Show bracelet photo {number}": "Показать фото браслета {number}",
    "A diamond tennis bracelet worn at the wrist": "Теннисный браслет с бриллиантами на запястье",
    "A few ways to compare how a piece will look, fit and move when you wear it.": "Как оценить масштаб, посадку и движение украшения по фотографиям.",
    "A four-prong emerald-cut diamond solitaire with a plain platinum band": "Солитер изумрудной огранки в четырёх лапках на гладкой платиновой шинке",
    "A full-eternity band carries stones all the way around. A half-eternity band leaves a stretch of smooth metal underneath the finger.": "В кольце с полной дорожкой камни идут по всей окружности. У кольца с половинной дорожкой снизу остаётся гладкий участок металла.",
    "A jeweller holding a ring and positioning a diamond in its setting": "Ювелир держит кольцо и устанавливает бриллиант в закрепку",
    "A jeweller positioning a stone by hand": "Ювелир вручную устанавливает камень",
    "A jeweller setting a diamond by hand": "Ювелир вручную закрепляет бриллиант",
    "A line of individually set diamonds that curves with the wrist. Round stones flicker as the links move, while emerald cuts catch the light in longer flashes.": "Каждый бриллиант закреплён в отдельном звене, поэтому браслет повторяет изгиб запястья. При движении круглые камни вспыхивают мелкими бликами, а изумрудная огранка даёт более длинные отражения.",
    "A marquise solitaire, a rivière of round diamonds and fine gold hoops with pavé at the front. Look for the different ways the new pieces hold and reflect the light.": "Солитер огранки «маркиз», колье-ривьера с круглыми бриллиантами и тонкие золотые серьги-кольца с паве. Посмотрите, как свет отражается в новых украшениях.",
    "A pair of emerald-cut diamond studs in four-prong platinum baskets": "Пара пусетов с бриллиантами изумрудной огранки в платиновых закрепках с четырьмя лапками",
    "A pink radiant-cut ring worn on a hand": "Кольцо с розовым бриллиантом огранки «радиант» на руке",
    "A round brilliant and an emerald-cut diamond": "Круглый бриллиант и бриллиант изумрудной огранки",
    "A round diamond in a gold bezel, close-fitting pavé hoops and an open cuff with a diamond at each end. See how each design sits when worn.": "Круглый бриллиант в золотом ободке, миниатюрные серьги-кольца с паве и открытый браслет с бриллиантами на концах. Посмотрите, как каждое украшение сидит на модели.",
    "A round diamond stud worn on the ear, shown in profile": "Пусет с круглым бриллиантом на ухе, вид в профиль",
    "A slender platinum band lets the emerald-cut solitaire stand out.": "Тонкая платиновая шинка подчёркивает форму солитера изумрудной огранки.",
    "A solitaire pendant brings the eye to a single point. Spaced diamonds move the light along the chain, and a rivière carries it in a continuous line. Compare the lengths at the neckline before deciding where you want the stones to sit.": "Подвеска-солитер собирает внимание в одной точке. Отдельные бриллианты распределяют блики вдоль цепочки, а ривьера соединяет их в сплошную линию. Сравните длины у выреза, чтобы понять, где должны лежать камни.",
    "A woman writes a letter with a dip pen by candlelight": "Женщина пишет письмо пером при свече",
    "About": "О бренде",
    "About {brand}": "О бренде {brand}",
    "Add & Check Out": "В корзину и к оплате",
    "Add to Bag": "В корзину",
    "All": "Все",
    "All Jewellery": "Все украшения",
    "Alternating emerald-cut and round diamond tennis bracelet on grey-blue silk": "Теннисный браслет с круглыми и изумрудными огранками на серо-голубом шёлке",
    "Alternating round and emerald cuts follow the curve of the wrist.": "Круглые бриллианты и камни изумрудной огранки повторяют изгиб запястья.",
    "An alternating diamond tennis bracelet worn on the wrist": "Теннисный браслет с чередующимися огранками на запястье",
    "An oval draws the eye along the hand. A radiant cut has a more angular outline, with clipped corners and a pattern of small, quick flashes.": "Овал зрительно удлиняет линию пальца. У радианта более угловатый контур со срезанными углами и россыпь мелких, быстрых бликов.",
    "Atelier": "Ателье",
    "Back to Bag": "Назад в корзину",
    "Bag": "Корзина",
    "Bag, {count}": "Корзина, {count}",
    "Baguette": "Багет",
    "Before you choose": "Перед выбором",
    "Blue Round": "Голубой бриллиант",
    "Both are part of the collection, and the origin of each diamond is listed alongside its cut, carat weight and metal. You can compare pieces by origin or start with a shape you like and look at the different settings around it. The studio views make it easier to see the details that distinguish one piece from another.": "В коллекции есть оба вида бриллиантов. Происхождение указано в карточке рядом с огранкой, весом и металлом. Сравните изделия по происхождению или выберите любимую форму и посмотрите, какие закрепки её обрамляют. Детали удобнее рассмотреть на студийных снимках.",
    "Breadcrumb": "Навигационная цепочка",
    "Browse by collection": "Поиск по категориям",
    "Browse the current collection.": "Посмотрите, какие украшения есть в коллекции.",
    "Browse {title}": "Листать «{title}»",
    "Campaign controls": "Управление слайдами",
    "Care & Storage": "Уход и хранение",
    "Category": "Категория",
    "Choose a length": "Выберите длину",
    "Choose a size": "Выберите размер",
    "Clear search": "Очистить поиск",
    "Clear search and filters": "Очистить поиск и фильтры",
    "Close": "Закрыть",
    "Close menu": "Закрыть меню",
    "Close view of rose-gold claws and a tapered baguette beside an oval cognac diamond": "Крупный план лапок из розового золота и сужающегося багета рядом с коньячным овалом",
    "Close-up of yellow diamond rings and loose diamonds on a warm ivory surface": "Кольца с жёлтыми бриллиантами и россыпь камней на светлом фоне",
    "Cognac": "Коньячный",
    "Cognac Diamonds": "Коньячные бриллианты",
    "Cognac Oval Diamond Ring": "Кольцо с овальным коньячным бриллиантом",
    "Cognac oval diamond with tapered baguettes in rose gold": "Овальный коньячный бриллиант и сужающиеся багеты в розовом золоте",
    "Cognac, fancy yellow and pink diamonds each read differently against their setting. Look at where the colour is strongest across the face of the stone and how the surrounding metal frames it.": "Коньячные, насыщенно-жёлтые и розовые бриллианты по-разному смотрятся в оправе. Обратите внимание, где оттенок проявляется ярче всего и как его подчёркивает металл.",
    "Color": "Цвет",
    "Colored Diamonds": "Цветные бриллианты",
    "Colorless": "Бесцветный",
    "Colorless Emerald": "Бесцветный бриллиант",
    "Compare Diamond Cuts": "Сравнить огранки",
    "Compare the bands": "Сравнить кольца",
    "Compare the warmth of a cognac oval with the clean lines of a platinum solitaire, or see how alternating cuts change the rhythm of a tennis bracelet.": "Сравните тёплый оттенок коньячного овала с чёткими линиями платинового солитера или посмотрите, как чередование огранок меняет рисунок теннисного браслета.",
    "Complete Demo Payment": "Подтвердить демо-оплату",
    "Continue Shopping": "Продолжить покупки",
    "Cushion": "Кушон",
    "Cushion-cut diamond · Yellow gold": "Огранка «кушон» · Жёлтое золото",
    "Cut": "Огранка",
    "Decrease quantity": "Уменьшить количество",
    "Demo checkout. No card details are needed and no money will be charged.": "Это демо-оплата. Данные карты не нужны, деньги не спишутся.",
    "Demo enquiry. Your details stay in this browser.": "Это пробный запрос. Введённые данные останутся в браузере.",
    "Demo payment complete": "Демо-оплата завершена",
    "Demo total": "Сумма демо-оплаты",
    "Diamond Bracelets": "Браслеты с бриллиантами",
    "Diamond Jewellery": "Украшения с бриллиантами",
    "Diamond Origin": "Происхождение",
    "Diamond Rings": "Кольца с бриллиантами",
    "Diamond Studs": "Пусеты с бриллиантами",
    "Diamond eternity band with its interior visible": "Кольцо с бриллиантовой дорожкой, видна внутренняя сторона",
    "Diamonds": "Бриллианты",
    "Drag to rotate": "Перетащите, чтобы повернуть",
    "Drag to turn": "Перетащите, чтобы повернуть",
    "Each pair has two matched two-carat diamonds. With the weight held constant, you can compare the soft corners of a cushion, the longer line of an oval, and the different reflections of round and emerald cuts.": "В каждой паре два подобранных бриллианта весом по два карата. При одинаковом весе удобно сравнить мягкие углы кушона, вытянутый овал и разный характер бликов круглой и изумрудной огранок.",
    "Each stone sits in its own link, so a tennis bracelet follows the shape of the wrist. Choose the even sparkle of round diamonds, the broader reflections of step cuts, or the alternating rhythm of both.": "Каждый камень закреплён в отдельном звене, поэтому теннисный браслет повторяет форму запястья. Сравните ровное мерцание круглых бриллиантов, широкие отражения ступенчатых огранок и их чередование.",
    "Email": "Электронная почта",
    "Emerald": "Изумрудная",
    "Emerald & Round": "Изумрудная и круглая",
    "Emerald Cut": "Изумрудная огранка",
    "Emerald diamond solitaire at a three-quarter angle": "Солитер изумрудной огранки в ракурсе три четверти",
    "Emerald-cut diamond · White gold": "Изумрудная огранка · Белое золото",
    "Enquire": "Запросить цену",
    "Eternity Bands": "Кольца с бриллиантовой дорожкой",
    "Every piece has a studio photograph and a worn view. Look closely at the prongs and the shape of the band, then see how the ring sits on a finger. Compare two chain lengths against a neckline, or look at how a close-fitting hoop and a short drop frame the ear. We want you to be able to picture the piece on yourself before you choose it.": "У каждого изделия есть студийное фото и снимок на модели. Рассмотрите лапки и форму шинки, затем посмотрите, как кольцо сидит на пальце. Сравните две длины цепочки у выреза или оцените, как прилегающее кольцо и короткая подвеска обрамляют ухо. Так проще представить украшение на себе.",
    "Explore All Jewellery": "Смотреть все украшения",
    "Examine the Ring": "Рассмотреть кольцо",
    "Explore Bracelets": "Смотреть браслеты",
    "Explore Coloured Diamonds": "Смотреть цветные бриллианты",
    "Explore Diamond Studs": "Смотреть пусеты с бриллиантами",
    "Favourites": "Избранное",
    "Save to favourites": "Добавить в избранное",
    "Remove from favourites": "Убрать из избранного",
    "Tap the heart on a piece to save it here.": "Нажмите на сердечко на фото украшения, чтобы сохранить его здесь.",
    "Saved in this browser": "Сохранено в этом браузере",
    "Available until you close this page": "Доступно до закрытия страницы",
    "Explore Jewellery": "Смотреть украшения",
    "Explore Rings": "Смотреть кольца",
    "Explore Studs": "Смотреть пусеты",
    "Explore Tennis Bracelets": "Смотреть теннисные браслеты",
    "Explore diamond rings, bracelets, necklaces, pendants and earrings.": "Кольца, браслеты, колье, подвески и серьги с бриллиантами.",
    "Explore lab-grown diamonds in settings from fine chains to platinum solitaires. Use the cut and metal filters to bring similar pieces together for comparison.": "Выращенные бриллианты в украшениях от тонких цепочек до платиновых солитеров. Фильтры по огранке и металлу помогут сравнить похожие изделия.",
    "Explore natural diamonds across the collection. Open a piece to compare its outline, carat weight and setting in the studio and worn views.": "Найдите изделия с природными бриллиантами. Сравните контур, вес в каратах и закрепку на снимках в студии и на модели.",
    "Explore the Cognac Oval": "Смотреть кольцо с коньячным бриллиантом",
    "Explore the Collection": "Смотреть коллекцию",
    "Explore the collection": "Смотреть коллекцию",
    "Compare cuts and see each piece worn.": "Сравните огранки и посмотрите украшения на модели.",
    "Explore the collection by silhouette, from a solitaire on a fine chain to a line of diamonds at the wrist. Compare the cuts side by side, then open a piece to see its setting and how it looks when worn.": "Сравните силуэты коллекции, от солитера на тонкой цепочке до дорожки бриллиантов на запястье. Откройте карточку, чтобы рассмотреть закрепку и посадку на модели.",
    "Fancy Yellow": "Насыщенно-жёлтый",
    "Featured collections": "Избранные коллекции",
    "Featured jewellery collections": "Избранные коллекции украшений",
    "Filter jewellery": "Фильтры каталога",
    "Filters": "Фильтры",
    "Fine yellow gold bracelet with three round diamonds": "Тонкий браслет из жёлтого золота с тремя круглыми бриллиантами",
    "Five diamonds on a fine yellow gold chain": "Пять бриллиантов на тонкой цепочке из жёлтого золота",
    "Follow the shape you’re drawn to, from a single diamond at the collarbone to a full circle of stones around the finger.": "Выберите силуэт, который вам ближе, от одиночного бриллианта у ключицы до сплошной дорожки камней вокруг пальца.",
    "Footer": "Подвал сайта",
    "Four cuts, the same carat weight. See how the outline changes from a round brilliant to an emerald cut, then compare how each pair sits on the ear.": "Четыре огранки при одинаковом весе камней. Сравните контур круглой и изумрудной огранок и посмотрите, как каждая пара сидит на ухе.",
    "Give a pendant room to sit on its own by pairing it with a shorter fine chain. At the wrist, a plain cuff echoes the shape of a tennis bracelet while leaving its line of diamonds distinct. At the ear, compare a snug huggie with a short drop to see how much movement you prefer.": "Чтобы подвеска оставалась заметной, сочетайте её с более короткой тонкой цепочкой. Гладкий открытый браслет повторяет форму теннисного и подчёркивает дорожку бриллиантов. Сравните прилегающую серьгу-кольцо с короткой подвеской, чтобы выбрать, сколько движения вам хочется.",
    "Home": "Главная",
    "Hoops & Drops": "Серьги-кольца и подвески",
    "How a piece moves": "Как движется украшение",
    "How can I judge the size of a piece?": "Как оценить размер украшения?",
    "How do I compare two diamond cuts?": "Как сравнить две огранки бриллианта?",
    "Increase quantity": "Увеличить количество",
    "Inside the Atelier": "Внутри ателье",
    "Jewellery": "Украшения",
    "Jewellery at human scale": "Как украшения сидят на модели",
    "Jewellery campaigns": "Коллекции украшений",
    "Journal": "Журнал",
    "Keep chains, rings and bracelets in separate compartments so the pieces stay apart. Fasten a fine necklace before putting it away to help prevent tangles. If a stone shifts or a clasp stops closing securely, set the piece aside for a jeweller to inspect.": "Храните цепочки, кольца и браслеты в отдельных отделениях. Застёгивайте тонкую цепочку перед хранением, чтобы она не запуталась. Если камень шатается или застёжка держит слабо, отложите изделие и покажите его ювелиру.",
    "Lab-Grown Diamond": "Выращенный бриллиант",
    "Lab-Grown Diamonds": "Выращенные бриллианты",
    "Length": "Длина",
    "Look at the outline first, then at the reflections. A round brilliant returns many small flashes. An emerald cut shows longer, more distinct bands of light.": "Начните с контура, затем присмотритесь к бликам. Круглый бриллиант даёт множество мелких вспышек. У изумрудной огранки отражения длиннее и чётче.",
    "Main navigation": "Основная навигация",
    "Marquise": "Маркиз",
    "Menu": "Меню",
    "Menu sections": "Разделы меню",
    "Message": "Сообщение",
    "Metal": "Металл",
    "More about {brand}": "Подробнее о {brand}",
    "Name": "Имя",
    "Natural Diamond": "Природный бриллиант",
    "Natural Diamonds": "Природные бриллианты",
    "Natural and lab-grown diamonds": "Природные и выращенные бриллианты",
    "Necklaces & Pendants": "Колье и подвески",
    "New Arrivals": "Новинки",
    "Next pieces": "Следующие украшения",
    "No money was charged. Your pieces are still in the bag.": "Деньги не списаны. Украшения остались в корзине.",
    "No pieces found": "Украшения не найдены",
    "No pieces found. Try a different name, cut or metal.": "Украшения не найдены. Попробуйте другое название, огранку или металл.",
    "On a tennis bracelet, the links bend around the wrist and the stones turn into the light one by one. In our alternating bracelet, the round diamonds give quick flashes between the longer reflections of the emerald cuts. In our studs, each stone weighs two carats, so you can compare how four cuts change the outline on the ear.": "Звенья теннисного браслета огибают запястье, и камни один за другим поворачиваются к свету. В браслете с чередующимися огранками быстрые блики круглых бриллиантов перемежаются длинными отражениями изумрудной огранки. Каждый камень в пусетах весит два карата, поэтому по ним удобно сравнить силуэты четырёх огранок.",
    "On body": "На модели",
    "One emerald-cut diamond stud worn on the earlobe": "Один пусет с бриллиантом изумрудной огранки на мочке уха",
    "One size": "Единый размер",
    "Original photograph": "Исходный снимок",
    "Our collection brings together natural and lab-grown diamonds in gold and platinum. The stone sets the proportions. Tapered baguettes frame a cognac oval in rose gold, while a slender platinum band leaves the clean outline of an emerald-cut solitaire in view.": "В нашей коллекции собраны природные и выращенные бриллианты в золоте и платине. Пропорции задаёт камень. Сужающиеся багеты обрамляют коньячный овал в розовом золоте, а тонкая платиновая шинка подчёркивает чёткий контур солитера изумрудной огранки.",
    "Oval": "Овал",
    "Oval cognac diamond ring in rose gold on a dark cocoa surface": "Кольцо из розового золота с овальным коньячным бриллиантом на тёмно-коричневом фоне",
    "Page unavailable": "Страница недоступна",
    "Pause changes": "Приостановить смену моделей",
    "Pause rotation": "Приостановить вращение",
    "Pause slideshow": "Приостановить слайд-шоу",
    "Payment": "Оплата",
    "Pear": "Груша",
    "Piece": "Изделие",
    "Piece unavailable": "Изделие недоступно",
    "Pink": "Розовый",
    "Platinum": "Платина 950 пробы",
    "Platinum and white gold frame colorless stones in cool tones. Yellow gold adds warmth around the stone. Rose gold brings out the warm tones of cognac and pink diamonds. Look at the worn view to see how the metal reads against skin and clothing.": "Платина и белое золото обрамляют бесцветные камни холодным тоном. Жёлтое золото добавляет тепла, а розовое подчёркивает оттенки коньячных и розовых бриллиантов. На снимках с моделью видно, как металл смотрится на фоне кожи и одежды.",
    "Platinum tennis bracelet in a loose arc": "Платиновый теннисный браслет, разложенный дугой",
    "Play changes": "Сменять модели",
    "Play rotation": "Включить вращение",
    "Play slideshow": "Включить слайд-шоу",
    "Position in {title}": "Позиция в подборке «{title}»",
    "Precious Metals": "Драгоценные металлы",
    "Previous pieces": "Предыдущие украшения",
    "Price on request": "Цена по запросу",
    "Proceed to Payment": "Перейти к оплате",
    "Product views": "Варианты просмотра изделия",
    "Profile portrait wearing a round diamond stud": "Портрет в профиль с круглой серьгой-пусетом",
    "Quantity: {name}": "Количество для изделия «{name}»",
    "Radiant": "Радиант",
    "Read about settings": "Читать о закрепках",
    "Read the guide to diamond cuts": "Читать об огранках бриллиантов",
    "Remove": "Удалить",
    "Remove {name}": "Удалить «{name}»",
    "Reset filters": "Сбросить фильтры",
    "Reset view": "Вернуть исходный ракурс",
    "Results for “{query}”": "Результаты по запросу «{query}»",
    "Return Home": "На главную",
    "Return to Piece": "Вернуться к изделию",
    "Ring rotation": "Вращение кольца",
    "Size guide": "Таблица размеров",
    "Ring size guide": "Размеры колец",
    "Diameter, mm": "Диаметр, мм",
    "Circumference, mm": "Обхват, мм",
    "Select US size {size}": "Выбрать размер US {size}",
    "Measure across the centre of a ring that fits, from one inside edge to the other. Or wrap a paper strip around your finger and measure the length to the overlap.": "Измерьте внутренний диаметр удобного кольца через центр. Или оберните палец полоской бумаги, отметьте место стыка и измерьте длину до отметки.",
    "Choose the closest row to set your size. Measurements are approximate.": "Нажмите на строку с ближайшим значением, чтобы выбрать размер. Размеры ориентировочные.",
    "Ring size (US)": "Размер кольца (US)",
    "Rings": "Кольца",
    "Round": "Круглая",
    "Round & Pear": "Круглая и груша",
    "Round Brilliant": "Круглая бриллиантовая огранка",
    "Round and Emerald Cuts": "Круглая и изумрудная огранки",
    "Round brilliant and rectangular emerald-cut diamonds side by side": "Круглый бриллиант и прямоугольный бриллиант изумрудной огранки рядом",
    "Round brilliant · White gold": "Круглая огранка · Белое золото",
    "Search": "Поиск",
    "Search names, cuts, metals and more": "Поиск по названию, огранке, металлу и другим параметрам",
    "See the Cognac Oval": "Посмотреть коньячный овал",
    "Selected Pieces": "Избранные украшения",
    "Selected size": "Выбранный размер",
    "Shop by Category": "Категории украшений",
    "Shopping Bag": "Корзина",
    "Show {title}": "Показать «{title}»",
    "Size {size} US": "Размер {size} US",
    "Skip to content": "Перейти к содержимому",
    "Slim oval diamond hoops in white gold": "Тонкие овальные серьги-кольца из белого золота",
    "Slim prongs leave more of a diamond visible. A low basket keeps a stone closer to the hand, while a taller setting leaves the underside more open. On a tennis bracelet, each stone has its own setting and the links allow the bracelet to move with the wrist.": "Тонкие лапки открывают больше поверхности бриллианта. Низкая корзинка приближает камень к руке, а высокая закрепка оставляет больше пространства снизу. В теннисном браслете у каждого камня своя закрепка, и подвижные звенья повторяют изгиб запястья.",
    "Studio": "В студии",
    "Studio view of the lab-grown emerald-cut studs in platinum.": "Студийный снимок платиновых пусетов с выращенными бриллиантами изумрудной огранки.",
    "Submit Demo Enquiry": "Отправить пробный запрос",
    "Subtotal": "Стоимость изделий",
    "Swipe to rotate": "Проведите пальцем, чтобы повернуть",
    "Swipe to turn": "Проведите пальцем, чтобы повернуть",
    "Switch from Studio to On body on the product page. The studio view shows the setting up close. The worn view gives you a sense of the diamond’s scale on a hand, wrist, ear or neckline.": "На странице изделия переключитесь со снимка «В студии» на «На модели». На студийном фото видна закрепка крупным планом, а на модели легче оценить размер бриллианта на пальце, запястье, ухе или у ключицы.",
    "Switch language to English": "Переключить язык на английский",
    "Tennis Bracelets": "Теннисные браслеты",
    "The Cognac Oval": "Коньячный овал",
    "The Cognac Oval from the side, where the claws curl over the stone.": "Вид сбоку на коньячный овал. Лапки охватывают края камня.",
    "The Setting": "Закрепка камня",
    "The Tennis Bracelet": "Теннисный браслет",
    "The center stone sets the proportions of the ring. An oval or marquise follows the length of the finger, while a cushion cut fills out the silhouette. Turn to the worn view to see how much of the band shows on either side.": "Центральный камень задаёт пропорции кольца. Овал и маркиз вытянуты вдоль пальца, а кушон делает силуэт шире. На снимке с моделью видно, какая часть шинки остаётся открытой по бокам.",
    "The compact pavé hoop hugs the earlobe, while a longer oval traces a line below it. A drop adds movement. Look for how a pear or an emerald-cut diamond turns under the little joint that holds it.": "Миниатюрное кольцо с паве прилегает к мочке, а вытянутый овал опускается чуть ниже. Подвеска добавляет движения. Обратите внимание, как груша или камень изумрудной огранки поворачивается на небольшом подвижном креплении.",
    "The details that hold a diamond": "Как закрепляют бриллианты",
    "The emerald cut uses stepped rectangular facets and clipped corners. Its broad facets return long bands of light. The open table also makes inclusions easier to see, so clarity matters when choosing an emerald-cut diamond.": "Изумрудную огранку отличают прямоугольные ступенчатые грани и срезанные углы. Широкие грани отражают свет длинными полосами. Через открытую площадку лучше видны включения, поэтому при выборе такого бриллианта особенно важна чистота.",
    "The open cuff holds its shape and frames a gap at the wrist. A fine chain sits closer and shifts as you move. See the worn views to compare how much gold shows between the diamonds.": "Открытый браслет держит форму, оставляя просвет на запястье. Тонкая цепочка прилегает ближе и движется вместе с рукой. По снимкам на модели видно, сколько золота остаётся между бриллиантами.",
    "The round brilliant uses triangular and kite-shaped facets that meet at different angles. As the stone moves, those facets return many small flashes. The round outline lends itself to pairs of studs and continuous rows in eternity bands.": "В круглой бриллиантовой огранке треугольные и ромбовидные грани сходятся под разными углами. При движении камня они дают множество мелких бликов. Круглая форма подходит для парных пусетов и сплошных дорожек в кольцах.",
    "The same attention to outline runs through the collection. A bezel follows the round edge of a pendant. An open cuff leaves space between two small diamonds, so the polished gold is as much a part of the design as the stones.": "Внимание к контуру заметно и в других украшениях. Золотой ободок повторяет круглый край камня в подвеске. В открытом браслете между двумя небольшими бриллиантами есть просвет, который подчёркивает форму полированного золота.",
    "The same design worn on the ear.": "Та же серьга на ухе.",
    "The setting shapes how a stone is held, how much light reaches it, and how the finished piece feels to wear.": "От закрепки зависит, как держится камень, сколько света на него попадает и как украшение ощущается при носке.",
    "The stone sets the proportions": "Камень задаёт пропорции",
    "Try a different search or clear the filters.": "Попробуйте другой запрос или сбросьте фильтры.",
    "Turn a ring sideways and the setting comes into view. Fine prongs leave the stone’s outline exposed, while a narrow bezel traces it in gold. In a tennis bracelet, the diamond sits in its own link, which lets the row bend around the wrist.": "Если посмотреть на кольцо сбоку, хорошо видна закрепка. Тонкие лапки оставляют контур камня открытым, а узкий ободок повторяет его в золоте. В теннисном браслете у каждого бриллианта своё звено, поэтому дорожка повторяет изгиб запястья.",
    "Two loose diamonds with different facet patterns": "Два бриллианта с разным рисунком граней",
    "Two round diamond studs side by side": "Два пусета с круглыми бриллиантами рядом",
    "Use a tape or a piece of string to compare the two lengths against your neckline. Include the clasp when measuring a chain you already wear, and leave room for any pendant that hangs below it.": "Примерьте обе длины с помощью ленты или нитки. Если измеряете цепочку, которую уже носите, учитывайте застёжку. Подвеска будет располагаться ниже цепочки.",
    "Use the left and right arrow keys to turn, up and down to tilt, and Home to return to the original photograph.": "Стрелки влево и вправо поворачивают кольцо, вверх и вниз меняют наклон, а клавиша Home возвращает к исходному снимку.",
    "Use the left and right arrow keys to view each angle. Press Home to return to the original photograph.": "Стрелки влево и вправо меняют ракурс. Клавиша Home возвращает к исходному снимку.",
    "View All Jewellery": "Смотреть все украшения",
    "View All New Arrivals": "Смотреть все новинки",
    "View in 360°": "Смотреть в 360°",
    "We bring together diamond jewellery in gold and platinum. Look at the shape of the stone, the setting that frames it and the way the finished piece moves when worn. These are the details that guide our collection.": "Мы собираем украшения с бриллиантами в золоте и платине. При выборе изделий мы обращаем внимание на форму камня, закрепку и то, как украшение движется на теле.",
    "We show each piece in the studio and as it’s worn, so you can see the details up close and judge the scale on the hand, wrist, ear or neckline.": "Мы показываем каждое украшение в студии и на модели, чтобы можно было рассмотреть детали и оценить масштаб на пальце, запястье, ухе или у ключицы.",
    "We start with the diamond.": "Всё начинается с бриллианта.",
    "Wearing Pieces Together": "Как сочетать украшения",
    "What’s the difference between full and half-eternity bands?": "Чем полная дорожка отличается от половинной?",
    "Where will a 16- or 18-inch chain sit?": "Как будет сидеть цепочка длиной 16 или 18 дюймов?",
    "Yellow Cushion": "Жёлтый кушон",
    "Yellow Diamonds": "Жёлтые бриллианты",
    "Your bag is empty.": "Корзина пока пуста.",
    "Your demo enquiry for {name} is complete. Your details stayed in this browser.": "Пробный запрос по изделию «{name}» завершён. Данные остались в браузере.",
    "carousel": "карусель",
    "e.g. emerald studs": "например, пусеты",
    "slide": "слайд",
    "{brand} home": "{brand} — главная",
    "{degrees} degrees": "Поворот {degrees}°",
    "{degrees} degrees around, {tilt}% elevation": "Поворот {degrees}°, наклон {tilt}%",
    "{index} of {total}": "{index} из {total}"
  };

  // The English catalogue remains the source for prices, sizing and inventory.
  const russianProducts = {
    "alternating-tennis": {
      "alt": "Платиновый браслет с чередованием круглых и изумрудных огранок",
      "alternateAlt": "Теннисный браслет с двумя огранками на запястье",
      "description": "В подвижном браслете круглые бриллианты чередуются с горизонтально расположенными камнями изумрудной огранки.",
      "name": "Теннисный браслет с чередующимися огранками"
    },
    "baguette-eternity-band": {
      "alt": "Горизонтальные багеты по всей окружности кольца из белого золота",
      "alternateAlt": "Кольцо из белого золота с дорожкой багетов на руке",
      "description": "Прямоугольные багеты идут по всей окружности кольца. Две тонкие полосы удерживают камни вровень с оправой.",
      "name": "Кольцо с дорожкой бриллиантов огранки «багет»"
    },
    "bezel-diamond-bracelet": {
      "alt": "Тонкая цепочка из жёлтого золота с тремя круглыми бриллиантами в ободках",
      "alternateAlt": "Тонкий браслет из жёлтого золота с тремя бриллиантами на запястье",
      "description": "Три круглых бриллианта в небольших ободках расположены на тонкой цепочке. Браслет закрывается на застёжку.",
      "name": "Браслет-цепочка с тремя бриллиантами"
    },
    "classic-tennis": {
      "alt": "Теннисный браслет из белого золота с круглыми бриллиантами в четырёх лапках",
      "alternateAlt": "Классический теннисный браслет с круглыми бриллиантами на запястье",
      "description": "Гибкая дорожка круглых бриллиантов. Каждый камень закреплён четырьмя лапками в звене.",
      "name": "Классический теннисный браслет"
    },
    "cognac-oval": {
      "alt": "Овальный коньячный бриллиант с сужающимися багетами в розовом золоте",
      "alternateAlt": "Кольцо из розового золота с коньячным овалом на руке",
      "description": "Коньячный овал обрамляют сужающиеся багеты. Тонкие лапки удерживают центральный камень и оставляют его контур открытым.",
      "name": "Кольцо с овальным коньячным бриллиантом"
    },
    "cushion-studs": {
      "alt": "Пара бриллиантовых пусетов огранки «кушон» в белом золоте",
      "alternateAlt": "Бриллиантовый пусет огранки «кушон» на ухе",
      "description": "Два бриллианта огранки «кушон» с мягко скруглёнными углами, каждый в оправе.",
      "name": "Пусеты с бриллиантами огранки «кушон»"
    },
    "diamond-cuff": {
      "alt": "Полированный открытый браслет из жёлтого золота с круглым бриллиантом на каждом конце",
      "alternateAlt": "Открытый браслет из жёлтого золота с бриллиантами на запястье",
      "description": "На концах полированного браслета расположены два маленьких круглых бриллианта. Между камнями остаётся узкий просвет.",
      "name": "Открытый браслет с бриллиантами"
    },
    "diamond-riviere-necklace": {
      "alt": "Непрерывный ряд круглых бриллиантов в колье из белого золота",
      "alternateAlt": "Колье-ривьера с круглыми бриллиантами повторяет изгиб ключицы",
      "description": "Круглые бриллианты образуют непрерывную линию вокруг шеи. Подвижные звенья позволяют колье повторять изгиб ключиц.",
      "name": "Колье-ривьера с круглыми бриллиантами"
    },
    "diamond-station-necklace": {
      "alt": "Цепочка из жёлтого золота с пятью круглыми бриллиантами в ободках",
      "alternateAlt": "Пять небольших бриллиантов на золотой цепочке у ключицы",
      "description": "Пять круглых бриллиантов расположены через равные промежутки на тонкой цепочке. Каждый камень обрамлён небольшим ободком.",
      "name": "Колье с пятью бриллиантами"
    },
    "emerald-diamond-drops": {
      "alt": "Пара полированных петель из жёлтого золота с прямоугольными бриллиантами изумрудной огранки",
      "alternateAlt": "Бриллиант изумрудной огранки на золотой петле у мочки уха",
      "description": "Полированная петля удерживает бриллиант изумрудной огранки. При повороте подвески длинные ступенчатые грани ловят свет.",
      "name": "Серьги-подвески с бриллиантами изумрудной огранки"
    },
    "emerald-eternity": {
      "alt": "Полная дорожка бриллиантов изумрудной огранки в платине",
      "alternateAlt": "Кольцо с дорожкой бриллиантов изумрудной огранки на руке",
      "description": "Непрерывный ряд бриллиантов изумрудной огранки. Длинные ступенчатые грани ловят свет при движении руки.",
      "name": "Кольцо с дорожкой бриллиантов изумрудной огранки"
    },
    "emerald-solitaire": {
      "alt": "Бесцветный солитер изумрудной огранки на платиновой шинке",
      "alternateAlt": "Кольцо-солитер изумрудной огранки на руке",
      "description": "Бриллиант изумрудной огранки на тонкой шинке. Ступенчатые грани дают широкие отражения вдоль камня.",
      "name": "Кольцо-солитер с бриллиантом изумрудной огранки"
    },
    "emerald-studs": {
      "alt": "Пара бриллиантовых пусетов изумрудной огранки в платиновых корзинках с четырьмя лапками, вид спереди",
      "alternateAlt": "Пусет с бриллиантом изумрудной огранки на ухе",
      "description": "Пара подобранных камней изумрудной огранки. Каждый закреплён в корзинке с четырьмя лапками. Длинные ступенчатые грани дают мягкие блики.",
      "name": "Пусеты с бриллиантами изумрудной огранки"
    },
    "emerald-tennis": {
      "alt": "Теннисный браслет из белого золота с бриллиантами изумрудной огранки",
      "alternateAlt": "Теннисный браслет с изумрудной огранкой на запястье",
      "description": "Бриллианты изумрудной огранки расположены вплотную. Широкие грани отражают свет вдоль каждого звена.",
      "name": "Теннисный браслет с бриллиантами изумрудной огранки"
    },
    "marquise-diamond-ring": {
      "alt": "Вытянутый бриллиант огранки «маркиз» на тонком кольце из жёлтого золота",
      "alternateAlt": "Кольцо-солитер с маркизом на пальце",
      "description": "Вытянутый маркиз расположен вдоль пальца. Тонкие лапки удерживают бриллиант над узкой шинкой.",
      "name": "Кольцо-солитер с бриллиантом огранки «маркиз»"
    },
    "oval-diamond-hoops": {
      "alt": "Пара тонких овальных серёг-колец из белого золота с круглыми бриллиантами спереди",
      "alternateAlt": "Тонкая овальная серьга-кольцо с бриллиантами на ухе",
      "description": "Круглые бриллианты следуют по переднему краю тонких овальных колец. На обороте видна полированная поверхность.",
      "name": "Овальные серьги-кольца с бриллиантовым паве"
    },
    "oval-half-eternity": {
      "alt": "Овальные бриллианты на одной половине кольца из жёлтого золота",
      "alternateAlt": "Кольцо из жёлтого золота с половинной дорожкой овальных бриллиантов на руке",
      "description": "Овальные бриллианты проходят по верхней половине кольца. Снизу остаётся гладкая полированная шинка.",
      "name": "Кольцо с половинной дорожкой овальных бриллиантов"
    },
    "oval-studs": {
      "alt": "Пара овальных бриллиантовых пусетов в жёлтом золоте",
      "alternateAlt": "Овальный бриллиантовый пусет на ухе",
      "description": "Вытянутые овальные бриллианты. Плавные очертания камней подчёркнуты тонкими бликами на гранях.",
      "name": "Пусеты с овальными бриллиантами"
    },
    "pave-huggie-hoops": {
      "alt": "Пара компактных серёг-колец из жёлтого золота с паве из круглых бриллиантов",
      "alternateAlt": "Небольшая серьга-кольцо с паве из жёлтого золота прилегает к мочке",
      "description": "Серьги-кольца прилегают к мочке. Спереди их покрывает паве из круглых бриллиантов.",
      "name": "Миниатюрные серьги-кольца с бриллиантовым паве"
    },
    "pear-diamond-drops": {
      "alt": "Пара серёг из белого золота с круглым бриллиантом над грушевидным",
      "alternateAlt": "Серьга-подвеска с круглым и грушевидным бриллиантами на ухе",
      "description": "Грушевидный бриллиант подвешен остриём вверх к круглому пусету. Короткое соединение позволяет камням двигаться независимо.",
      "name": "Серьги-подвески с бриллиантами огранки «груша»"
    },
    "pear-diamond-pendant": {
      "alt": "Подвеска с бриллиантом огранки «груша» в трёх лапках на цепочке из белого золота",
      "alternateAlt": "Подвеска с бриллиантом огранки «груша» на модели",
      "description": "Три лапки удерживают бриллиант огранки «груша». Острый конец камня обращён вверх к тонкой цепочке.",
      "name": "Подвеска с бриллиантом огранки «груша»"
    },
    "pink-radiant": {
      "alt": "Розовый радиант на тонкой шинке из розового золота",
      "alternateAlt": "Кольцо с розовым радиантом на руке",
      "description": "Розовый радиант с россыпью мелких бликов, приподнятый над тонкой шинкой.",
      "name": "Кольцо с розовым бриллиантом огранки «радиант»"
    },
    "round-diamond-pendant": {
      "alt": "Круглый бриллиант в ободке из жёлтого золота на тонкой цепочке",
      "alternateAlt": "Подвеска с круглым бриллиантом чуть ниже ключицы",
      "description": "Тонкий полированный ободок повторяет край круглого бриллианта. Подвеска расположена на тонкой цепочке.",
      "name": "Подвеска с круглым бриллиантом в ободке"
    },
    "round-eternity": {
      "alt": "Полная дорожка круглых бриллиантов, видна внутренняя сторона кольца из белого золота",
      "alternateAlt": "Кольцо из белого золота с дорожкой круглых бриллиантов на руке",
      "description": "Круглые бриллианты идут по всей окружности кольца, образуя непрерывную линию света.",
      "name": "Кольцо с круглой бриллиантовой дорожкой"
    },
    "round-studs": {
      "alt": "Пара круглых бриллиантовых пусетов в белом золоте, вид спереди",
      "alternateAlt": "Круглый бриллиантовый пусет на ухе",
      "description": "Пара подобранных круглых бриллиантов. Открытая закрепка оставляет контур каждого камня на свету.",
      "name": "Пусеты с круглыми бриллиантами"
    },
    "yellow-cushion": {
      "alt": "Удлинённый жёлтый бриллиант огранки «кушон» в жёлтом золоте",
      "alternateAlt": "Кольцо с жёлтым кушоном на руке",
      "description": "Удлинённый бриллиант огранки «кушон». Скруглённые углы смягчают его вытянутый контур.",
      "name": "Кольцо с жёлтым бриллиантом огранки «кушон»"
    }
  };

  const localeKey = 'velin.locale.v1';
  const moneyOptions = { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2 };
  const currency = Object.fromEntries(['en', 'ru'].map(language => {
    const tag = language === 'ru' ? 'ru-RU' : 'en-US';
    return [language, {
      symbol: new Intl.NumberFormat(tag, { ...moneyOptions, currencyDisplay: 'narrowSymbol' }),
      code: new Intl.NumberFormat(tag, { ...moneyOptions, currencyDisplay: 'code' })
    }];
  }));
  const euro = Object.fromEntries(['en','ru'].map(lang => [lang, new Intl.NumberFormat(lang === 'ru' ? 'ru-RU' : 'en-US',
    { ...moneyOptions, currency: 'EUR', currencyDisplay: 'narrowSymbol' })]));
  const russianPlural = new Intl.PluralRules('ru-RU');
  const countForms = {
    pieces: { en: ['piece', 'pieces'], ru: { one: 'изделие', few: 'изделия', many: 'изделий', other: 'изделия' } },
    items: { en: ['item', 'items'], ru: { one: 'изделие', few: 'изделия', many: 'изделий', other: 'изделия' } },
    matches: { en: ['match', 'matches'], ru: { one: 'совпадение', few: 'совпадения', many: 'совпадений', other: 'совпадения' } }
  };

  let locale = 'en';
  try {
    if (localStorage.getItem(localeKey) === 'ru') locale = 'ru';
  } catch {
    // Switching still works for the open page when storage is restricted.
  }
  document.documentElement.lang = locale;

  function setLocale(language) {
    locale = language === 'ru' ? 'ru' : 'en';
    document.documentElement.lang = locale;
    try { localStorage.setItem(localeKey, locale); } catch { /* Use the in-memory preference. */ }
  }

  function t(message, variables = {}, language = locale) {
    if (language === 'en' && message === 'Silver') return 'Silver 925';
    if (language === 'en' && message === 'Platinum') return 'Platinum 950';
    const text = language === 'ru' && Object.hasOwn(russian, message) ? russian[message] : message;
    return Object.keys(variables).length ? text.replace(/\{(\w+)\}/g, (token, key) => variables[key] ?? token) : text;
  }

  // Keep the displayed "1.00" for sub-carat stones separate from the whole-carat "1".
  const subCarat = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const caratBand = ct => ct < 1 ? subCarat.format(ct) : String(Math.round(ct));
  function roundedCarats(text) {
    return text.replace(/\d+(?:[.,]\d+)?(?=\s+(?:ct\b|кар\.))/g, value => {
      const band = caratBand(Number(value.replace(',', '.')));
      return value.includes(',') ? band.replace('.', ',') : band;
    });
  }

  function exactWeight(product, language = locale) {
    if (language !== 'ru') return product.weight;
    return product.weight
      .replace(/(\d)\.(\d)/g, '$1,$2')
      .replaceAll(' ct', ' кар.')
      .replaceAll(' in', ' дюйм.')
      .replaceAll(' center stone', ' · центральный камень')
      .replaceAll(' total per pair', ' на пару')
      .replaceAll(' total at ', ' при длине ')
      .replaceAll(' total', ' всего')
      .replaceAll(' each', ' каждый')
      .replaceAll(' per stone on average', ' в среднем на камень');
  }

  function productText(product, language = locale) {
    const exact = exactWeight(product, language);
    const weight = product.quote ? exact : roundedCarats(exact);
    if (product.family) {
      const ru = language === 'ru';
      const name = ru ? product.ru : product.name;
      const tone = { White: 'белый', Yellow: 'жёлтый', Rose: 'розовый' }[product.tone];
      const metal = tone ? (ru ? 'Серебро · ' + tone + ' тон' : 'Silver · ' + product.tone + ' tone') : t(product.metal, {}, language);
      const cut = product.cut === 'Check' && !ru ? 'On request' : t(product.cut, {}, language);
      return { ...product, name, alt: name, metal, cut, weight };
    }
    if (language !== 'ru') return { ...product, weight, metal: t(product.metal, {}, language) };
    return {
      ...product,
      ...russianProducts[product.id],
      origin: t(product.origin, {}, language),
      cut: t(product.cut, {}, language),
      color: t(product.color, {}, language),
      metal: t(product.metal, {}, language),
      weight
    };
  }

  function formatSize(size) {
    if (locale !== 'ru') return size;
    return size === 'One size' ? t(size) : size.replace('.', ',').replace(' in', ' дюйм.');
  }

  function countLabel(kind, count) {
    if (kind === 'units') return `${count} ${locale === 'ru' ? 'шт.' : count === 1 ? 'pc' : 'pcs'}`;
    const forms = countForms[kind];
    const label = locale === 'ru' ? forms.ru[russianPlural.select(count)] : forms.en[count === 1 ? 0 : 1];
    return `${count} ${label}`;
  }

  window.VelinLocale = {
    t, getLocale: () => locale, setLocale, productText, formatSize, countLabel, caratBand, roundedCarats, exactWeight,
    formatMoney: (amount, withCode = false, unit = 'USD') => unit === 'EUR' ? euro[locale].format(amount) : currency[locale][withCode ? 'code' : 'symbol'].format(amount)
  };
})();
