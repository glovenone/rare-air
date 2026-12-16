import { lexicon } from "../flight-lexicon.js";

// English spellings are part of the clues. Answers may be given in the
// player's language. Keep the lexicon's existing order and synonym groups.
const groups = lexicon.map((block, group) => block.split("\n").map(line => {
  const [english, , ...translations] = line.split("|");
  const word = english.split("/")[0].toUpperCase();
  return { word, group, row: [english, ...translations] };
}));
const headwords = groups.flat().filter(({word}) => /^[A-Z]{4,10}$/.test(word));
const topics = [
  "Fruit|水果|Frutas|Fruits|Frutas|Obst|果物|과일|Фрукты|فواكه|Buah",
  "Vegetables|蔬菜|Verduras|Légumes|Verduras e legumes|Gemüse|野菜|채소|Овощи|خضار|Sayuran",
  "Mammals|哺乳动物|Mamíferos|Mammifères|Mamíferos|Säugetiere|哺乳類|포유류|Млекопитающие|ثدييات|Mamalia",
  "Birds|鸟类|Aves|Oiseaux|Aves|Vögel|鳥類|새|Птицы|طيور|Burung",
].map(s => s.split("|"));

function reverse(word) {
  return [...word].reverse().join("");
}
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const codes = [
  ["reverse", reverse,
    "Read one backwards|倒着读出一个词|Lee una palabra al revés|Lisez un mot à l’envers|Leia uma palavra de trás para frente|Lies ein Wort rückwärts|1語を逆から読もう|한 단어를 거꾸로 읽으세요|Прочитайте одно слово наоборот|اقرأ كلمة بالعكس|Baca satu kata dari belakang"],
  ["pairs", w => w.replace(/(.)(.)/g, "$2$1"),
    "Swap each pair from the left (BADC → ABCD)|从左起每两个字母互换（BADC → ABCD）|Intercambia cada par desde la izquierda (BADC → ABCD)|Inversez chaque paire depuis la gauche (BADC → ABCD)|Inverta cada par da esquerda para a direita (BADC → ABCD)|Vertausche jedes Paar von links (BADC → ABCD)|左から2文字ずつ入れ替えよう（BADC → ABCD）|왼쪽부터 두 글자씩 맞바꾸세요 (BADC → ABCD)|Поменяйте буквы в каждой паре слева направо (BADC → ABCD)|بدّل حرفي كل زوج بدءًا من اليسار (BADC → ABCD)|Tukar tiap pasangan dari kiri (BADC → ABCD)"],
  ["ends", w => w.at(-1) + w.slice(1,-1) + w[0],
    "Swap the first and last letters|首尾字母互换|Intercambia la primera y la última letra|Échangez la première et la dernière lettre|Troque a primeira e a última letra|Tausche den ersten und letzten Buchstaben|最初と最後の文字を入れ替えよう|첫 글자와 끝 글자를 맞바꾸세요|Поменяйте первую и последнюю буквы местами|بدّل الحرف الأول بالأخير|Tukar huruf pertama dan terakhir"],
  ["rotate", w => w.slice(1) + w[0],
    "Move the last letter to the front|把末尾字母移到开头|Pasa la última letra al principio|Placez la dernière lettre au début|Mova a última letra para o início|Setze den letzten Buchstaben an den Anfang|最後の文字を先頭に移そう|끝 글자를 맨 앞으로 옮기세요|Перенесите последнюю букву в начало|انقل الحرف الأخير إلى البداية|Pindahkan huruf terakhir ke depan"],
  ["weave", w => [...w].filter((_,i) => !(i%2)).join("") + [...w].filter((_,i) => i%2).join(""),
    "Interleave the two parts (ACE + BD → ABCDE)|交替取字母（ACE + BD → ABCDE）|Intercala las dos partes (ACE + BD → ABCDE)|Entrelacez les deux parties (ACE + BD → ABCDE)|Intercale as duas partes (ACE + BD → ABCDE)|Verzahne beide Teile (ACE + BD → ABCDE)|交互に文字を取ろう（ACE + BD → ABCDE）|두 부분을 번갈아 읽으세요 (ACE + BD → ABCDE)|Чередуйте буквы двух частей (ACE + BD → ABCDE)|تناوب بين الجزأين (ACE + BD → ABCDE)|Selang-selingkan kedua bagian (ACE + BD → ABCDE)"],
  ["odd", w => [...w].map((c,i) => c + alphabet[(i*7 + c.charCodeAt(0)) % 26]).join(""),
    "Read letters 1, 3, 5…|读取第 1、3、5… 个字母|Lee las letras 1, 3, 5…|Lisez les lettres 1, 3, 5…|Leia as letras 1, 3, 5…|Lies die Buchstaben 1, 3, 5…|1、3、5…番目の文字を読もう|1, 3, 5…번째 글자를 읽으세요|Читайте буквы 1, 3, 5…|اقرأ الأحرف 1، 3، 5…|Baca huruf ke-1, 3, 5…"],
  ["shift", w => [...w].map(c => alphabet[(alphabet.indexOf(c)+1)%26]).join(""),
    "Go back one letter (B → A, A → Z)|每个字母往前移一位（B → A，A → Z）|Retrocede una letra (B → A, A → Z)|Reculez d’une lettre (B → A, A → Z)|Volte uma letra (B → A, A → Z)|Gehe einen Buchstaben zurück (B → A, A → Z)|各文字を1つ戻そう（B → A、A → Z）|각 글자를 한 칸씩 되돌리세요 (B → A, A → Z)|Сдвиньте каждую букву на шаг назад (B → A, A → Z)|ارجع حرفًا واحدًا (B → A, A → Z)|Mundurkan tiap huruf satu langkah (B → A, A → Z)"],
  ["number", w => [...w].map(c => alphabet.indexOf(c)+1).join("-"),
    "Decode one word|破译一个词|Descifra una palabra|Déchiffrez un mot|Decifre uma palavra|Entschlüssele ein Wort|1語を解読しよう|단어 하나를 해독하세요|Расшифруйте одно слово|فك شفرة كلمة|Pecahkan satu kata", "A=1, B=2 … Z=26"],
  ["mirror", w => [...w].map(c => alphabet[25-alphabet.indexOf(c)]).join(""),
    "Mirror the alphabet|按字母表对称替换|Invierte el alfabeto|Inversez l’alphabet|Inverta o alfabeto|Spiegle das Alphabet|アルファベットを逆順に対応させよう|알파벳을 역순으로 대응시키세요|Отразите алфавит|اعكس ترتيب الأبجدية|Balik urutan alfabet", "A↔Z, B↔Y … M↔N"],
];

