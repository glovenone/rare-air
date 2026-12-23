import { questions } from "./questions.js";

// Shared everyday collections. Reuse fixed editorial IDs, never the daily schedule.
const languages = ["en","zh","es","fr","pt","de","ja","ko","ru","ar","id"];
const source = new Map(questions.map(q => [q.id, q]));
function collect(...ids) {
  return ids.flatMap(id => {
    const q = source.get(id);
    return q.answers.map(({ label, aliases, tier }, i) => ({
      tier,
      en: [label, ...aliases],
      ...Object.fromEntries(languages.slice(1).map(lang => {
        const local = q.localizations[lang];
        return [lang, [local.answers[i], ...(local.aliases?.[i] || [])]];
      })),
    }));
  });
}

function table(rows) {
  const columns = rows.trim().split("\n").map(line => line.split("|"));
  if (columns.length !== languages.length || columns.some(c => c.length !== columns[0].length)) {
    throw new Error("Incomplete practice translation");
  }
  return columns[0].map((_, i) => ({
    tier: 1 + Math.floor(i * 4 / columns[0].length),
    ...Object.fromEntries(languages.map((lang, j) => [lang, columns[j][i].split("/")])),
  }));
}

const months = table(`
January/Jan|February/Feb|March/Mar|April/Apr|May|June/Jun|July/Jul|August/Aug|September/Sep/Sept|October/Oct|November/Nov|December/Dec
一月/1月|二月/2月|三月/3月|四月/4月|五月/5月|六月/6月|七月/7月|八月/8月|九月/9月|十月/10月|十一月/11月|十二月/12月
enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre/setiembre|octubre|noviembre|diciembre
janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre
janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro
Januar/Jänner|Februar|März/Maerz|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember
1月/一月|2月/二月|3月/三月|4月/四月|5月/五月|6月/六月|7月/七月|8月/八月|9月/九月|10月/十月|11月/十一月|12月/十二月
1월/일월|2월/이월|3월/삼월|4월/사월|5월/오월|6월/유월|7월/칠월|8월/팔월|9월/구월|10월/시월|11월/십일월|12월/십이월
январь|февраль|март|апрель|май|июнь|июль|август|сентябрь|октябрь|ноябрь|декабрь
يناير/كانون الثاني|فبراير/شباط|مارس/آذار|أبريل/نيسان|مايو/أيار|يونيو/حزيران|يوليو/تموز|أغسطس/آب|سبتمبر/أيلول|أكتوبر/تشرين الأول|نوفمبر/تشرين الثاني|ديسمبر/كانون الأول
Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember
`);
const days = table(`
Monday/Mon|Tuesday/Tue/Tues|Wednesday/Wed|Thursday/Thu/Thur/Thurs|Friday/Fri|Saturday/Sat|Sunday/Sun
星期一/周一/礼拜一|星期二/周二/礼拜二|星期三/周三/礼拜三|星期四/周四/礼拜四|星期五/周五/礼拜五|星期六/周六/礼拜六|星期日/星期天/周日/周天/礼拜天/礼拜日
lunes|martes|miércoles|jueves|viernes|sábado|domingo
lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche
segunda-feira/segunda|terça-feira/terça|quarta-feira/quarta|quinta-feira/quinta|sexta-feira/sexta|sábado|domingo
Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag/Sonnabend|Sonntag
月曜日/月曜|火曜日/火曜|水曜日/水曜|木曜日/木曜|金曜日/金曜|土曜日/土曜|日曜日/日曜
월요일|화요일|수요일|목요일|금요일|토요일|일요일
понедельник|вторник|среда|четверг|пятница|суббота|воскресенье
الاثنين/الإثنين/اثنين|الثلاثاء/ثلاثاء|الأربعاء/أربعاء|الخميس/خميس|الجمعة/جمعة|السبت/سبت|الأحد/أحد
Senin|Selasa|Rabu|Kamis|Jumat|Sabtu|Minggu/Ahad
`);

const states = collect("exp-2c1d15d7c9f95e","exp-76643a0ec9fbd4","exp-c96aaffc01fdaf",
  "exp-b5186e138b28d8","exp-83aceb3b7c0785","exp-7072c46a66cf07","exp-e046d311fa631b",
  "exp-33ff8961eee508","exp-b9d46d5b83799d");
