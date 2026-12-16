import { test } from "node:test";
import assert from "node:assert/strict";
import { atlas } from "../src/pools/atlas.js";
import { normalize } from "../src/answers.js";

const items = [...atlas()];
const english = q => q.rows.map(row => row[0].split("/")[0]).sort();
const answers = id => english(items.find(q => q.id === "atlas-" + id));

test("atlas has unique answer sets and unambiguous localized aliases", () => {
  assert.ok(items.length >= 600);
  assert.equal(new Set(items.map(q => q.id)).size, items.length);
  assert.equal(new Set(items.map(q => english(q).join("|"))).size, items.length);
  for (const q of items) {
    assert.ok(q.rows.length >= 3);
    assert.equal(q.prompts.length, 11);
    q.prompts.forEach((prompt, i) => {
      assert.ok(prompt.trim());
      const owners = new Map();
      for (const row of q.rows) {
        assert.equal(row.length, 11);
        for (const alias of [row[i],row[0]].join("/").split("/")) {
          const key = normalize(alias);
          assert.ok(key);
          assert.ok(!owners.has(key) || owners.get(key) === row, q.id + " " + alias);
          owners.set(key, row);
        }
      }
    });
  }
});

test("UN member scope includes overseas borders and excludes non-member observers", () => {
  // Czechoslovakia and Yugoslavia are no longer UN members.
  assert.equal(answers("join-1945").length, 49);
  assert.equal(answers("landlocked-world").length, 43);
  assert.ok(answers("border-br").includes("France"));
  assert.deepEqual(answers("border-it"), ["Austria","France","San Marino","Slovenia","Switzerland"]);
  assert.deepEqual(answers("region-143"), ["Kazakhstan","Kyrgyzstan","Tajikistan","Turkmenistan","Uzbekistan"]);
});

test("ten complete finals retain historical teams and separate group goals from playoffs", () => {
  for (let year = 1986; year <= 2022; year += 4) {
    const groups = items.filter(q => q.id.startsWith("atlas-group-" + year));
    assert.equal(new Set(groups.flatMap(english)).size, year < 1998 ? 24 : 32);
    assert.equal(answers("last16-" + year).length, 16);
    assert.equal(answers("quarter-" + year).length, 8);
    assert.equal(answers("semi-" + year).length, 4);
  }
  assert.ok(answers("semi-1990").includes("West Germany"));
  assert.deepEqual(answers("semi-2022"), ["Argentina","Croatia","France","Morocco"]);
  assert.ok(answers("faced-2022-ma").includes("Croatia"));
  assert.ok(!answers("goals-2022").includes("Morocco"));
});
