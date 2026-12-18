import { defineMessages } from '@/i18n';

/**
 * Статичні інформаційні сторінки (Qui sommes nous, Livraison, Retours) — вшиті в застосунок, не з API.
 * `**текст**` — жирний фрагмент.
 */
export const infoMessages = defineMessages(
  {
    // Qui sommes nous
    aboutTitle: 'Qui Sommes Nous',
    aboutP1: '🚘 **PARTSLINE** – Pièces détachées de qualité et entretien professionnel pour votre voiture.',
    aboutP2: "**Magasin et entrepôt de pièces automobiles** : la garantie d'un avenir serein. Notre entrepôt compte plus de 35 000 références.",
    aboutP3:
      "Notre boutique en ligne propose un large choix de pièces automobiles de fabricants renommés. Vous y trouverez tout le nécessaire pour l'entretien et la réparation de votre véhicule : moteur, transmission, marchepieds, freins, électricité et plus encore. Nous collaborons avec les plus grands fabricants afin de garantir des produits de haute qualité.",
    aboutH1: 'Un catalogue régulièrement mis à jour',
    aboutP4:
      'Notre catalogue couvre de nombreuses marques et modèles, et s’enrichit en permanence. Descriptions détaillées et spécifications techniques vous aident à faire un choix éclairé.',
    aboutH2: 'Pourquoi acheter des pièces en ligne ?',
    aboutP5:
      'Nous respectons votre budget : promotions, offres spéciales et réductions régulières. La recherche est simple : utilisez la barre de recherche, contactez un conseiller ou choisissez par marque de véhicule.',
    backHome: '← Retour à l’accueil',

    // Livraison
    delTitle: 'INFORMATIONS SUR LA LIVRAISON',
    delP1: 'Nous expédions par défaut avec DHL, UPS ou Raben.',
    delFrance: 'France',
    delP2:
      "Pour les envois en France métropolitaine, nous appliquons un tarif forfaitaire de **12.00 €** par commande. La livraison n'est pas possible aux départements français d'outre-mer. Il n'est pas possible de récupérer les produits en personne.",
    delAbroad: 'Les frais de port à l’étranger',
    delNote: '* pas de livraison possible aux îles Canaries, aux îles grecques, aux îles portugaises et aux DROM',
    delBulkyH: "Livraison d'articles encombrants",
    delBulkyP:
      "Un supplément pour colis volumineux s'applique à chaque article encombrant acheté (indiqué sur la page du produit) et s'ajoute aux frais de livraison standard. Lors de la commande d’articles encombrants, indiquez votre numéro de téléphone.",
    delTimesH: 'Délais de livraison',
    delTimesP1:
      '2–4 jours ouvrables en France (si en stock principal) ou 4–6 jours (si à commander dans un autre entrepôt). Dans des cas particuliers : 7–14 jours (indiqué sur la page produit concernée).',
    delTimesP2: "Pour les autres pays de l'UE, ajouter 1–4 jours au délai français.",
    delTimesP3: 'Pas de livraison les samedis, dimanches et jours fériés.',
    cDE: 'Allemagne',
    cAT: 'Autriche',
    cBE: 'Belgique',
    cBG: 'Bulgarie',
    cCY: 'Chypre',
    cHR: 'Croatie',
    cDK: 'Danemark',
    cES: 'Espagne*',
    cFI: 'Finlande',
    cGR: 'Grèce*',
    cHU: 'Hongrie',
    cIE: 'Irlande',
    cIT: 'Italie',
    cLV: 'Lettonie',
    cLT: 'Lituanie',
    cLU: 'Luxembourg',
    cMT: 'Malte',
    cNL: 'Pays-Bas',
    cPT: 'Portugal*',
    cCZ: 'République tchèque',
    cRO: 'Roumanie',
    cSK: 'Slovaquie',
    cSI: 'Slovénie',
    cSE: 'Suède',

    // Retours et garantie
    retTitle: 'Retours et Garantie',
    retH: 'Politique de retour',
    retP1: "Vous pouvez retourner le produit dans les 14 jours suivant l'achat.",
    retP2: "Le produit doit être retourné non utilisé et dans son emballage d'origine intact. Les produits électriques ne sont pas repris.",
    retP3:
      "Avant d'installer une nouvelle pièce sur un véhicule, le mécanicien doit s'assurer qu'il s'agit bien de la pièce requise. Pour ce faire, il est nécessaire de comparer visuellement l'ancienne pièce démontée avec la nouvelle, ainsi que leurs dimensions principales. En cas d'emballage transparent scellé, il est impératif, au minimum, de comparer attentivement les deux pièces sans ouvrir l'emballage et, si possible, de comparer également leurs dimensions principales et de vérifier l'intégralité du contenu.",
    retLi1: "Les réclamations concernant un contenu incomplet ou des dommages après ouverture de l'emballage transparent scellé ne seront pas acceptées !",
    retLi2:
      "Après une tentative d'installation, les réclamations pour non-conformité d'une nouvelle pièce ne seront pas acceptées si la comparaison visuelle et dimensionnelle pouvait être effectuée avant l’ouverture.",
    retLi3:
      "Les réclamations pour non-conformité d'une pièce neuve sous emballage transparent scellé ne sont pas acceptées si la comparaison avec l'ancienne pièce était possible mais n'a pas été effectuée.",
    retP4:
      "L'emballage transparent permet au mécanicien d'examiner attentivement la pièce avant ouverture et de s'assurer de sa conformité avec la pièce d'origine et de son intégralité.",
    retP5: "Les frais de retour sont à la charge de l'acheteur.",
    retP6:
      "Votre colis peut rester à l'agence Nova Poshta pendant 5 jours ouvrables à compter de sa réception. Passé ce délai, il sera renvoyé sans préavis.",
    retH1: '1. Retour et échange de marchandises conformes',
    retP7:
      "Vous pouvez refuser votre commande à tout moment avant sa réception et dans un délai de 14 jours après réception. Le retour de marchandises en bon état est possible si leur présentation (intégrité de l'emballage, des scellés et des étiquettes), leurs propriétés de consommation, ainsi qu'un document confirmant l'achat et les conditions des marchandises concernées (bon de commande) sont conservés.",
    retP8:
      "En cas de retour de marchandises en bon état, PARTSLINE procédera au remboursement dans un délai maximum de 7 jours à compter de la réception des marchandises et de votre demande écrite. Durant ce délai, nous nous réservons le droit d'examiner les marchandises (selon la loi — 30 à 60 jours).",
    retP9:
      "Vous disposez d'un droit d'échanger un produit en bon état contre un produit similaire dans un délai de 14 jours (hors jour d'achat) si le produit ne vous convient pas. Les produits à caractéristiques spécifiques destinés à l’usage exclusif de l’acheteur ne sont pas échangeables. Si aucun produit similaire n’est disponible, vous pouvez refuser le produit et demander un remboursement. Si le produit fait partie d’un ensemble, le retour ne peut concerner que l’ensemble complet.",
    retH2: '2. Réclamations pour marchandises non conformes',
    retP10:
      'Une marchandise non conforme est une marchandise défectueuse qui ne peut garantir le bon fonctionnement. Elle doit correspondre à sa description sur le site. Les différences mineures d’apparence ne constituent pas un défaut. L’aspect, l’intégralité et la quantité doivent être vérifiés à la réception. Après réception, aucune réclamation sur des défauts extérieurs, quantité, intégralité ou présentation n’est acceptée.',
    retP11:
      'Vous avez le droit de refuser le contrat de vente, de retourner la marchandise non conforme et d’exiger le remboursement. Toute demande doit être formulée par écrit via un formulaire de demande.',
    retH3: '3. Procédure de retour des marchandises',
    retP12: 'Pour tout retour, il faut :',
    retLiA1: 'remplir un formulaire de demande de retour ;',
    retLiA2: 'joindre une copie du bon de commande.',
    retP13:
      'Pour un retour de marchandises conformes : retourner dans l’emballage d’origine, au complet, sans défaut, avec tous les composants/accessoires mentionnés dans la documentation technique.',
    retP14: 'Pour un retour de marchandises non conformes, ajouter :',
    retLiB1: 'un certificat et une conclusion du garage attestant de l’installation et de l’inadéquation ;',
    retLiB2: 'copie du bon de commande et de la facture du garage ;',
    retLiB3: 'copie de l’agrément du garage pour ce type d’intervention ;',
    retLiB4: 'copie du certificat de conformité relatif aux prestations ;',
    retLiB5: 'justificatif d’achat de la marchandise chez le vendeur.',
    retP15:
      'Conformément à la législation, pour les produits hors garantie, le vendeur est responsable des défauts antérieurs à la livraison si l’acheteur le prouve. Pour les produits sous garantie, le vendeur n’est pas responsable si le défaut résulte d’une violation des règles d’utilisation, de stockage ou de transport, d’un acte de tiers ou de force majeure.',
    retP16:
      'Le vendeur est tenu d’accepter la marchandise non conforme et, si nécessaire, d’en vérifier la qualité (jusqu’à 30 jours, ou 60 jours pour des produits fabriqués hors d’Ukraine). Si la réparation est impossible, sur présentation d’un rapport d’expertise dans les délais légaux, un remplacement ou un remboursement intégral est effectué dans les 10 jours à compter de cette demande.',
    retP17:
      'Pour toute information complémentaire et l’étude individuelle de votre réclamation, adressez une demande écrite au service commercial de PARTSLINE en décrivant précisément le problème. Nous répondrons dans un délai de 5 jours ouvrables.',
  },
  {
    uk: {
      aboutTitle: 'Про нас',
      aboutP1: '🚘 **PARTSLINE** – якісні автозапчастини та професійне обслуговування вашого авто.',
      aboutP2: '**Магазин і склад автозапчастин**: запорука спокійного майбутнього. На нашому складі понад 35 000 найменувань.',
      aboutP3:
        'Наш інтернет-магазин пропонує широкий вибір автозапчастин від відомих виробників. Тут ви знайдете все необхідне для обслуговування та ремонту свого авто: двигун, трансмісія, пороги, гальма, електрика та багато іншого. Ми співпрацюємо з провідними виробниками, щоб гарантувати високу якість продукції.',
      aboutH1: 'Каталог, що регулярно оновлюється',
      aboutP4:
        'Наш каталог охоплює багато марок і моделей та постійно поповнюється. Детальні описи й технічні характеристики допоможуть зробити зважений вибір.',
      aboutH2: 'Чому варто купувати запчастини онлайн?',
      aboutP5:
        'Ми поважаємо ваш бюджет: акції, спеціальні пропозиції та регулярні знижки. Шукати просто: скористайтеся рядком пошуку, зверніться до консультанта або оберіть за маркою авто.',
      backHome: '← На головну',

      delTitle: 'ІНФОРМАЦІЯ ПРО ДОСТАВКУ',
      delP1: 'За замовчуванням ми відправляємо через DHL, UPS або Raben.',
      delFrance: 'Франція',
      delP2:
        'Для відправлень по континентальній Франції діє фіксований тариф **12.00 €** за замовлення. Доставка до заморських департаментів Франції неможлива. Самовивіз товарів неможливий.',
      delAbroad: 'Вартість доставки за кордон',
      delNote: '* доставка неможлива на Канарські острови, грецькі острови, португальські острови та в DROM',
      delBulkyH: 'Доставка великогабаритних товарів',
      delBulkyP:
        'За кожен придбаний великогабаритний товар (зазначено на сторінці товару) стягується доплата, яка додається до стандартної вартості доставки. Замовляючи великогабаритні товари, вкажіть свій номер телефону.',
      delTimesH: 'Терміни доставки',
      delTimesP1:
        '2–4 робочі дні по Франції (якщо товар є на основному складі) або 4–6 днів (якщо його потрібно замовити з іншого складу). В окремих випадках: 7–14 днів (зазначено на сторінці відповідного товару).',
      delTimesP2: 'Для інших країн ЄС додайте 1–4 дні до терміну доставки по Франції.',
      delTimesP3: 'Доставка не здійснюється в суботу, неділю та святкові дні.',
      cDE: 'Німеччина',
      cAT: 'Австрія',
      cBE: 'Бельгія',
      cBG: 'Болгарія',
      cCY: 'Кіпр',
      cHR: 'Хорватія',
      cDK: 'Данія',
      cES: 'Іспанія*',
      cFI: 'Фінляндія',
      cGR: 'Греція*',
      cHU: 'Угорщина',
      cIE: 'Ірландія',
      cIT: 'Італія',
      cLV: 'Латвія',
      cLT: 'Литва',
      cLU: 'Люксембург',
      cMT: 'Мальта',
      cNL: 'Нідерланди',
      cPT: 'Португалія*',
      cCZ: 'Чехія',
      cRO: 'Румунія',
      cSK: 'Словаччина',
      cSI: 'Словенія',
      cSE: 'Швеція',

      retTitle: 'Повернення та гарантія',
      retH: 'Політика повернення',
      retP1: 'Ви можете повернути товар протягом 14 днів після покупки.',
      retP2: 'Товар має бути повернений невикористаним і в неушкодженій оригінальній упаковці. Електротовари поверненню не підлягають.',
      retP3:
        'Перш ніж встановити нову деталь на авто, механік має переконатися, що це саме потрібна деталь. Для цього необхідно візуально порівняти стару зняту деталь із новою, а також їхні основні розміри. Якщо упаковка прозора й запечатана, обов’язково потрібно щонайменше уважно порівняти обидві деталі, не відкриваючи упаковки, і, за можливості, також порівняти їхні основні розміри та перевірити комплектність.',
      retLi1: 'Претензії щодо некомплектності або пошкоджень після відкриття запечатаної прозорої упаковки не приймаються!',
      retLi2:
        'Після спроби встановлення претензії щодо невідповідності нової деталі не приймаються, якщо візуальне порівняння та порівняння розмірів можна було виконати до відкриття.',
      retLi3:
        'Претензії щодо невідповідності нової деталі в запечатаній прозорій упаковці не приймаються, якщо порівняння зі старою деталлю було можливим, але не було виконане.',
      retP4:
        'Прозора упаковка дає змогу механіку уважно оглянути деталь до відкриття та переконатися в її відповідності оригінальній деталі й у комплектності.',
      retP5: 'Витрати на повернення несе покупець.',
      retP6:
        'Ваша посилка може зберігатися у відділенні Нової пошти 5 робочих днів із моменту надходження. Після цього її буде повернено без попередження.',
      retH1: '1. Повернення й обмін якісних товарів',
      retP7:
        'Ви можете відмовитися від замовлення будь-коли до його отримання та протягом 14 днів після отримання. Повернення товару належної якості можливе, якщо збережено його товарний вигляд (цілісність упаковки, пломб і етикеток), споживчі властивості, а також документ, що підтверджує покупку та умови придбання товару (бланк замовлення).',
      retP8:
        'У разі повернення товару належної якості PARTSLINE повертає кошти протягом щонайбільше 7 днів із моменту отримання товару та вашої письмової заяви. Протягом цього терміну ми залишаємо за собою право перевірити товар (згідно із законом — від 30 до 60 днів).',
      retP9:
        'Ви маєте право обміняти товар належної якості на аналогічний протягом 14 днів (не враховуючи дня покупки), якщо товар вам не підійшов. Товари з індивідуальними характеристиками, призначені виключно для покупця, обміну не підлягають. Якщо аналогічного товару немає в наявності, ви можете відмовитися від товару й вимагати повернення коштів. Якщо товар входить до комплекту, повернути можна лише весь комплект.',
      retH2: '2. Претензії щодо неякісних товарів',
      retP10:
        'Неякісний товар — це товар із дефектом, який не може гарантувати належну роботу. Він має відповідати своєму опису на сайті. Незначні відмінності у зовнішньому вигляді не є дефектом. Зовнішній вигляд, комплектність і кількість слід перевіряти під час отримання. Після отримання претензії щодо зовнішніх дефектів, кількості, комплектності чи товарного вигляду не приймаються.',
      retP11:
        'Ви маєте право відмовитися від договору купівлі-продажу, повернути неякісний товар і вимагати повернення коштів. Будь-яку вимогу слід подавати письмово через форму заяви.',
      retH3: '3. Порядок повернення товарів',
      retP12: 'Для будь-якого повернення потрібно:',
      retLiA1: 'заповнити форму заяви на повернення;',
      retLiA2: 'додати копію бланка замовлення.',
      retP13:
        'Для повернення товару належної якості: повернути в оригінальній упаковці, у повній комплектації, без дефектів, з усіма компонентами/аксесуарами, зазначеними в технічній документації.',
      retP14: 'Для повернення неякісного товару додатково потрібні:',
      retLiB1: 'довідка та висновок СТО, що підтверджують встановлення й невідповідність;',
      retLiB2: 'копія бланка замовлення та рахунку СТО;',
      retLiB3: 'копія дозволу СТО на такий вид робіт;',
      retLiB4: 'копія сертифіката відповідності на надані послуги;',
      retLiB5: 'документ, що підтверджує купівлю товару в продавця.',
      retP15:
        'Відповідно до законодавства, для товарів без гарантії продавець відповідає за дефекти, що виникли до передачі товару, якщо покупець це доведе. Для товарів на гарантії продавець не несе відповідальності, якщо дефект виник унаслідок порушення правил експлуатації, зберігання чи транспортування, дій третіх осіб або форс-мажору.',
      retP16:
        'Продавець зобов’язаний прийняти неякісний товар і за потреби перевірити його якість (до 30 днів, або 60 днів для товарів, вироблених за межами України). Якщо ремонт неможливий, на підставі висновку експертизи, наданого в установлені законом строки, товар замінюють або повністю повертають кошти протягом 10 днів із дня такої вимоги.',
      retP17:
        'Для отримання додаткової інформації та індивідуального розгляду вашої претензії надішліть письмовий запит до комерційного відділу PARTSLINE з точним описом проблеми. Ми відповімо протягом 5 робочих днів.',
    },
    pl: {
      aboutTitle: 'O nas',
      aboutP1: '🚘 **PARTSLINE** – wysokiej jakości części zamienne i profesjonalny serwis Twojego samochodu.',
      aboutP2: '**Sklep i magazyn części samochodowych**: gwarancja spokojnej przyszłości. Nasz magazyn liczy ponad 35 000 pozycji.',
      aboutP3:
        'Nasz sklep internetowy oferuje szeroki wybór części samochodowych renomowanych producentów. Znajdziesz tu wszystko, czego potrzebujesz do serwisu i naprawy pojazdu: silnik, skrzynia biegów, progi, hamulce, elektryka i wiele więcej. Współpracujemy z największymi producentami, aby zagwarantować produkty wysokiej jakości.',
      aboutH1: 'Regularnie aktualizowany katalog',
      aboutP4:
        'Nasz katalog obejmuje wiele marek i modeli i stale się powiększa. Szczegółowe opisy i dane techniczne pomagają dokonać świadomego wyboru.',
      aboutH2: 'Dlaczego warto kupować części online?',
      aboutP5:
        'Szanujemy Twój budżet: promocje, oferty specjalne i regularne rabaty. Wyszukiwanie jest proste: użyj paska wyszukiwania, skontaktuj się z doradcą lub wybierz według marki pojazdu.',
      backHome: '← Powrót na stronę główną',

      delTitle: 'INFORMACJE O DOSTAWIE',
      delP1: 'Domyślnie wysyłamy przez DHL, UPS lub Raben.',
      delFrance: 'Francja',
      delP2:
        'Dla przesyłek na terenie Francji kontynentalnej obowiązuje stała stawka **12.00 €** za zamówienie. Dostawa do francuskich departamentów zamorskich nie jest możliwa. Odbiór osobisty produktów nie jest możliwy.',
      delAbroad: 'Koszty wysyłki za granicę',
      delNote: '* brak możliwości dostawy na Wyspy Kanaryjskie, wyspy greckie, wyspy portugalskie i do DROM',
      delBulkyH: 'Dostawa towarów wielkogabarytowych',
      delBulkyP:
        'Do każdego zakupionego towaru wielkogabarytowego (oznaczonego na stronie produktu) doliczana jest dopłata, która dodaje się do standardowych kosztów dostawy. Zamawiając towary wielkogabarytowe, podaj swój numer telefonu.',
      delTimesH: 'Czas dostawy',
      delTimesP1:
        '2–4 dni robocze we Francji (jeśli towar jest w magazynie głównym) lub 4–6 dni (jeśli trzeba go zamówić z innego magazynu). W szczególnych przypadkach: 7–14 dni (podane na stronie danego produktu).',
      delTimesP2: 'Dla pozostałych krajów UE należy doliczyć 1–4 dni do czasu dostawy we Francji.',
      delTimesP3: 'Brak dostaw w soboty, niedziele i święta.',
      cDE: 'Niemcy',
      cAT: 'Austria',
      cBE: 'Belgia',
      cBG: 'Bułgaria',
      cCY: 'Cypr',
      cHR: 'Chorwacja',
      cDK: 'Dania',
      cES: 'Hiszpania*',
      cFI: 'Finlandia',
      cGR: 'Grecja*',
      cHU: 'Węgry',
      cIE: 'Irlandia',
      cIT: 'Włochy',
      cLV: 'Łotwa',
      cLT: 'Litwa',
      cLU: 'Luksemburg',
      cMT: 'Malta',
      cNL: 'Holandia',
      cPT: 'Portugalia*',
      cCZ: 'Czechy',
      cRO: 'Rumunia',
      cSK: 'Słowacja',
      cSI: 'Słowenia',
      cSE: 'Szwecja',

      retTitle: 'Zwroty i gwarancja',
      retH: 'Zasady zwrotów',
      retP1: 'Możesz zwrócić produkt w ciągu 14 dni od zakupu.',
      retP2: 'Produkt należy zwrócić nieużywany, w nienaruszonym oryginalnym opakowaniu. Produkty elektryczne nie podlegają zwrotowi.',
      retP3:
        'Przed montażem nowej części w pojeździe mechanik musi upewnić się, że jest to właściwa część. W tym celu należy wizualnie porównać starą, zdemontowaną część z nową oraz ich główne wymiary. W przypadku zaplombowanego przezroczystego opakowania należy co najmniej dokładnie porównać obie części bez otwierania opakowania, a w miarę możliwości porównać także ich główne wymiary i sprawdzić kompletność zawartości.',
      retLi1: 'Reklamacje dotyczące niekompletnej zawartości lub uszkodzeń po otwarciu zaplombowanego przezroczystego opakowania nie będą przyjmowane!',
      retLi2:
        'Po próbie montażu reklamacje dotyczące niezgodności nowej części nie będą przyjmowane, jeśli porównanie wizualne i wymiarowe można było przeprowadzić przed otwarciem.',
      retLi3:
        'Reklamacje dotyczące niezgodności nowej części w zaplombowanym przezroczystym opakowaniu nie są przyjmowane, jeśli porównanie ze starą częścią było możliwe, ale nie zostało przeprowadzone.',
      retP4:
        'Przezroczyste opakowanie pozwala mechanikowi dokładnie obejrzeć część przed otwarciem i upewnić się, że jest zgodna z oryginałem i kompletna.',
      retP5: 'Koszty zwrotu ponosi kupujący.',
      retP6:
        'Twoja przesyłka może pozostać w oddziale Nova Poshta przez 5 dni roboczych od jej dostarczenia. Po tym czasie zostanie odesłana bez uprzedzenia.',
      retH1: '1. Zwrot i wymiana towarów pełnowartościowych',
      retP7:
        'Możesz zrezygnować z zamówienia w dowolnym momencie przed jego odbiorem oraz w ciągu 14 dni od odbioru. Zwrot towaru w dobrym stanie jest możliwy, jeśli zachowano jego wygląd (nienaruszone opakowanie, plomby i etykiety), właściwości użytkowe oraz dokument potwierdzający zakup i warunki nabycia towaru (formularz zamówienia).',
      retP8:
        'W przypadku zwrotu towaru w dobrym stanie PARTSLINE zwróci pieniądze w terminie maksymalnie 7 dni od otrzymania towaru i Twojego pisemnego wniosku. W tym czasie zastrzegamy sobie prawo do sprawdzenia towaru (zgodnie z prawem — od 30 do 60 dni).',
      retP9:
        'Masz prawo wymienić towar w dobrym stanie na podobny w ciągu 14 dni (nie licząc dnia zakupu), jeśli produkt Ci nie odpowiada. Produkty o indywidualnych cechach, przeznaczone wyłącznie do użytku kupującego, nie podlegają wymianie. Jeśli podobny produkt jest niedostępny, możesz zrezygnować z produktu i zażądać zwrotu pieniędzy. Jeśli produkt wchodzi w skład zestawu, zwrot może dotyczyć wyłącznie kompletnego zestawu.',
      retH2: '2. Reklamacje towarów wadliwych',
      retP10:
        'Towar wadliwy to towar z wadą, który nie może zagwarantować prawidłowego działania. Musi on odpowiadać opisowi na stronie. Drobne różnice w wyglądzie nie stanowią wady. Wygląd, kompletność i ilość należy sprawdzić przy odbiorze. Po odbiorze reklamacje dotyczące wad zewnętrznych, ilości, kompletności lub wyglądu nie są przyjmowane.',
      retP11:
        'Masz prawo odstąpić od umowy sprzedaży, zwrócić wadliwy towar i zażądać zwrotu pieniędzy. Każde żądanie należy złożyć pisemnie za pomocą formularza wniosku.',
      retH3: '3. Procedura zwrotu towarów',
      retP12: 'Przy każdym zwrocie należy:',
      retLiA1: 'wypełnić formularz wniosku o zwrot;',
      retLiA2: 'dołączyć kopię formularza zamówienia.',
      retP13:
        'Zwrot towaru pełnowartościowego: odesłać w oryginalnym opakowaniu, kompletny, bez wad, ze wszystkimi komponentami/akcesoriami wymienionymi w dokumentacji technicznej.',
      retP14: 'Przy zwrocie towaru wadliwego należy dodatkowo dołączyć:',
      retLiB1: 'zaświadczenie i opinię warsztatu potwierdzające montaż i niezgodność;',
      retLiB2: 'kopię formularza zamówienia i faktury z warsztatu;',
      retLiB3: 'kopię uprawnień warsztatu do tego rodzaju usług;',
      retLiB4: 'kopię certyfikatu zgodności wykonanych usług;',
      retLiB5: 'dowód zakupu towaru u sprzedawcy.',
      retP15:
        'Zgodnie z przepisami, w przypadku produktów bez gwarancji sprzedawca odpowiada za wady powstałe przed dostawą, jeśli kupujący to udowodni. W przypadku produktów objętych gwarancją sprzedawca nie ponosi odpowiedzialności, jeśli wada wynika z naruszenia zasad użytkowania, przechowywania lub transportu, działania osób trzecich lub siły wyższej.',
      retP16:
        'Sprzedawca jest zobowiązany przyjąć wadliwy towar i w razie potrzeby sprawdzić jego jakość (do 30 dni lub 60 dni dla produktów wyprodukowanych poza Ukrainą). Jeśli naprawa jest niemożliwa, po przedstawieniu ekspertyzy w ustawowym terminie towar zostaje wymieniony lub pieniądze zostają zwrócone w całości w ciągu 10 dni od złożenia takiego żądania.',
      retP17:
        'Aby uzyskać dodatkowe informacje i indywidualne rozpatrzenie reklamacji, wyślij pisemne zapytanie do działu handlowego PARTSLINE, dokładnie opisując problem. Odpowiemy w ciągu 5 dni roboczych.',
    },
    ro: {
      aboutTitle: 'Despre noi',
      aboutP1: '🚘 **PARTSLINE** – Piese auto de calitate și întreținere profesională pentru mașina dvs.',
      aboutP2: '**Magazin și depozit de piese auto**: garanția unui viitor liniștit. Depozitul nostru are peste 35 000 de produse.',
      aboutP3:
        'Magazinul nostru online oferă o gamă largă de piese auto de la producători renumiți. Veți găsi tot ce vă trebuie pentru întreținerea și repararea vehiculului: motor, transmisie, praguri, frâne, instalație electrică și multe altele. Colaborăm cu cei mai mari producători pentru a garanta produse de înaltă calitate.',
      aboutH1: 'Un catalog actualizat periodic',
      aboutP4:
        'Catalogul nostru acoperă numeroase mărci și modele și se îmbogățește permanent. Descrierile detaliate și specificațiile tehnice vă ajută să faceți o alegere informată.',
      aboutH2: 'De ce să cumpărați piese online?',
      aboutP5:
        'Vă respectăm bugetul: promoții, oferte speciale și reduceri regulate. Căutarea este simplă: folosiți bara de căutare, contactați un consultant sau alegeți după marca vehiculului.',
      backHome: '← Înapoi la pagina principală',

      delTitle: 'INFORMAȚII DESPRE LIVRARE',
      delP1: 'Implicit expediem prin DHL, UPS sau Raben.',
      delFrance: 'Franța',
      delP2:
        'Pentru expedierile în Franța continentală aplicăm un tarif fix de **12.00 €** pe comandă. Livrarea în departamentele franceze de peste mări nu este posibilă. Ridicarea personală a produselor nu este posibilă.',
      delAbroad: 'Costuri de livrare în străinătate',
      delNote: '* livrarea nu este posibilă în Insulele Canare, insulele grecești, insulele portugheze și în DROM',
      delBulkyH: 'Livrarea articolelor voluminoase',
      delBulkyP:
        'Pentru fiecare articol voluminos cumpărat (indicat pe pagina produsului) se aplică un supliment care se adaugă la costul standard de livrare. La comandarea articolelor voluminoase, indicați numărul dvs. de telefon.',
      delTimesH: 'Termene de livrare',
      delTimesP1:
        '2–4 zile lucrătoare în Franța (dacă produsul este în stocul principal) sau 4–6 zile (dacă trebuie comandat din alt depozit). În cazuri speciale: 7–14 zile (indicat pe pagina produsului respectiv).',
      delTimesP2: 'Pentru celelalte țări din UE, adăugați 1–4 zile la termenul din Franța.',
      delTimesP3: 'Nu se livrează sâmbăta, duminica și în zilele de sărbătoare.',
      cDE: 'Germania',
      cAT: 'Austria',
      cBE: 'Belgia',
      cBG: 'Bulgaria',
      cCY: 'Cipru',
      cHR: 'Croația',
      cDK: 'Danemarca',
      cES: 'Spania*',
      cFI: 'Finlanda',
      cGR: 'Grecia*',
      cHU: 'Ungaria',
      cIE: 'Irlanda',
      cIT: 'Italia',
      cLV: 'Letonia',
      cLT: 'Lituania',
      cLU: 'Luxemburg',
      cMT: 'Malta',
      cNL: 'Țările de Jos',
      cPT: 'Portugalia*',
      cCZ: 'Cehia',
      cRO: 'România',
      cSK: 'Slovacia',
      cSI: 'Slovenia',
      cSE: 'Suedia',

      retTitle: 'Retururi și garanție',
      retH: 'Politica de retur',
      retP1: 'Puteți returna produsul în termen de 14 zile de la cumpărare.',
      retP2: 'Produsul trebuie returnat nefolosit și în ambalajul original intact. Produsele electrice nu se primesc înapoi.',
      retP3:
        'Înainte de a monta o piesă nouă pe un vehicul, mecanicul trebuie să se asigure că este piesa necesară. Pentru aceasta, este necesar să compare vizual piesa veche demontată cu cea nouă, precum și dimensiunile lor principale. În cazul unui ambalaj transparent sigilat, este obligatoriu ca, cel puțin, cele două piese să fie comparate atent fără a deschide ambalajul și, dacă este posibil, să fie comparate și dimensiunile principale și verificată integritatea conținutului.',
      retLi1: 'Reclamațiile privind conținutul incomplet sau deteriorările după deschiderea ambalajului transparent sigilat nu vor fi acceptate!',
      retLi2:
        'După o încercare de montare, reclamațiile privind neconformitatea unei piese noi nu vor fi acceptate dacă comparația vizuală și dimensională putea fi efectuată înainte de deschidere.',
      retLi3:
        'Reclamațiile privind neconformitatea unei piese noi în ambalaj transparent sigilat nu sunt acceptate dacă comparația cu piesa veche era posibilă, dar nu a fost efectuată.',
      retP4:
        'Ambalajul transparent permite mecanicului să examineze atent piesa înainte de deschidere și să se asigure că este conformă cu piesa originală și completă.',
      retP5: 'Costurile de retur sunt suportate de cumpărător.',
      retP6:
        'Coletul dvs. poate rămâne la agenția Nova Poshta timp de 5 zile lucrătoare de la sosire. După acest termen, va fi returnat fără preaviz.',
      retH1: '1. Returul și schimbul mărfurilor conforme',
      retP7:
        'Puteți refuza comanda în orice moment înainte de primire și în termen de 14 zile de la primire. Returul mărfurilor în stare bună este posibil dacă se păstrează aspectul lor (integritatea ambalajului, a sigiliilor și a etichetelor), proprietățile de consum, precum și un document care confirmă cumpărarea și condițiile mărfurilor respective (bonul de comandă).',
      retP8:
        'În cazul returului mărfurilor în stare bună, PARTSLINE va efectua rambursarea în cel mult 7 zile de la primirea mărfurilor și a cererii dvs. scrise. În acest interval ne rezervăm dreptul de a examina mărfurile (conform legii — între 30 și 60 de zile).',
      retP9:
        'Aveți dreptul de a schimba un produs în stare bună cu unul similar în termen de 14 zile (fără ziua cumpărării) dacă produsul nu vă convine. Produsele cu caracteristici specifice destinate exclusiv cumpărătorului nu pot fi schimbate. Dacă nu este disponibil niciun produs similar, puteți refuza produsul și solicita rambursarea. Dacă produsul face parte dintr-un set, returul poate privi doar setul complet.',
      retH2: '2. Reclamații pentru mărfuri neconforme',
      retP10:
        'O marfă neconformă este o marfă defectă care nu poate garanta buna funcționare. Ea trebuie să corespundă descrierii de pe site. Diferențele minore de aspect nu constituie un defect. Aspectul, integritatea și cantitatea trebuie verificate la primire. După primire, nu se acceptă reclamații privind defecte exterioare, cantitate, integritate sau aspect.',
      retP11:
        'Aveți dreptul de a rezilia contractul de vânzare, de a returna marfa neconformă și de a cere rambursarea. Orice cerere trebuie formulată în scris prin intermediul unui formular de cerere.',
      retH3: '3. Procedura de retur a mărfurilor',
      retP12: 'Pentru orice retur, trebuie:',
      retLiA1: 'să completați un formular de cerere de retur;',
      retLiA2: 'să atașați o copie a bonului de comandă.',
      retP13:
        'Pentru returul mărfurilor conforme: returnați în ambalajul original, complet, fără defecte, cu toate componentele/accesoriile menționate în documentația tehnică.',
      retP14: 'Pentru returul mărfurilor neconforme, adăugați:',
      retLiB1: 'un certificat și o concluzie a service-ului care atestă montarea și neconformitatea;',
      retLiB2: 'copia bonului de comandă și a facturii service-ului;',
      retLiB3: 'copia autorizației service-ului pentru acest tip de intervenție;',
      retLiB4: 'copia certificatului de conformitate pentru serviciile prestate;',
      retLiB5: 'dovada cumpărării mărfii de la vânzător.',
      retP15:
        'Conform legislației, pentru produsele fără garanție, vânzătorul răspunde pentru defectele anterioare livrării dacă cumpărătorul dovedește acest lucru. Pentru produsele în garanție, vânzătorul nu este responsabil dacă defectul rezultă din încălcarea regulilor de utilizare, depozitare sau transport, din fapta unui terț sau din forță majoră.',
      retP16:
        'Vânzătorul este obligat să accepte marfa neconformă și, dacă este necesar, să îi verifice calitatea (până la 30 de zile sau 60 de zile pentru produsele fabricate în afara Ucrainei). Dacă repararea este imposibilă, pe baza unui raport de expertiză prezentat în termenele legale, se efectuează înlocuirea sau rambursarea integrală în 10 zile de la această cerere.',
      retP17:
        'Pentru informații suplimentare și analiza individuală a reclamației dvs., trimiteți o cerere scrisă departamentului comercial PARTSLINE, descriind exact problema. Vă vom răspunde în termen de 5 zile lucrătoare.',
    },
  },
);
