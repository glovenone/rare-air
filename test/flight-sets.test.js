import test from "node:test";
import assert from "node:assert/strict";
import { extraBroad, extraEnglish, extraRestricted } from "../src/flight-sets.js";
import { evaluate } from "../src/answers.js";

const find = (deck, key) => deck.find(q => q.id.endsWith("-v2-" + key));

test("practice collections cover complete sets in both modes", () => {
  for (const deck of [extraBroad, extraEnglish]) {
    for (const [key, size] of Object.entries({
      months: 12, calendar: 19, states: 50, canada: 13, north: 63,
      world: 12, solar: 13, signs: 12, animals: 12, zodiac: 24, greek: 24,
    })) {
      const q = find(deck, key);
      assert.equal(new Set(q.answers.map(a => a.label)).size, size, key);
    }
  }
  const calendar = find(extraBroad, "calendar");
  assert.equal(evaluate(calendar, "2月", "zh").label, "February");
  assert.equal(evaluate(calendar, "周日", "zh").label, "Sunday");
  assert.equal(evaluate(calendar, "الأحد", "ar").label, "Sunday");
  assert.equal(evaluate(calendar, "13月", "ja").correct, false);
  const zodiac = find(extraBroad, "zodiac");
  assert.equal(evaluate(zodiac, "الثور", "ar").label, "Ox");
  assert.equal(evaluate(zodiac, "برج الثور", "ar").label, "Taurus");
  assert.equal(evaluate(find(extraBroad, "north"), "加州", "zh").label, "California");
  assert.equal(evaluate(find(extraBroad, "states"), "DC").correct, false);
  assert.equal(evaluate(find(extraBroad, "greek"), "π").label, "Pi");
});

test("English restrictions include every eligible spelling but exclude postal codes", () => {
  const rules = {
    mn: /^[mn]/, vowel: /^[aeiou]/, a: /a$/, pair: /^[a-z]+ [a-z]+$/,
    six: /^[a-z]{1,6}$/, short: /^[a-z]{1,5}$/,
  };
  const forms = q => q.answers.flatMap(a => [a.label,...a.aliases]);
  for (const q of extraRestricted) {
    const [, , key, rule] = q.id.split("-");
    const expected = forms(find(extraEnglish, key)).filter(s => rules[rule].test(s));
    assert.deepEqual(forms(q), expected);
    assert.ok(expected.length >= 10);
    assert.equal(evaluate(q, "CA").correct, false);
  }
});
