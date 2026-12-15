export const englishTitle = {
  en: "English Flight", zh: "英语飞行", es: "Vuelo en inglés", fr: "Vol en anglais",
  pt: "Voo em inglês", de: "Englischflug", ja: "英語フライト", ko: "영어 비행",
  ru: "Полёт на английском", ar: "رحلة الإنجليزية", id: "Penerbangan Bahasa Inggris",
};

const examples = {
  en: "Example", zh: "示例", es: "Ejemplo", fr: "Exemple", pt: "Exemplo",
  de: "Beispiel", ja: "例", ko: "예시", ru: "Пример", ar: "مثال", id: "Contoh",
};

export function wordFeedback(answer, language) {
  if (answer?.meaning) return answer.meaning;
  if (answer?.example) {
    const { label, meaning } = answer.example;
    return [examples[language] || examples.en, label, meaning].join(" · ");
  }
}
