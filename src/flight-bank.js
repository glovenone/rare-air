import { additions } from "./expanded.js";
import { workshop } from "./workshop.js";
import { lexicon } from "./flight-lexicon.js";

import { extraBroad, extraEnglish, extraRestricted } from "./flight-sets.js";
const copy = {
  en: "Name one|In English, name one|fruit|vegetable|mammal|bird|starts with|letters",
  zh: "说出一种|用英语写出一种|水果|蔬菜|哺乳动物|鸟类|首字母|个字母",
  es: "Escribe un ejemplo|Escribe un ejemplo en inglés|fruta|verdura|mamífero|ave|inicial|letras",
  fr: "Donnez un exemple|Donnez un exemple en anglais|fruit|légume|mammifère|oiseau|initiale|lettres",
  pt: "Dê um exemplo|Dê um exemplo em inglês|fruta|verdura ou legume|mamífero|ave|inicial|letras",
  de: "Nenne ein Beispiel|Nenne ein Beispiel auf Englisch|Obst|Gemüse|Säugetier|Vogel|Anfangsbuchstabe|Buchstaben",
  ja: "1つ答えてください|英語で1つ答えてください|果物|野菜|哺乳類|鳥類|頭文字|文字",
  ko: "하나를 쓰세요|영어로 하나를 쓰세요|과일|채소|포유류|새|첫 글자|글자",
  ru: "Приведите пример|Приведите пример на английском|фрукт|овощ|млекопитающее|птица|первая буква|букв",
  ar: "اذكر مثالًا|اذكر مثالًا بالإنجليزية|فاكهة|خضار|ثدييات|طيور|الحرف الأول|أحرف",
  id: "Sebutkan satu contoh|Sebutkan satu contoh dalam bahasa Inggris|buah|sayuran|mamalia|burung|huruf awal|huruf",
};
const languages = Object.keys(copy);
// A plural is a spelling of the same entry. Letter-count prompts use
// dictionary forms so the singular does not appear as a wrong-length hint.
const irregular = new Map(Object.entries({
  person:"people", hippopotamus:"hippopotamuses", mouse:"mice", goose:"geese", wolf:"wolves", potato:"potatoes",
  tomato:"tomatoes", mango:"mangoes", platypus:"platypuses",
}));
const unchanged = new Set("sheep deer cattle peafowl lettuce broccoli spinach garlic corn maize sweetcorn celery asparagus okra kale".split(" "));
function plural(word) {
  if (irregular.has(word)) return [irregular.get(word)];
  if (unchanged.has(word) || word.endsWith("s") || ["ginger","arugula","cilantro","coriander","water spinach","mustard greens","taro","garlic chives","chinese broccoli"].includes(word)) return [];
  if (/[^aeiou]y$/.test(word)) return [word.slice(0, -1) + "ies"];
  return [word + (/(ch|sh|x|s)$/.test(word) ? "es" : "s")];
}
const groups = lexicon.map((rows, group) => rows.trim().split("\n").map((line, i) => {
  const [english, ...translated] = line.split("|");
  if (translated.length !== languages.length) throw new Error(english);
  const [label, ...aliases] = english.split("/");
  return { label, aliases, group, difficulty: Math.min(4, 1 + Math.floor(i / 8)),
    meanings: translated.map(text => text.split("/")) };
}));

