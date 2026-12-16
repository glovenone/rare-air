import test from "node:test";
import assert from "node:assert/strict";
import { questions, schedule, evaluate, publicQuestion } from "../src/questions.js";
import { questionKey } from "../src/answers.js";
import { additions, questionFamily } from "../src/expanded.js";
import { relayDeck } from "../src/relay.js";
import { retryCopy } from "../public/retry-copy.js";
import { relayCopy } from "../public/relay-copy.js";
import { locales } from "../public/locales.js";

const get = id => additions.find(q => q.id === id);

test("expanded bank has 3000+ unique ids and no recycled answer sets", () => {
  assert.ok(questions.length >= 3000);
  assert.equal(new Set(questions.map(q => q.id)).size, questions.length);
  const sets = new Set();
  for (const q of questions) {
    const key = q.answers.map(a => questionKey(q, a.label)).sort().join("|");
    if (q.family) {
      assert.ok(!sets.has(key), q.id);
      assert.equal(q.answerCount, q.answers.length);
      assert.ok(q.answerCount >= 3);
      assert.equal(Object.keys(q.localizations).length, 11);
    }
    sets.add(key);
  }
});

test("expanded labels and aliases actually score in every language", () => {
  for (const q of additions) {
    for (const {code} of locales) {
      const {prompt, answers, aliases} = q.localizations[code];
      assert.ok(prompt && answers.length === q.answerCount);
      assert.deepEqual(Object.keys(publicQuestion(q, code)), ["id","category","prompt"]);
      for (const [i, label] of answers.entries()) {
        for (const spelling of [label,...aliases[i]]) {
          const scored = evaluate(q, spelling, code);
          assert.ok(scored.correct && scored.label === q.answers[i].label, q.id+" "+code+" "+spelling);
        }
      }
    }
  }
});

test("scores respect numeric signs, units, accidentals, dates and legal moves", () => {
  const sum = get("puzzle-sum-5");
  assert.equal(evaluate(sum, "三十二", "zh").label, "32");
  for (const s of ["-32","3.2","-٣٢"]) assert.equal(evaluate(sum,s,"ar").points, 0);
  assert.equal(evaluate(get("puzzle-baskets-24"), "八球", "zh").label, "8");
  const triad = get("keys-major-0");
  assert.equal(evaluate(triad,"C♯").points, 0);
  assert.equal(evaluate(triad,"B sharp").label, "C");
  assert.equal(evaluate(triad,"F♭").label, "E");
  assert.equal(evaluate(get("cal-repeat-8-7"),"二十三号","zh").label, "23");
  const knight = get("board-knight-e5");
  assert.equal(evaluate(knight,"D3").label, "d3");
  assert.equal(evaluate(knight,"e6").points, 0);
});

test("practice varies puzzle types, dates stay stable, relay respects capacity", () => {
  for (let i=0;i<50;i++) {
    const deck = schedule("practice-"+i);
    assert.equal(new Set(deck.map(questionFamily)).size, 5);
    assert.ok(deck.filter(q => !q.family).length >= 2);
    assert.ok(deck.some(q => q.family));
  }
  assert.ok(schedule("2026-12-16").every(q => !q.family));
  for (const [size,min] of [[2,15],[4,25],[6,35],[10,50]]) {
    const deck = relayDeck(size,false,()=>0.52);
    assert.equal(new Set(deck.map(questionFamily)).size,10);
    assert.ok(deck.every(q => q.answers.length >= min));
  }
});

test("a miss gets playful feedback without a dictionary error or a retry prompt", () => {
  for (const {code} of locales) {
    assert.ok(retryCopy[code][0] && relayCopy(code).unmatched);
    for (const text of [retryCopy[code][0], relayCopy(code).unmatched])
      assert.doesNotMatch(text,/匹配|收录|再试|match|try again/i);
  }
});