const canada = [
  ...collect("exp-36379bb015222e","exp-974c76ee5696b0","exp-33db88c2f1a6eb"),
  ...table(`
Ontario/ON|Quebec/QC/Québec|British Columbia/BC
安大略省/安省|魁北克省/魁省|不列颠哥伦比亚省/卑诗省/英属哥伦比亚省
Ontario|Quebec|Columbia Británica
Ontario|Québec|Colombie-Britannique
Ontário|Quebec|Colúmbia Britânica
Ontario|Québec|British Columbia
オンタリオ州|ケベック州|ブリティッシュコロンビア州
온타리오|퀘벡|브리티시컬럼비아
Онтарио|Квебек|Британская Колумбия
أونتاريو|كيبيك|كولومبيا البريطانية
Ontario|Quebec|British Columbia
`),
];
const signs = collect("zodiac");
const animals = collect("exp-e1baf50050622c");
const solar = collect("planets","dwarfs");
const world = collect("continents","oceans");
const greek = collect("greek");

// Additional everyday forms stay local to these collections.
function replaceNames(rows, lang, names) {
  const entries = names.split("|");
  if (entries.length !== rows.length) throw new Error(lang);
  rows.forEach((row, i) => { row[lang] = entries[i].split("/"); });
}
replaceNames(animals, "ko", "쥐|소/황소|호랑이/범|토끼|용|뱀|말|양/염소|원숭이|닭/수탉|개|돼지");
replaceNames(animals, "ja", "鼠/ねずみ/ネズミ/子|牛/うし/ウシ/丑|虎/とら/トラ/寅|兎/うさぎ/ウサギ/卯|龍/竜/たつ/タツ/辰|蛇/へび/ヘビ/巳|馬/うま/ウマ/午|羊/ひつじ/ヒツジ/未|猿/さる/サル/申|鶏/とり/ニワトリ/酉|犬/いぬ/イヌ/戌|豚/ぶた/ブタ/亥");
replaceNames(animals, "zh", "鼠/老鼠/子鼠|牛/丑牛|虎/老虎/寅虎|兔/兔子/卯兔|龙/辰龙|蛇/巳蛇|马/午马|羊/山羊/绵羊/未羊|猴/猴子/申猴|鸡/公鸡/酉鸡|狗/犬/戌狗|猪/亥猪");
replaceNames(signs, "ko", "양자리|황소자리|쌍둥이자리|게자리|사자자리|처녀자리|천칭자리|전갈자리|궁수자리/사수자리|염소자리|물병자리|물고기자리");
replaceNames(solar, "ko", "지구|화성|목성|토성|금성|수성|해왕성|천왕성|명왕성|세레스|에리스|하우메아|마케마케/마케마케이");
replaceNames(world, "ko", "아시아|아프리카|유럽|북아메리카/북미|남아메리카/남미|남극 대륙/남극|오스트레일리아/호주/오세아니아|태평양|대서양|인도양|북극해|남극해/남빙양");
world[6].en.push("Oceania");
world[6].zh.push("澳洲","澳大利亚大陆");
world[11].zh.push("南大洋","南极洋");
world[10].de = ["Arktischer Ozean","Nordpolarmeer","Nördliches Eismeer"];
animals[11].ar = ["الخنزير"];
animals[1].es.push("Buey");
animals[3].fr.push("Lapin");
animals[7].fr.push("Mouton");
animals[7].es.push("Oveja");
animals[2].id.push("Harimau");
canada[8].de = ["Nordwest-Territorien"];
canada[9].ar = ["نونافوت"];
canada[5].en.push("PE");
const shortNames = {
  California:"加州", Massachusetts:"麻省", Texas:"得克萨斯州/德州", Pennsylvania:"宾州/宾夕法尼亚",
  Florida:"佛州", "New Jersey":"新澤西州", Georgia:"乔治亚州",
  Virginia:"维吉尼亚州", Illinois:"伊利诺州", "North Carolina":"北卡", "South Carolina":"南卡",
};
const portuguese = {
  "New York":"Nova York/Nova Iorque", "New Jersey":"Nova Jersey", "New Hampshire":"Nova Hampshire",
  "North Carolina":"Carolina do Norte","South Carolina":"Carolina do Sul", "North Dakota":"Dakota do Norte",
  "South Dakota":"Dakota do Sul", "West Virginia":"Virgínia Ocidental", "New Mexico":"Novo México",
  Pennsylvania:"Pensilvânia", Hawaii:"Havaí", Mississippi:"Mississípi", Louisiana:"Luisiana", Alaska:"Alasca",
};
for (const row of [...states,...canada]) {
  const name = row.en[0];
  if (shortNames[name]) row.zh.push(...shortNames[name].split("/"));
  if (portuguese[name]) row.pt.unshift(...portuguese[name].split("/"));
  for (const lang of ["zh","ja"]) {
    row[lang].push(...row[lang].filter(s => /(?:省|州|地区|準州)$/.test(s)).map(s => s.replace(/(?:準州|省|州|地区)$/, "")));
  }
  if (states.includes(row)) row.ko.push(row.ko[0] + "주");
}
for (const row of signs) row.zh.push(row.zh[0].replace(/座$/, ""));
for (const row of [...animals,...signs,...solar,...world]) {
  if (row.ar[0].startsWith("ال")) row.ar.push(row.ar[0].slice(2));
}
for (const row of world.slice(7)) {
  for (const lang of ["es","pt"]) row[lang].push((lang === "es" ? "Océano " : "Oceano ") + row[lang][0]);
  row.fr.push("Océan " + row.fr[0]);
  row.ru.push(row.ru[0] + " океан");
}
// Arabic uses the same word for Taurus and the ox. Qualify the sign in the combined set.
const combinedSigns = signs.map(row => {
  const qualified = "برج " + row.ar[0];
  return { ...row, ar: row.en[0] === "Taurus" ? [qualified] : [qualified, ...row.ar] };
});
greek[15].ru = ["Пи"];
[..."αβγδεζηθικλμνξοπρστυφχψω"].forEach((glyph,i) => greek[i].en.push(glyph));
greek[17].en.push("ς");