// Each list is a closed choice. Only the displayed spelling is tested.
const filters = [
  ["even", w => w.length % 2 === 0,
    "Even length|字母数为偶数|Longitud par|Nombre pair de lettres|Número par de letras|Gerade Buchstabenzahl|文字数が偶数|글자 수가 짝수|Чётное число букв|عدد أحرف زوجي|Jumlah huruf genap"],
  ["unique", w => new Set(w).size === w.length,
    "No repeated letters|没有重复字母|Sin letras repetidas|Sans lettre répétée|Sem letras repetidas|Ohne doppelte Buchstaben|同じ文字がない|중복 글자 없음|Без повторяющихся букв|بلا أحرف مكررة|Tanpa huruf berulang"],
  ["double", w => /(.)\1/.test(w),
    "Two identical letters together|相邻的两个字母相同|Dos letras iguales seguidas|Deux lettres identiques de suite|Duas letras iguais seguidas|Zwei gleiche Buchstaben in Folge|同じ文字が連続|같은 글자가 연속|Две одинаковые буквы подряд|حرفان متطابقان متتاليان|Dua huruf sama berurutan"],
  ["vowels", w => w.replace(/[^AEIOU]/g,"").length === 2,
    "Exactly two vowels (AEIOU, count repeats)|恰有两个元音字母（AEIOU，重复也计数）|Dos vocales en total (AEIOU, con repeticiones)|Deux voyelles au total (AEIOU, répétitions incluses)|Duas vogais ao todo (AEIOU, contando repetições)|Genau zwei Vokale (AEIOU, Wiederholungen mitzählen)|母音が計2文字（AEIOU、重複も数える）|모음이 총 2개 (AEIOU, 중복 포함)|Ровно две гласные (AEIOU, включая повторы)|حرفا علة بالضبط (AEIOU مع التكرار)|Tepat dua vokal (AEIOU, termasuk pengulangan)"],
  ["order", w => w[0] < w.at(-1),
    "First letter precedes last in A–Z|首字母在字母表中排在末字母之前|Primera letra anterior a la última en A–Z|Initiale avant la dernière lettre dans A–Z|Primeira letra antes da última em A–Z|Erster Buchstabe vor dem letzten im Alphabet|先頭の文字が末尾よりアルファベット順で先|첫 글자가 끝 글자보다 알파벳순으로 앞섬|Первая буква раньше последней в A–Z|الحرف الأول يسبق الأخير في ترتيب A–Z|Huruf pertama mendahului huruf terakhir dalam A–Z"],
  ["adjacent", w => /[AEIOU]{2}/.test(w),
    "Adjacent vowels (AEIOU)|元音字母相邻（AEIOU）|Vocales seguidas (AEIOU)|Voyelles consécutives (AEIOU)|Vogais consecutivas (AEIOU)|Benachbarte Vokale (AEIOU)|母音が連続（AEIOU）|연속된 모음 (AEIOU)|Гласные подряд (AEIOU)|حرفا علة متجاوران (AEIOU)|Vokal berurutan (AEIOU)"],
];
const choose = "Pick one|选一个|Elige uno|Faites un choix|Escolha um|Wähle ein Beispiel|1つ選ぼう|하나를 고르세요|Выберите один пример|اختر مثالًا|Pilih satu".split("|");
const letterRules = [
  ["once", (a, b) => [...a].filter(c => !b.includes(c)),
    "Give a letter in the first word but not the second|写出第一个词有而第二个词没有的字母|Una letra de la primera palabra que no esté en la segunda|Une lettre du premier mot absente du second|Uma letra da primeira palavra ausente da segunda|Ein Buchstabe nur im ersten Wort|最初の単語だけにある文字は？|첫 단어에만 있는 글자는？|Буква из первого слова, которой нет во втором|حرف في الكلمة الأولى دون الثانية|Huruf di kata pertama saja"],
  ["both", (a,b) => [...a].filter(c => b.includes(c)),
    "Give a letter in both words|写出两个词共有的字母|Una letra común a las dos palabras|Une lettre commune aux deux mots|Uma letra comum às duas palavras|Ein Buchstabe in beiden Wörtern|両方の単語にある文字は？|두 단어에 공통인 글자는？|Буква, общая для двух слов|حرف مشترك بين الكلمتين|Huruf dalam kedua kata"],
  ["single", (a,b) => [...a+b].filter(c => (a+b).indexOf(c) === (a+b).lastIndexOf(c)),
    "Give a letter used just once in total|写出两个词合计只出现一次的字母|Una letra usada una sola vez en total|Une lettre utilisée une seule fois au total|Uma letra usada uma única vez no total|Ein Buchstabe, der insgesamt nur einmal vorkommt|合計で1回しか出ない文字は？|통틀어 한 번만 나오는 글자는？|Буква, встречающаяся всего один раз|حرف يظهر مرة واحدة في المجموع|Huruf yang muncul hanya sekali secara keseluruhan"],
  ["twice", (a,b) => [...a+b].filter(c => (a+b).split(c).length === 3),
    "Give a letter used exactly twice in total|写出两个词合计出现两次的字母|Una letra usada dos veces en total|Une lettre utilisée exactement deux fois au total|Uma letra usada exatamente duas vezes no total|Ein Buchstabe, der insgesamt genau zweimal vorkommt|合計でちょうど2回出る文字は？|통틀어 두 번 나오는 글자는？|Буква, встречающаяся ровно два раза в сумме|حرف يظهر مرتين في المجموع|Huruf yang muncul tepat dua kali secara keseluruhan"],
];

