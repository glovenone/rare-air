import test from "node:test";
import assert from "node:assert/strict";
import { words } from "../src/pools/words.js";
import { lexicon } from "../src/flight-lexicon.js";
import { normalize } from "../src/answers.js";

const pool = [...words()];
const labels = item => item.rows.map(r => r[0].split("/")[0].toUpperCase());
const clues = item => item.prompts[0].split(" · ").at(-1).split(" / ");

test("word puzzles have distinct sets, complete translations and unique aliases", () => {
  assert.ok(pool.length >= 600);
  assert.equal(new Set(pool.map(item => item.id)).size, pool.length);
  assert.equal(new Set(pool.map(item => labels(item).sort().join("/"))).size, pool.length);
  for (const { prompts, rows } of pool) {
    assert.equal(prompts.length, 11);
    assert.ok(rows.length >= 3 && rows.every(r => r.length === 11));
    for (const [i,prompt] of prompts.entries()) {
      assert.ok(prompt && !prompt.includes("undefined"));
      const seen = new Set();
      for (const row of rows) {
        const keys = new Set([row[0],row[i]].flatMap(v => v.split("/").map(normalize)));
        for (const key of keys) {
          assert.ok(key && !seen.has(key), prompt + " " + key);
          seen.add(key);
        }
      }
    }
  }
});

const decoders = {
  reverse: s => [...s].reverse().join(""),
  pairs: s => [...s].map((c,i) => s[i^1] ?? c).join(""),
  ends: s => s.at(-1)+s.slice(1,-1)+s[0],
  rotate: s => s.at(-1)+s.slice(0,-1),
  weave: s => {
    const [a,b] = s.split("+");
    return [...a].map((c,i) => c+(b[i] ?? "")).join("");
  },
  odd: s => s.replace(/(.)./g,"$1"),
  shift: s => s.replace(/./g,c => c==="A" ? "Z" : String.fromCharCode(c.charCodeAt(0)-1)),
  number: s => s.split("-").map(n => String.fromCharCode(Number(n)+64)).join(""),
  mirror: s => s.replace(/./g,c => String.fromCharCode(155-c.charCodeAt(0))),
};

test("every cipher can be reversed using only the shown clues", () => {
  for (const item of pool) {
    const decode = decoders[item.family.slice(6)];
    if (decode) assert.deepEqual(clues(item).map(decode),labels(item),item.id);
  }
});

const rules = {
  even: s => s.length%2 === 0,
  unique: s => [...s].every(c => s.indexOf(c) === s.lastIndexOf(c)),
  double: s => [...s].some((c,i) => c === s[i+1]),
  vowels: s => [...s].filter(c => "AEIOU".includes(c)).length === 2,
  order: s => s[0] < s.at(-1),
  adjacent: s => /[AEIOU][AEIOU]/.test(s),
};
test("all valid choices and all qualifying letters are accepted", () => {
  const groups = lexicon.map(g => g.split("\n").map(r => r.split(/[|/]/)[0].toUpperCase()));
  for (const item of pool) {
    const key = item.family.slice(6);
    if (decoders[key]) continue;
    const list = clues(item);
    let expected;
    if (key === "class") {
      expected = list.filter(w => groups[Number(item.id.split("-")[2])].includes(w));
    } else if (rules[key]) {
      expected = list.filter(rules[key]);
    } else {
      const [a,b] = list;
      expected = [...new Set(a+b)].filter(c => {
        const count = [...a+b].filter(x => x === c).length;
        return { once:a.includes(c) && !b.includes(c), both:a.includes(c) && b.includes(c),
          single:count === 1, twice:count === 2 }[key];
      });
    }
    assert.deepEqual(labels(item).sort(),expected.sort(),item.id);
  }
});
