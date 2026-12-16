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

import { questions } from "../src/questions.js";

test("Chinese daily prompts accept local vocabulary and keep culinary constraints", () => {
  const find = id => questions.find(q => q.id === id);
  const islands = find("exp-92eac625bfa1c6");
  for (const name of ["本","九"]) assert.equal(evaluate(islands,name,"zh").correct,false);
  assert.equal(evaluate(islands,"本州岛","zh").correct,true);
  const stock = find("exp-ca8d16b7d09562");
  for (const name of ["胡萝卜","洋葱","西芹","芹菜","celery"])
    assert.ok(evaluate(stock,name,"zh").correct,name);
  assert.equal(evaluate(stock,"白菜","zh").correct,false);
  for (const [word, expected] of [["甜","Sweet"],["周三","Wednesday"],["三月","March"],["中锋","Center"],["钠","Sodium"]]) {
    const q = questions.find(q=>q.localizations.zh.answers.includes(word) || q.localizations.zh.aliases.some(a=>a.includes(word)));
    assert.equal(evaluate(q,word,"zh").label,expected);
  }
});

test("open categories cover regional produce without allowing a wrong category or tier", () => {
  const veg = broadQuestions.find(q => q.id === "broad-v1-1-0");
  for (const name of ["白菜","小白菜","大白菜","青菜","空心菜","白萝卜","韭菜","土豆","番茄","豆角","青椒","丝瓜","芹菜","花菜","西蓝花","西兰花","冬瓜","莲藕","辣椒","茼蒿","山药","油麦菜","茄子","菠菜","豇豆","大葱","小葱","菜花","黄瓜","生姜","苦瓜","藕","葱","豆芽"]) {
    const hit = evaluate(veg,name,"zh");
    assert.ok(hit.correct && hit.points > 0, name);
  }
  for (const name of ["苹果","白菜汤","牛肉","菜",""]) assert.equal(evaluate(veg,name,"zh").correct,false);
  assert.equal(evaluate(veg,"西蓝花","zh").label,evaluate(veg,"broccoli","en").label);
  assert.equal(evaluate(veg,"洋芋","zh").label,evaluate(veg,"马铃薯","zh").label);
  for(const q of [...broadQuestions,...englishQuestions]) assert.ok(q.answers.every(a=>a.tier>=1 && a.tier<=4));
});
