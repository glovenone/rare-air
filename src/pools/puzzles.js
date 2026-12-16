// Numeric practice puzzles. Each template specifies the full domain, including
// endpoints. Keep parameters in the IDs so edits never renumber unrelated games.
const range = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
const pairs = (xs, ys) => xs.flatMap(x => ys.map(y => [x, y]));
const distinct = values => [...new Set(values)].sort((a, b) => a - b);
const totals = (count, choices) => {
  let sums = [0];
  for (let i = 0; i < count; i++) sums = distinct(sums.flatMap(sum => choices.map(x => sum + x)));
  return sums;
};

export function* puzzles() {
  const seen = new Set();
  function* group(key, category, copy, cases, solve) {
    const family = "puzzle-" + key;
    for (const args of cases) {
      const answers = distinct(solve(...args));
      if (answers.length < 4 || answers.length > 60 || seen.has(answers.join())) continue;
      seen.add(answers.join());
      const prompts = copy.split("|").map(line => line.replace(/@([012])/g, (_, i) => args[i]));
      yield { id: family + "-" + args.join("-"), family, category, prompts,
        rows: answers.map(n => Array(11).fill(String(n))) };
    }
  }
  const single = values => values.map(x => [x]);
  const twoDigits = range(10, 99);
  const digits = n => [Math.floor(n / 10), n % 10];
  yield* group("sum", "MATH",
    "Give a two-digit number whose digits add up to @0.|写出各位数字之和为 @0 的两位数。|Da un número de dos cifras que sumen @0.|Donnez un nombre à deux chiffres dont la somme vaut @0.|Dê um número de dois algarismos cuja soma seja @0.|Nenne eine zweistellige Zahl mit Quersumme @0.|各桁の和が@0になる2桁の数は？|각 자리의 합이 @0인 두 자리 수는?|Назовите двузначное число с суммой цифр @0.|اذكر عددًا من رقمين مجموعهما @0.|Sebutkan bilangan dua digit dengan jumlah digit @0.",
    single(range(4, 15)), s => twoDigits.filter(n => digits(n).reduce((a,b) => a+b) === s));
  yield* group("gap", "MATH",
    "Give a two-digit number whose digits differ by @0.|写出两个数字相差 @0 的两位数。|Da un número de dos cifras cuya diferencia sea @0.|Donnez un nombre à deux chiffres dont l’écart vaut @0.|Dê um número de dois algarismos com diferença de @0 entre eles.|Nenne eine zweistellige Zahl mit Ziffernabstand @0 (Differenz der Ziffern).|各桁の差が@0になる2桁の数は？|두 자리 숫자의 차가 @0인 두 자리 수는?|Назовите двузначное число с разностью цифр по модулю @0.|اذكر عددًا من رقمين الفرق المطلق بينهما @0.|Sebutkan bilangan dua digit dengan selisih digit @0.",
    single(range(0, 7)), g => twoDigits.filter(n => Math.abs(digits(n)[0] - n % 10) === g));
  yield* group("contains", "MATH",
    "Give a two-digit multiple of @0 containing the digit @1.|写出含数字 @1 且是 @0 的倍数的两位数。|Da un múltiplo de @0 de dos cifras que contenga el dígito @1.|Donnez un multiple de @0 à deux chiffres contenant le chiffre @1.|Dê um múltiplo de @0 com dois algarismos que contenha o dígito @1.|Nenne ein zweistelliges Vielfaches von @0 mit der Ziffer @1.|数字の@1を含む2桁の@0の倍数は？|숫자 @1이 들어가는 두 자리 @0의 배수는?|Назовите двузначное число, кратное @0, с цифрой @1.|اذكر عددًا من رقمين من مضاعفات @0 يحتوي على الرقم @1.|Sebutkan kelipatan @0 dua digit yang memuat angka @1.",
    pairs(range(2,9),range(0,9)), (k,d) => twoDigits.filter(n => n%k === 0 && digits(n).includes(d)));
  yield* group("remainder", "MATH",
    "Give a two-digit number that leaves remainder @1 when divided by @0.|写出除以 @0 余 @1 的两位数。|Da un número de dos cifras que al dividirlo entre @0 deje resto @1.|Donnez un nombre à deux chiffres dont la division par @0 donne un reste de @1.|Dê um número de dois algarismos que dividido por @0 deixe resto @1.|Welche zweistellige Zahl ergibt bei Division durch @0 den Rest @1?|@0で割ると@1余る2桁の数は？|@0으로 나눌 때 나머지가 @1인 두 자리 수는?|Какое двузначное число при делении на @0 даёт остаток @1?|اذكر عددًا من رقمين باقي قسمته على @0 يساوي @1.|Sebutkan bilangan dua digit yang jika dibagi @0 bersisa @1.",
    range(3,10).flatMap(k => pairs([k],range(1,k-1))), (k,r) => twoDigits.filter(n => n%k === r));
  yield* group("teams", "SPORT",
    "Split @0 runners into equal teams, no leftovers. How many teams are possible (at least 2 teams of at least 2)?|@0 名跑者平均分队，无人剩下。至少两队，每队至少两人，可以分几队？|Reparte @0 atletas en equipos iguales sin que sobre nadie. ¿Cuántos equipos (mínimo 2 de al menos 2)?|Répartissez @0 coureurs en équipes égales sans reste. Combien d’équipes (au moins 2 de 2 ou plus) ?|Divida @0 atletas em equipes iguais sem sobras. Quantas equipes (mínimo 2 de pelo menos 2)?|@0 Läufer bilden gleich große Teams ohne Rest. Wie viele Teams (mindestens 2 mit je mindestens 2 Personen)?|@0人を余りなく同人数のチームに分けます。各2人以上で何チーム作れる？（2チーム以上）|선수 @0명을 남김없이 같은 인원으로 나누면 몇 팀이 될까요? (2팀 이상, 팀당 2명 이상)|@0 бегунов делят поровну без остатка. Сколько команд возможно (минимум 2 команды по 2 или более человек)?|وزّع @0 عداءً بالتساوي دون باقٍ. كم فريقًا يمكن تكوينه (فريقان على الأقل ولاعبان على الأقل في كل فريق)؟|Bagi @0 pelari menjadi tim sama besar tanpa sisa. Berapa tim yang mungkin (minimal 2 tim, masing-masing minimal 2 orang)?",
    single(range(12,120)), n => range(2,Math.floor(n/2)).filter(k => n%k===0));
  yield* group("tiles", "GAMES",
    "Make a rectangle of @0 unit squares in whole rows and columns. Give a possible perimeter.|用 @0 个单位正方形按行列拼成矩形，周长可以是多少？|Forma un rectángulo con @0 cuadrados de lado 1 en filas y columnas. Da un perímetro posible.|Avec @0 carrés de côté 1 en lignes et colonnes, formez un rectangle. Quel périmètre est possible ?|Forme um retângulo com @0 quadrados de lado 1 em linhas e colunas. Dê um perímetro possível.|Lege @0 Einheitsquadrate in Reihen und Spalten als Rechteck. Welcher Umfang ist möglich?|一辺1の正方形@0枚を縦横に並べて長方形にすると、周の長さは？|한 변이 1인 정사각형 @0개를 격자로 놓아 만든 직사각형의 가능한 둘레는?|Из @0 единичных квадратов сложили прямоугольник по сетке. Каким может быть периметр?|رتب @0 مربعًا طول ضلع كل منها 1 في صفوف وأعمدة لتكوين مستطيل. ما محيطه الممكن؟|Susun @0 persegi bersisi 1 dalam baris dan kolom menjadi persegi panjang. Berapa keliling yang mungkin?",
    single(range(12,160)), n => range(1,Math.floor(Math.sqrt(n))).filter(k => n%k===0).map(k => 2*(k+n/k)));
  yield* group("dice", "GAMES",
    "Roll @0 dice numbered 1–@1. Give a possible sum.|掷 @0 枚点数为 1 到 @1 的骰子，总和可以是多少？|Lanza @0 dados numerados del 1 al @1. Da una suma posible.|Lancez @0 dés numérotés de 1 à @1. Donnez une somme possible.|Lance @0 dados numerados de 1 a @1. Dê uma soma possível.|@0 Würfel mit Zahlen von 1 bis @1. Welche Summe ist möglich?|1から@1までの目のサイコロ@0個の合計は？|1부터 @1까지 적힌 주사위 @0개의 가능한 합은?|Бросили кубики с числами от 1 до @1, всего @0 штук. Какая сумма возможна?|نرمي @0 من أحجار النرد المرقمة من 1 إلى @1. ما مجموع محتمل؟|Lempar @0 dadu bernomor 1 hingga @1. Berapa jumlah yang mungkin?",
    pairs(range(2,7),[4,6,8,10,12,20]), (n,k) => totals(n,range(1,k)));
  yield* group("product", "GAMES",
    "Multiply the rolls of two dice (1–@0 and 1–@1). Give a possible product.|将两枚骰子（1 到 @0 和 1 到 @1）的点数相乘，积可以是多少？|Multiplica dos dados (1 a @0 y 1 a @1). Da un producto posible.|Multipliez les résultats de deux dés (1 à @0 et 1 à @1). Quel produit est possible ?|Multiplique os resultados de dois dados (1 a @0 e 1 a @1). Dê um produto possível.|Zwei Würfel (1 bis @0 und 1 bis @1). Welches Produkt der Augenzahlen ist möglich?|2個のサイコロ（1〜@0と1〜@1）の目の積は？|주사위 두 개(1~@0, 1~@1)의 눈을 곱하면 가능한 값은?|Перемножьте результаты двух бросков (1–@0 и 1–@1). Какое произведение возможно?|اضرب نتيجتي حجرَي نرد (من 1 إلى @0 ومن 1 إلى @1). ما ناتج ممكن؟|Kalikan hasil dua dadu (1 sampai @0 dan 1 sampai @1). Berapa hasil yang mungkin?",
    pairs([4,6,8,10,12],[4,6,8,10,12,20]).filter(([a,b]) => a<=b),
    (a,b) => pairs(range(1,a),range(1,b)).map(([x,y]) => x*y));
  yield* group("cards", "GAMES",
    "Draw @0 different cards from cards numbered 1 through @1. Give a possible sum.|从编号 1 到 @1 的卡片中抽取 @0 张不同的卡片，编号之和可以是多少？|Saca @0 cartas distintas numeradas del 1 al @1. Da una suma posible.|Tirez @0 cartes différentes parmi celles numérotées de 1 à @1. Quelle somme est possible ?|Tire @0 cartas diferentes de um conjunto numerado de 1 a @1. Dê uma soma possível.|Ziehe @0 verschiedene Karten aus den Nummern 1 bis @1. Welche Summe ist möglich?|1〜@1のカードから異なる@0枚を引くと合計は？|1부터 @1까지 번호가 붙은 카드 중 서로 다른 @0장을 뽑으면 가능한 합은?|Из карт с номерами от 1 до @1 выбрали @0 разных. Какая сумма возможна?|اختر @0 بطاقات مختلفة من بطاقات مرقمة من 1 إلى @1. ما مجموع ممكن؟|Ambil @0 kartu berbeda dari kartu bernomor 1 sampai @1. Berapa jumlah yang mungkin?",
    range(3,7).flatMap(n => pairs([n],range(n+2,n+Math.floor(59/n)))), (n,k) => {
      // Increment the largest card until it reaches its limit, then the next.
      // This visits every integer sum between the two extreme hands.
      return range(n*(n+1)/2,n*(2*k-n+1)/2);
    });
  yield* group("league", "SPORT",
    "After @0 matches worth @1 points per win, 1 per draw and 0 per loss, give a possible total.|打 @0 场比赛，胜得 @1 分，平得 1 分，负得 0 分。总分可以是多少？|En @0 partidos se dan @1 puntos por victoria, 1 por empate y 0 por derrota. Da un total posible.|Après @0 matchs (@1 points par victoire, 1 par nul, 0 par défaite), quel total est possible ?|Em @0 jogos, vitória vale @1 pontos, empate 1 e derrota 0. Dê um total possível.|@0 Spiele, Sieg @1 Punkte, Remis 1, Niederlage 0. Welche Gesamtpunktzahl ist möglich?|@0試合で勝ち@1点、引き分け1点、負け0点。合計は？|@0경기에서 승리 @1점, 무승부 1점, 패배 0점이면 가능한 총점은?|Матчей сыграно @0. Победа даёт @1 очков, ничья 1, поражение 0. Какая сумма возможна?|بعد @0 مباريات، للفوز @1 نقاط وللتعادل نقطة وللخسارة صفر. ما مجموع ممكن؟|Dalam @0 laga, menang @1 poin, seri 1, kalah 0. Berapa total yang mungkin?",
    pairs(range(2,14),[3,4,5]), (n,k) => totals(n,[0,1,k]));
  yield* group("baskets", "SPORT",
    "Score exactly @0 points using only 2- and 3-point shots. How many shots went in?|只投中两分球和三分球，恰好得 @0 分。可能投中了几球？|Anota @0 puntos solo con canastas de 2 y 3 puntos. ¿Cuántas canastas pudieron entrar?|Marquez @0 points uniquement avec des paniers à 2 et 3 points. Combien de paniers réussis ?|Faça @0 pontos só com cestas de 2 e 3 pontos. Quantas cestas foram feitas?|@0 Punkte nur mit Zwei- und Dreipunktewürfen. Wie viele Treffer sind möglich?|2点と3点のシュートだけで@0点。成功した本数は？|2점과 3점 슛만으로 @0점을 냈다면 성공한 슛 수는?|Набрано @0 очков только двух- и трёхочковыми бросками. Сколько попаданий возможно?|سجلت @0 نقطة برميات ناجحة من نقطتين أو ثلاث فقط. كم رمية ناجحة محتملة؟|Cetak @0 poin hanya dengan tembakan 2 dan 3 poin. Berapa tembakan yang masuk?",
    single(range(18,90)), n => range(Math.ceil(n/3), Math.floor(n/2)));
  yield* group("bus", "EVERYDAY",
    "A bus leaves at 09:@0 and every @1 minutes after. Give a departure minute before 10:00 (include the first).|公交车从 9 点 @0 分起每 @1 分钟发车。写出 10 点前一次发车的分钟数（含首班）。|Un bus sale a las 09:@0 y cada @1 minutos después. Da el minuto de una salida antes de las 10, incluida la primera.|Un bus part à 9 h @0 puis toutes les @1 minutes. Donnez la minute d’un départ avant 10 h, premier inclus.|Um ônibus sai às 09:@0 e depois a cada @1 minutos. Dê o minuto de uma saída antes das 10, incluindo a primeira.|Ab 09:@0 Uhr fährt alle @1 Minuten ein Bus. Nenne die Minute einer Abfahrt vor 10 Uhr, auch der ersten.|9時@0分から@1分おきにバスが出ます。初便を含め10時前の発車は何分？|9시 @0분부터 @1분마다 버스가 출발해요. 첫차를 포함해 10시 전 출발 시각은 몇 분인가요?|Автобус идёт с 09:@0 каждые @1 минут. Назовите минуту отправления до 10 часов, включая первый рейс.|تنطلق الحافلة الساعة 09:@0 ثم كل @1 دقيقة. اذكر دقيقة انطلاق قبل العاشرة بما فيها الأولى.|Bus berangkat pukul 09:@0 lalu setiap @1 menit. Sebutkan menit keberangkatan sebelum pukul 10, termasuk yang pertama.",
    pairs([10,12,15,18,20,25,30],[4,5,6,7,8,9,10,12,15]), (m,k) => range(m,59).filter(x => (x-m)%k===0));
  yield* group("change", "EVERYDAY",
    "Start with @0 coins. Each snack costs @1 coins. After buying at least one, how many coins could remain?|有 @0 枚硬币，每份零食 @1 枚。至少买一份，可能还剩几枚？|Tienes @0 monedas. Cada bocadillo cuesta @1. Si compras al menos uno, ¿cuántas monedas pueden quedar?|Vous avez @0 pièces. Chaque goûter coûte @1 pièces. Après au moins un achat, combien peut-il en rester ?|Você tem @0 moedas. Cada lanche custa @1. Após comprar pelo menos um, quantas moedas podem sobrar?|Du hast @0 Münzen. Ein Snack kostet @1 Münzen. Wie viele bleiben nach mindestens einem Kauf übrig?|コイン@0枚で1個@1枚のお菓子を1個以上買うと残りは何枚？|동전 @0개로 하나에 @1개인 간식을 하나 이상 사면 몇 개가 남을까요?|У вас @0 монет. Цена булочки — @1 монет. Сколько монет может остаться после покупки хотя бы одной булочки?|معك @0 قطعة نقدية وثمن كل وجبة @1 قطع. كم قطعة قد تبقى بعد شراء وجبة واحدة على الأقل؟|Ada @0 koin. Harga satu camilan @1 koin. Setelah membeli setidaknya satu, berapa koin yang mungkin tersisa?",
    pairs([20,25,30,40,50,60,75,100],[2,3,4,5,6,7,8,9,10,12,15]), (n,k) => range(1,Math.floor(n/k)).map(i => n-i*k));
  yield* group("journey", "EVERYDAY",
    "Travel at @0 km/h for @1 to @2 whole hours. Give a possible distance in km.|时速 @0 公里，行驶 @1 到 @2 个整小时，可能走了多少公里？|A @0 km/h durante entre @1 y @2 horas enteras, ¿cuántos km puedes recorrer?|À @0 km/h pendant @1 à @2 heures entières, combien de km peut-on parcourir ?|A @0 km/h por @1 a @2 horas inteiras, quantos km é possível percorrer?|@1 bis @2 volle Stunden mit @0 km/h. Wie viele km sind möglich?|時速@0kmで@1〜@2時間（整数）進むと何km？|시속 @0km로 @1~@2시간(정수) 이동하면 몇 km일까요?|Скорость @0 км/ч, в пути от @1 до @2 целых часов. Сколько км можно проехать?|بسرعة @0 كم/ساعة لمدة من @1 إلى @2 ساعات كاملة، ما المسافة الممكنة بالكيلومترات؟|Dengan kecepatan @0 km/jam selama @1 hingga @2 jam bulat, berapa km jarak yang mungkin?",
    [4,5,8,10,12,15,18,20,25,30,40,50,60,70,80,90].flatMap(v => [[v,1,6],[v,3,10]]), (v,a,b) => range(a,b).map(h => v*h));
  yield* group("coins", "EVERYDAY",
    "Each of @0 coins is worth 2 or @1. Give a possible total value.|@0 枚硬币每枚面值为 2 或 @1，总面值可以是多少？|Cada una de @0 monedas vale 2 o @1. Da un total posible.|Chacune des @0 pièces vaut 2 ou @1. Quel total est possible ?|Cada uma de @0 moedas vale 2 ou @1. Dê um total possível.|@0 Münzen sind je 2 oder @1 wert. Welcher Gesamtwert ist möglich?|額面が2か@1の硬貨@0枚の合計額は？|가치가 각각 2 또는 @1인 동전 @0개의 가능한 총액은?|Монет всего @0, номинал каждой 2 или @1. Какая сумма возможна?|لدينا @0 عملات قيمة كل منها 2 أو @1. ما مجموع ممكن؟|Ada @0 koin, masing-masing bernilai 2 atau @1. Berapa total yang mungkin?",
    pairs(range(4,13),[4,5,8,10,20]), (n,k) => totals(n,[2,k]));
  yield* group("garden", "MATH",
    "A rectangle with positive integer sides has perimeter @0. Give a possible area.|矩形边长为正整数，周长为 @0，面积可以是多少？|Rectángulo de lados enteros positivos y perímetro @0. Da un área posible.|Rectangle de côtés entiers positifs et de périmètre @0. Quelle aire est possible ?|Retângulo de lados inteiros positivos e perímetro @0. Dê uma área possível.|Rechteck mit positiven ganzzahligen Seitenlängen und Umfang @0. Welche Fläche ist möglich?|辺の長さが正の整数で周の長さが@0の長方形の面積は？|변의 길이가 양의 정수이고 둘레가 @0인 직사각형의 가능한 넓이는?|У прямоугольника стороны целые положительные, периметр @0. Какой может быть площадь?|مستطيل أطوال أضلاعه أعداد صحيحة موجبة ومحيطه @0. ما مساحة ممكنة؟|Persegi panjang dengan sisi bilangan bulat positif berkeliling @0. Berapa luas yang mungkin?",
    single(range(8,48).map(n => 2*n)), p => range(1,Math.floor(p/4)).map(a => a*(p/2-a)));
  yield* group("exchange", "GAMES",
    "Pack all @0 gems into bags of @1 or @2 gems each. Give a possible bag count.|把 @0 颗宝石全部分装，每包 @1 或 @2 颗。可以装几包？|Reparte @0 gemas en bolsas de @1 o @2 sin sobras. ¿Cuántas bolsas son posibles?|Répartissez @0 gemmes en sacs de @1 ou @2 sans reste. Combien de sacs peut-on remplir ?|Distribua @0 gemas em sacos de @1 ou @2 sem sobras. Quantos sacos são possíveis?|Verteile @0 Edelsteine restlos auf Beutel mit je @1 oder @2 Steinen. Wie viele Beutel sind möglich?|宝石@0個を@1個か@2個ずつ余りなく袋に入れると何袋？|보석 @0개를 @1개 또는 @2개씩 남김없이 담으면 몇 봉지일까요?|Разложите @0 камней по @1 или @2 в пакет без остатка. Сколько пакетов возможно?|وزّع @0 جوهرة في أكياس من @1 أو @2 دون باقٍ. كم كيسًا يمكن ملؤه؟|Bagikan @0 permata ke kantong berisi @1 atau @2 tanpa sisa. Berapa kantong yang mungkin?",
    range(5,18).flatMap(i => [[6*i,2,5],[6*i,3,5],[6*i,3,6],[6*i,2,7]]),
    (n,a,b) => range(0,Math.floor(n/b)).filter(i => (n-b*i)%a===0).map(i => i+(n-b*i)/a));
  yield* group("target", "SPORT",
    "Exactly @0 hits, each scoring 1, @1 or 10. Give a possible total.|恰好命中 @0 次，每次得 1、@1 或 10 分，总分可以是多少？|Con @0 aciertos de 1, @1 o 10 puntos cada uno, da un total posible.|Avec @0 réussites à 1, @1 ou 10 points chacune, quel total est possible ?|Com @0 acertos de 1, @1 ou 10 pontos cada, dê um total possível.|@0 Treffer mit je 1, @1 oder 10 Punkten. Welche Summe ist möglich?|@0回の得点が各1点、@1点、10点のいずれかなら合計は？|@0번 명중해 매번 1점, @1점 또는 10점을 얻었다면 가능한 총점은?|Всего @0 попаданий по 1, @1 или 10 очков. Какая сумма возможна?|عدد الإصابات @0 وقيمة كل منها 1 أو @1 أو 10 نقاط. ما مجموع ممكن؟|Tepat @0 kali mengenai sasaran, masing-masing bernilai 1, @1, atau 10. Berapa total yang mungkin?",
    pairs(range(2,8),range(2,9)), (n,k) => totals(n,[1,k,10]));
  yield* group("clock", "EVERYDAY",
    "In 24-hour time, give an hour (0–23) that becomes a multiple of @0 (including 0) after @1 hours.|按 24 小时制，哪个钟点（0 到 23）再过 @1 小时是 @0 的倍数？（含 0）|Da una hora (0 a 23) que tras @1 horas sea múltiplo de @0, incluido 0.|Donnez une heure (0 à 23) qui, @1 heures plus tard, devient un multiple de @0, 0 compris.|Dê uma hora (0 a 23) que após @1 horas seja múltiplo de @0, incluindo 0.|Welche Stunde (0 bis 23) ergibt nach @1 Stunden ein Vielfaches von @0, einschließlich 0?|@1時間後が@0の倍数（0を含む）になる時刻は何時？（0〜23時）|@1시간 뒤에 @0의 배수(0 포함)가 되는 시각은 몇 시일까요? (0~23시)|Назовите час (0–23), который через @1 ч станет кратным @0, включая 0.|اذكر ساعة من 0 إلى 23 تصبح بعد @1 ساعات من مضاعفات @0 بما فيها الصفر.|Sebutkan jam (0–23) yang setelah @1 jam menjadi kelipatan @0, termasuk 0.",
    pairs(range(2,7),range(2,12)), (k,t) => range(0,23).filter(h => ((h+t)%24)%k===0));
  yield* group("hops", "GAMES",
    "Start at @0. Move exactly @1 times, each time +3 or −2. Give a possible finish.|从 @0 出发，恰好走 @1 步，每步加 3 或减 2，终点可以是多少？|Desde @0 haz @1 pasos, cada uno de +3 o −2. Da un resultado posible.|Partez de @0 et faites @1 pas de +3 ou −2. Quel résultat est possible ?|Parta de @0 e dê @1 passos de +3 ou −2. Dê um resultado possível.|Starte bei @0. Mache @1 Schritte von je +3 oder −2. Welche Endzahl ist möglich?|@0から毎回3を足すか2を引き、@1回後の数は？|@0에서 시작해 3 더하기 또는 2 빼기를 @1번 하면 가능한 결과는?|Старт с @0. Сделайте @1 шагов, каждый +3 или −2. Какой итог возможен?|ابدأ من @0 وتحرك @1 خطوات، في كل مرة أضف 3 أو اطرح 2. ما ناتج ممكن؟|Mulai dari @0. Lakukan @1 langkah, tiap kali tambah 3 atau kurangi 2. Sebutkan hasil yang mungkin.",
    pairs([20,25,30,40,50,75,100],range(3,9)), (s,n) => totals(n,[3,-2]).map(d => s+d));
}
