import test from "node:test";
import assert from "node:assert/strict";
import { broadQuestions, englishQuestions, englishFlight, wordMeaning } from "../src/flight-bank.js";
import { evaluate, publicQuestion } from "../src/answers.js";
import { answerLabel } from "../src/localization.js";

test("both decks cover all room sizes and survive storage", () => {
  for (const deck of [broadQuestions, englishQuestions]) {
    assert.equal(new Set(deck.map(q => q.id)).size, deck.length);
    assert.ok(deck.filter(q => new Set(q.answers.map(a => a.label)).size >= 50).length >= 10);
    for (const q of JSON.parse(JSON.stringify(deck))) {
      assert.ok(q.answers.length >= 10);
      assert.equal(Object.keys(q.localizations).length, 11);
      for (const [language, l] of Object.entries(q.localizations)) {
        const view = publicQuestion(q, language);
        assert.ok(view.prompt);
        assert.deepEqual(Object.keys(view), ["id", "category", "prompt"]);
        for (const [index, a] of q.answers.entries()) {
          const label = answerLabel(q, a.label, language);
          if (q.english) {
            assert.equal(label, a.label);
            assert.ok(wordMeaning(q, label, language));
          } else if (language !== "en") assert.ok(l.answers[index]);
          for (const spelling of [a.label,...a.aliases,label,...(l.aliases[index] || [])]) {
            const scored = evaluate(q, spelling, language);
            assert.equal(scored.label, a.label, language + " " + spelling);
            assert.equal(scored.points, [0,100,250,500,1000][a.tier]);
          }
        }
      }
    }
  }
});
test("spelling constraints apply before synonym resolution", () => {
  const produce = englishQuestions.find(q => q.id === "english-v1-01-p0");
  assert.ok(produce.answers.length >= 15);
  assert.ok(evaluate(produce, "pepper", "zh").correct);
  assert.equal(evaluate(produce, "pears", "zh").label, "pear");
  assert.equal(evaluate(produce, "potatoes", "de").label, "potato");
  assert.ok(!evaluate(produce, "bell pepper", "zh").correct);
  const fruit = englishQuestions.find(q => q.id === "english-v1-0-p0");
  assert.ok(evaluate(fruit, "PEAR", "zh").correct);
  assert.equal(wordMeaning(fruit, "pear", "zh"), "梨");
  for (const bad of ["梨","apple","p.e.a.r","pêar","dragon fruit"]) {
    assert.equal(evaluate(fruit, bad, "zh").correct, false);
  }
  assert.equal(evaluate(fruit, "pitahaya").label, "pitaya");
  const four = englishQuestions.find(q => q.id === "english-v1-0123-4");
  assert.ok(evaluate(four, "kiwi").correct);
  assert.ok(!evaluate(four, "kiwifruit").correct);
  assert.equal(new Set(englishFlight().map(q => q.id)).size, 5);
});