function make(indices, english, initial = "", length = 0) {
  const valid = spelling => spelling.startsWith(initial) &&
    (!length || spelling.replace(/[^a-z]/g, "").length === length);
  const words = indices.flatMap(i => groups[i]).flatMap(word => {
    const forms = [word.label, ...word.aliases];
    if (!length) forms.push(...forms.flatMap(plural));
    const [label, ...aliases] = forms.filter(valid);
    return label ? [{ ...word, label, aliases }] : [];
  });
  const answers = words.map(w => ({
    label: w.label, aliases: w.aliases,
    // Frozen editorial tiers for this version. In the P round pear is
    // the easiest example and plantain remains in the rarest band.
    tier: initial === "p" && w.label === "pineapple" ? 1 : w.difficulty,
    ...(english ? { meanings: w.meanings.map(labels => labels[0]) } : {}),
  }));
  const localizations = Object.fromEntries(languages.map((lang, i) => {
    const strings = copy[lang].split("|");
    const types=indices.map(n=>strings[n+2]);
    const nouns=types.length>1 ? types.slice(0,-1).join(", ")+" or "+types.at(-1) : types[0];
    const enPrompt="Name a "+nouns+(initial ? " starting with "+initial.toUpperCase() : length ? " with exactly "+length+" letters" : "")+".";
    const prompt = lang==="en" ? enPrompt : lang === "zh" ? (english ? "用英语" : "") + "写出一种" + (initial ? "以字母 " + initial.toUpperCase() + " 开头的" : length ? "英文名恰好有 " + length + " 个字母的" : "") + indices.map(n => strings[n + 2]).join("、").replace(/、([^、]+)$/, "或$1") + "。" : [strings[Number(english)], indices.map(n => strings[n + 2]).join(" / "),
      initial && strings[6] + " " + initial.toUpperCase(), length && length + " " + strings[7]]
      .filter(Boolean).join(" · ");
    return [lang, {
      prompt,
      answers: english || !i ? [] : words.map(w => w.meanings[i][0]),
      aliases: english || !i ? [] : words.map(w => w.meanings[i].slice(1)),
    }];
  }));
  return {
    id: (english ? "english" : "broad") + "-v1-" + indices.join("") + "-" + initial + length,
    category: indices.every(n => n < 2) ? "FOOD" : "NATURE",
    prompt: localizations.en.prompt, answers, localizations, english,
  };
}

// Keep the same English meanings and localized aliases as the unrestricted set.
function rangeQuestions(english) {
  const source=make([0,1,2,3],english);
  return ["A–L","M–Z","A–H","I–Z","A–P","H–S","C–F","P–S","M–R"].map(range=>{
    const [lo,hi]=range.toLowerCase().split("–");
    const rows=[];
    source.answers.forEach((a,i)=>{
      const [label,...aliases]=[a.label,...a.aliases].filter(w=>w[0]>=lo && w[0]<=hi);
      if(label)rows.push({i,answer:{...a,label,aliases}});
    });
    const localizations=Object.fromEntries(languages.map(lang=>{
      const l=source.localizations[lang];
      const prompt=lang==="zh" ? (english?"用英语":"")+"写出一种英文名首字母在 "+range+" 之间的水果、蔬菜、哺乳动物或鸟类。"
        : lang==="en" ? "Name a fruit, vegetable, mammal or bird starting with a letter from "+lo.toUpperCase()+" to "+hi.toUpperCase()+"."
        : l.prompt+" · "+copy[lang].split("|")[6]+" "+range;
      return [lang,{prompt,answers:l.answers.length?rows.map(r=>l.answers[r.i]):[],
        aliases:l.aliases.length?rows.map(r=>l.aliases[r.i]):[]}];
    }));
    return { ...source,id:(english?"english":"broad")+"-range-"+lo+hi,
      prompt:localizations.en.prompt,localizations,answers:rows.map(r=>r.answer) };
  });
}

const sets = ["0","1","2","3","01","23","02","03","12","13","012","013","023","123","0123"]
  .map(s => [...s].map(Number));
export const broadQuestions = [...sets.map(set => make(set, false)), ...extraBroad, ...rangeQuestions(false), ...workshop.filter(q=>q.answers.length >= 15), ...additions.filter(q => q.answerCount >= 15)];
export const englishQuestions = [
  ...sets.map(set => make(set, true)), ...extraEnglish, ...extraRestricted, ...rangeQuestions(true),
  make([0], true, "p"),
  make([0,1], true, "p"),
  make([0,1,2,3], true, "p"),
  ...[4,5,6].map(length => make([0,1,2,3], true, "", length)),
];
export function wordMeaning(question, label, language = "en") {
  const meanings = question.answers.find(a => a.label === label)?.meanings;
  return meanings?.[languages.indexOf(language)] || meanings?.[0];
}
export function practiceOpener(random = Math.random) {
  const pool = [...broadQuestions.slice(0, 4), ...extraBroad];
  return pool[Math.floor(random() * pool.length)];
}
export function englishFlight(random = Math.random) {
  const choose = items => items.splice(Math.floor(random() * items.length), 1)[0];
  const categories = [...englishQuestions.slice(0, 4), ...extraEnglish];
  const broad = englishQuestions.slice(4, sets.length);
  const restricted = englishQuestions.slice(sets.length + extraEnglish.length);
  return [choose(categories), choose(categories), choose(broad), choose(restricted), choose(restricted)];
}