// Rows are stable canonical answers, slash-separated spellings share one score.
const transport=table(`
car/automobile/auto|bus|train|bicycle/bike|airplane/aeroplane/plane|boat|ship|taxi/cab|truck/lorry|motorcycle/motorbike|subway/metro/underground|tram/streetcar|van|helicopter|ferry|scooter|sailboat|yacht|canoe|kayak|ambulance|tractor|submarine|hot air balloon/balloon|skateboard|rickshaw|sled/sledge|carriage|tricycle|glider|hovercraft|gondola|raft|monorail|snowmobile|minibus
汽车/小汽车/轿车/车|公交车/公共汽车/巴士/公交/大巴|火车/列车|自行车/单车/脚踏车|飞机/客机|船/小船|轮船/海船|出租车/的士|卡车/货车|摩托车/摩托|地铁|有轨电车|面包车|直升机/直升飞机|渡轮/渡船|滑板车|帆船|游艇|独木舟|皮划艇|救护车|拖拉机|潜艇/潜水艇|热气球/气球|滑板|人力车/黄包车|雪橇|马车|三轮车|滑翔机|气垫船|贡多拉|木筏/筏子|单轨列车|雪地摩托|小巴
coche/auto/carro|autobús/bus|tren|bicicleta/bici|avión|bote|barco|taxi|camión|motocicleta/moto|metro|tranvía|furgoneta|helicóptero|ferri/ferry|patinete|velero|yate|canoa|kayak|ambulancia|tractor|submarino|globo aerostático|monopatín|rickshaw|trineo|carruaje|triciclo|planeador|aerodeslizador|góndola|balsa|monorraíl|motonieve|minibús
voiture/auto|bus/autobus|train|vélo/bicyclette|avion|barque|bateau/navire|taxi|camion|moto|métro|tramway/tram|camionnette|hélicoptère|ferry|trottinette|voilier|yacht|canoë|kayak|ambulance|tracteur|sous-marin|montgolfière|skateboard|pousse-pousse|luge|calèche|tricycle|planeur|aéroglisseur|gondole|radeau|monorail|motoneige|minibus
carro/automóvel|ônibus/autocarro|trem/comboio|bicicleta|avião|barco|navio|táxi|caminhão/camião|moto/motocicleta|metrô|bonde/elétrico|carrinha|helicóptero|balsa|patinete|veleiro|iate|canoa|caiaque|ambulância|trator|submarino|balão de ar quente|skate|riquixá|trenó|carruagem|triciclo|planador|aerobarco|gôndola|jangada|monotrilho|moto de neve|micro-ônibus
Auto/Wagen|Bus|Zug/Bahn|Fahrrad/Rad|Flugzeug|Boot|Schiff|Taxi|Lkw/Lastwagen|Motorrad|U-Bahn|Straßenbahn|Lieferwagen|Hubschrauber|Fähre|Roller|Segelboot|Jacht|Kanu|Kajak|Krankenwagen|Traktor|U-Boot|Heißluftballon|Skateboard|Rikscha|Schlitten|Kutsche|Dreirad|Segelflugzeug|Luftkissenboot|Gondel|Floß|Einschienenbahn|Schneemobil|Kleinbus
車/自動車|バス|電車/列車|自転車|飛行機|ボート|船|タクシー|トラック|オートバイ/バイク|地下鉄|路面電車|バン|ヘリコプター|フェリー|スクーター|帆船|ヨット|カヌー|カヤック|救急車|トラクター|潜水艦|熱気球/気球|スケートボード|人力車|そり|馬車|三輪車|グライダー|ホバークラフト|ゴンドラ|いかだ|モノレール|スノーモービル|マイクロバス
자동차/차|버스|기차|자전거|비행기|보트|배|택시|트럭|오토바이|지하철|노면전차|승합차|헬리콥터|페리|스쿠터|범선|요트|카누|카약|구급차|트랙터|잠수함|열기구|스케이트보드|인력거|썰매|마차|세발자전거|글라이더|호버크래프트|곤돌라|뗏목|모노레일|스노모빌|미니버스
машина/автомобиль|автобус|поезд|велосипед|самолёт|лодка|корабль|такси|грузовик|мотоцикл|метро|трамвай|фургон|вертолёт|паром|самокат|парусник|яхта|каноэ|каяк|скорая помощь|трактор|подводная лодка|воздушный шар|скейтборд|рикша|сани|карета|трёхколёсный велосипед|планер|судно на воздушной подушке|гондола|плот|монорельс|снегоход|микроавтобус
سيارة|حافلة|قطار|دراجة هوائية/دراجة|طائرة|قارب|سفينة|سيارة أجرة|شاحنة|دراجة نارية|مترو|ترام|شاحنة صغيرة|مروحية|عبّارة|سكوتر|قارب شراعي|يخت|زورق كانو|كاياك|سيارة إسعاف|جرار|غواصة|منطاد|لوح تزلج|عربة ريكشا|مزلجة|عربة خيل|دراجة ثلاثية|طائرة شراعية|حوامة|جندول|طوف|قطار أحادي السكة|دراجة ثلجية|حافلة صغيرة
mobil|bus|kereta api/kereta|sepeda|pesawat|perahu|kapal|taksi|truk|sepeda motor/motor|kereta bawah tanah|trem|mobil van|helikopter|kapal feri|skuter|kapal layar|kapal pesiar|kano|kayak|ambulans|traktor|kapal selam|balon udara|papan luncur|becak|kereta luncur|kereta kuda|sepeda roda tiga|pesawat layang|kapal bantalan udara|gondola|rakit|monorel|mobil salju|minibus
`);
const prompts = {
  transport:"a type of vehicle|交通工具|un tipo de vehículo|un véhicule|um tipo de veículo|ein Verkehrsmittel|乗り物|교통수단|вид транспорта|وسيلة نقل|alat transportasi",
  countries:"a country that belongs to the United Nations|联合国会员国|un país miembro de la ONU|un pays membre de l’ONU|um país membro da ONU|einen Mitgliedstaat der Vereinten Nationen|国連加盟国|유엔 회원국|страну — член ООН|دولة عضوًا في الأمم المتحدة|negara anggota PBB",
  instruments:"a string, woodwind or brass instrument from a classical orchestra|常见交响乐团弦乐、木管或铜管乐器|un instrumento de cuerda, viento madera o metal de orquesta|un instrument à cordes, un bois ou un cuivre d’orchestre|um instrumento de cordas, madeira ou metal da orquestra|ein Streich-, Holzblas- oder Blechblasinstrument im Orchester|管弦楽の弦楽器・木管楽器・金管楽器|관현악단의 현악기, 목관악기 또는 금관악기|струнный, деревянный или медный духовой инструмент оркестра|آلة وترية أو نفخ خشبية أو نحاسية في الأوركسترا|alat musik gesek, tiup kayu atau tiup logam dalam orkestra",
  seasons:"a month or one of the four seasons|月份或季节|un mes o una estación del año|un mois ou une saison|um mês ou uma estação do ano|einen Monat oder eine Jahreszeit|月または四季の名前|월 또는 계절|месяц или время года|شهرًا أو فصلًا من فصول السنة|bulan atau musim",
  week:"a day of the week or one of the four seasons|星期几或季节|un día de la semana o una estación|un jour de la semaine ou une saison|um dia da semana ou uma estação|einen Wochentag oder eine Jahreszeit|曜日または四季の名前|요일 또는 계절|день недели или время года|يومًا من الأسبوع أو فصلًا من فصول السنة|hari dalam seminggu atau musim",
  months: "a month of the year|公历月份|un mes del año|un mois de l’année|um mês do ano|einen Monat|月の名前（1月〜12月）|달 이름(1~12월)|месяц года|شهرًا ميلاديًا|nama bulan Masehi",
  calendar: "a month or a day of the week|公历月份或一周中的某一天|un mes o un día de la semana|un mois ou un jour de la semaine|um mês ou um dia da semana|einen Monat oder Wochentag|月の名前または曜日|달 이름 또는 요일|месяц или день недели|شهرًا ميلاديًا أو يومًا من الأسبوع|nama bulan atau hari",
  states: "a US state|美国州名|un estado de EE. UU.|un État des États-Unis|um estado dos EUA|einen US-Bundesstaat|アメリカの州名|미국의 주 이름|штат США|ولاية أمريكية|satu negara bagian AS",
  canada: "a Canadian province or territory|加拿大的省或地区名（共13个）|una provincia o territorio de Canadá|une province ou un territoire du Canada|uma província ou território do Canadá|eine Provinz oder ein Territorium Kanadas|カナダの州または準州|캐나다의 주 또는 준주|провинцию или территорию Канады|مقاطعة أو إقليمًا كنديًا|satu provinsi atau teritori Kanada",
  north: "a US state or a Canadian province or territory|美国的州名或加拿大的省、地区名|un estado de EE. UU. o una provincia o territorio de Canadá|un État américain ou une province ou un territoire du Canada|um estado dos EUA ou uma província ou território do Canadá|einen US-Bundesstaat oder eine Provinz bzw. ein Territorium Kanadas|米国の州またはカナダの州・準州|미국의 주 또는 캐나다의 주·준주|штат США либо провинцию или территорию Канады|ولاية أمريكية أو مقاطعة أو إقليمًا كنديًا|negara bagian AS atau provinsi atau teritori Kanada",
  world: "one of the seven continents or five oceans|七大洲或五大洋的名称|uno de los siete continentes o cinco océanos|un des sept continents ou des cinq océans|um dos sete continentes ou cinco oceanos|einen der sieben Kontinente oder fünf Ozeane|七大陸または五大洋の名前|7대륙 또는 5대양의 이름|один из семи континентов или пяти океанов|إحدى القارات السبع أو أحد المحيطات الخمسة|satu dari tujuh benua atau lima samudra",
  solar: "one of the Solar System’s eight planets or five recognized dwarf planets|太阳系八大行星或五颗公认矮行星的名称|uno de los ocho planetas o cinco planetas enanos reconocidos del sistema solar|une des huit planètes ou des cinq planètes naines reconnues du Système solaire|um dos oito planetas ou cinco planetas anões reconhecidos do Sistema Solar|einen der acht Planeten oder fünf anerkannten Zwergplaneten des Sonnensystems|太陽系の8惑星または公認の5準惑星|태양계의 행성 8개 또는 공인 왜행성 5개 중 하나|одну из восьми планет или пяти признанных карликовых планет Солнечной системы|كوكبًا من الثمانية أو كوكبًا قزمًا من الخمسة المعترف بها في المجموعة الشمسية|satu dari delapan planet atau lima planet katai yang diakui di Tata Surya",
  signs: "a Western zodiac sign|西方十二星座的名称|un signo del zodiaco occidental|un signe du zodiaque occidental|um signo do zodíaco ocidental|ein westliches Sternzeichen|西洋占星術の十二星座|서양의 황도 12궁 별자리|западный знак зодиака|برجًا من الأبراج الغربية|satu zodiak Barat",
  animals: "a Chinese zodiac animal|中国十二生肖的动物名|un animal del zodiaco chino|un animal du zodiaque chinois|um animal do zodíaco chinês|ein chinesisches Tierkreiszeichen|中国の十二支の動物|중국 십이지 동물|животное китайского гороскопа|حيوانًا من الأبراج الصينية|satu hewan shio Tionghoa",
  zodiac: "a Western zodiac sign or Chinese zodiac animal|西方十二星座或中国十二生肖的名称|un signo occidental o un animal del zodiaco chino|un signe du zodiaque occidental ou un animal du zodiaque chinois|um signo ocidental ou um animal do zodíaco chinês|ein westliches Sternzeichen oder ein chinesisches Tierkreiszeichen|西洋の十二星座または中国の十二支の動物|서양의 황도 12궁 별자리 또는 중국 십이지 동물|западный знак зодиака или животное китайского гороскопа|برجًا غربيًا أو حيوانًا من الأبراج الصينية|satu zodiak Barat atau hewan shio Tionghoa",
  greek: "a Greek letter|希腊字母的名称|una letra griega|une lettre grecque|uma letra grega|einen griechischen Buchstaben|ギリシャ文字の名前|그리스 문자 이름|букву греческого алфавита|اسم حرف يوناني|nama satu huruf Yunani",
};
const request = [
  "Name #.|写出一个#。|Nombra #.|Citez #.|Diga #.|Nenne #.|#を1つ答えてください。|# 한 가지를 쓰세요.|Назовите #.|اذكر #.|Sebutkan #.",
  "Write # in English.|用英语写出一个#。|Escribe en inglés #.|Écrivez en anglais #.|Escreva em inglês #.|Schreibe # auf Englisch.|#を1つ英語で書いてください。|# 한 가지를 영어로 쓰세요.|Напишите по-английски #.|اكتب بالإنجليزية #.|Tulis dalam bahasa Inggris #.",
];