function shuffled(items, seed) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; --i) {
    seed = Math.imul(seed,1664525) + 1013904223 >>> 0;
    const j = seed % (i + 1);
    [copy[i],copy[j]] = [copy[j],copy[i]];
  }
  return copy;
}

export function* words() {
  const seen = new Set();
  function make(key, suffix, category, labels, clues, rows) {
    const signature = rows.map(row => row[0]).sort().join("|");
    if (seen.has(signature)) return;
    seen.add(signature);
    const prompts = labels.map((label,i) => label + " · " + (i === 9 ? "\u2066" + clues + "\u2069" : clues));
    return { id: "words-" + key + "-" + suffix, family: "words-" + key, category, prompts, rows };
  }

  for (const [index,[key,encode,text,hint]] of codes.entries()) {
    for (const [g,topic] of topics.entries()) {
      const pool = shuffled(headwords.filter(e => e.group === g && encode(e.word) !== e.word), 91*index + g);
      const labels = text.split("|").map((t,i) => topic[i] + " · " + t + (hint ? " · " + hint : ""));
      for (let n = 0; n + 3 <= pool.length; n += 3) {
        const picks = pool.slice(n,n+3);
        const clues = picks.map(({word}) => {
          const code = encode(word);
          if (key !== "weave") return code;
          const mid = Math.ceil(code.length/2);
          return code.slice(0,mid) + "+" + code.slice(mid);
        });
        const item = make(key, g + "-" + n/3, g < 2 ? "FOOD" : "NATURE", labels, clues.join(" / "), picks.map(e => e.row));
        if (item) yield item;
      }
    }
  }

  for (const [index,[key,test,text]] of filters.entries()) {
    const labels = text.split("|").map((t,i) => choose[i] + " · " + t);
    const yes = shuffled(headwords.filter(e => test(e.word)), 100 + index);
    const no = shuffled(headwords.filter(e => !test(e.word)), 200 + index);
    for (let n = 0; n < 20; n++) {
      const answers = Array.from({length:3}, (_,j) => yes[(3*n+j)%yes.length]);
      const others = Array.from({length:4}, (_,j) => no[(4*n+j)%no.length]);
      const clues = shuffled([...answers,...others], 400*index + n).map(e => e.word);
      const item = make(key,n,"LANGUAGE",labels,clues.join(" / "),answers.map(e => e.row));
      if (item) yield item;
    }
  }

  // Culinary fruit and vegetable boundaries vary. Pair produce only with
  // animals, and ask for the culinary category rather than plant anatomy.
  for (const [g,topic] of topics.entries()) {
    const labels = topic.map((t,i) => choose[i] + " · " + t);
    const pool = headwords.filter(e => e.group === g);
    const distractors = headwords.filter(e => e.group >= 2 && e.group !== g);
    for (let n = 0; n < 12; n++) {
      const answers = shuffled(pool, 3300 + n).slice(0,4);
      const others = shuffled(distractors, 4400 + n).slice(0,4);
      const clues = shuffled([...answers,...others], 5500 + n).map(e => e.word);
      const item = make("class",g + "-" + n,g < 2 ? "FOOD" : "NATURE",labels,clues.join(" / "),answers.map(e => e.row));
      if (item) yield item;
    }
  }

  for (const [i,[key,select,text]] of letterRules.entries()) {
    const pool = shuffled(headwords, 2300 + i);
    let n = 0;
    for (let j = 0; j < pool.length && n < 30; ++j) {
      const a = pool[j].word;
      for (let k = 1; k < pool.length; ++k) {
        const b = pool[(j+k)%pool.length].word;
        const letters = [...new Set(select(a,b))];
        if (letters.length < 3) continue;
        const item = make(key,n,"LANGUAGE",text.split("|"),a + " / " + b,letters.map(c => Array(11).fill(c)));
        if (!item) continue;
        yield item;
        n++;
        break;
      }
    }
  }
}