const rules = {
  mn: ["Starts with M or N|首字母为 M 或 N|Empieza por M o N|Commence par M ou N|Começa com M ou N|Beginnt mit M oder N|頭文字は M または N|첫 글자는 M 또는 N|Начинается с M или N|يبدأ بحرف M أو N|Berawalan M atau N", /^[mn]/],
  vowel: ["Starts with A, E, I, O or U|首字母为 A、E、I、O 或 U|Empieza por A, E, I, O o U|Commence par A, E, I, O ou U|Começa com A, E, I, O ou U|Beginnt mit A, E, I, O oder U|頭文字は A・E・I・O・U のいずれか|첫 글자는 A, E, I, O, U 중 하나|Начинается с A, E, I, O или U|يبدأ بأحد الأحرف A، E، I، O، U|Berawalan A, E, I, O atau U", /^[aeiou]/],
  six: ["Up to 6 letters|最多 6 个字母|Máximo 6 letras|6 lettres maximum|Até 6 letras|Höchstens 6 Buchstaben|6文字以内|6글자 이하|До 6 букв|ستة أحرف كحد أقصى|Maksimal 6 huruf", /^[a-z]{1,6}$/],
  a: ["Ends in A|以字母 A 结尾|Termina en A|Se termine par A|Termina em A|Endet mit A|末尾は A|마지막 글자는 A|Заканчивается на A|ينتهي بحرف A|Berakhiran A", /a$/],
  pair: ["Two words|由两个英文单词组成|Dos palabras|Deux mots|Duas palavras|Zwei Wörter|英単語2語|두 단어|Два слова|كلمتان|Dua kata", /^[a-z]+ [a-z]+$/],
  short: ["Up to 5 letters|最多 5 个字母|Máximo 5 letras|5 lettres maximum|Até 5 letras|Höchstens 5 Buchstaben|5文字以内|5글자 이하|До 5 букв|خمسة أحرف كحد أقصى|Maksimal 5 huruf", /^[a-z]{1,5}$/],
};

const countries=collect(...["142","150","002","019","009"].map(region=>"atlas-region-"+region));
// Region datasets are alphabetized. Do not inherit their alphabetical scores.
const common=new Set(["United States","China","United Kingdom","Canada","France","Germany","Japan","Australia","India","Brazil","Italy","Spain","Mexico","Russia"]);
const familiar=new Set(["Egypt","Greece","South Korea","Portugal","Ireland","South Africa","Argentina","Netherlands","Sweden","Thailand","New Zealand","Pakistan","Indonesia","Turkey","Türkiye","Poland","Norway","Switzerland","Singapore","Ukraine","Vietnam"]);
const uncommon=new Set(["Andorra","San Marino","Nauru","Tuvalu","Kiribati","Palau","Eswatini","Comoros","Vanuatu","Dominica","Lesotho","Suriname","Belize","Bhutan","Liechtenstein","Djibouti","Tonga"]);
for(const row of countries)row.tier=common.has(row.en[0])?1:familiar.has(row.en[0])?2:uncommon.has(row.en[0])?4:3;
const sets = {
  countries, transport,
  instruments:collect("strings","exp-1806da5f1883f7","exp-5bdcef26fda16d"),
  week:[...days,...collect("exp-5714df3d21662e")],
  seasons:[...months,...collect("exp-5714df3d21662e")],
  months, calendar: [...months, ...days], states, canada, north: [...states, ...canada],
  world, solar, signs, animals, zodiac: [...combinedSigns, ...animals], greek,
};
function make(key, english, rule) {
  const words = sets[key].flatMap(row => {
    if (!english) return [row];
    // Use full names in English spelling rounds, not postal codes, glyphs or abbreviations.
    const names = key==="countries" ? row.en.map(name=>name.normalize("NFD").replace(/[\u0300-\u036f]/g,"")).filter(name=>/^[a-z]+(?:[ -][a-z]+)*$/i.test(name)) :
      ["animals","signs","zodiac","world","transport"].includes(key) ? row.en : row.en.slice(0,1);
    const en = names.map(s => s.toLowerCase()).filter(s => !rule || rules[rule][1].test(s));
    return en.length ? [{ ...row, en }] : [];
  });
  const localizations = Object.fromEntries(languages.map((lang,i) => {
    const sentence = lang==="zh" && key==="transport" ? (english?"用英语":"")+"写出一种交通工具。" : request[Number(english)].split("|")[i].replace("#", prompts[key].split("|")[i]);
    return [lang, {
      prompt: sentence + (rule ? " " + rules[rule][0].split("|")[i] : ""),
      answers: english || !i ? [] : words.map(row => row[lang][0]),
      aliases: english || !i ? [] : words.map(row => row[lang].slice(1)),
    }];
  }));
  return {
    id: [english ? "english" : "broad", "v2", key, rule].filter(Boolean).join("-"),
    english, localizations, prompt: localizations.en.prompt,
    category: key === "instruments" ? "MUSIC" : ["countries","states","north","canada","world"].includes(key) ? "GEOGRAPHY" :
      key === "solar" ? "SPACE" : key === "greek" ? "LANGUAGE" : "EVERYDAY",
    answers: words.map(row => ({
      label: row.en[0], aliases: row.en.slice(1), tier: row.tier,
      ...(english ? { meanings: languages.map(lang => row[lang][0]) } : {}),
    })),
  };
}

export const extraBroad = Object.keys(sets).map(key => make(key, false));
export const extraEnglish = Object.keys(sets).map(key => make(key, true));
export const extraRestricted = [
  ...["mn","vowel","a","pair","six"].map(rule => make("states", true, rule)),
  make("greek", true, "a"),
  make("zodiac", true, "short"),
  make("north", true, "pair"),
];
