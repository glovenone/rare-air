import { test } from "node:test";
import assert from "node:assert/strict";
import { puzzles } from "../src/pools/puzzles.js";

const bank = [...puzzles()];
const values = q => q.rows.map(row => Number(row[0]));
const params = q => q.id.slice(q.family.length + 1).split("-").map(Number);

test("practice puzzles have distinct answer sets and matching localized parameters", () => {
  assert.ok(bank.length >= 700);
  assert.ok(new Set(bank.map(q => q.family)).size >= 20);
  assert.equal(new Set(bank.map(q => q.id)).size, bank.length);
  assert.equal(new Set(bank.map(q => values(q).join())).size, bank.length);
  for (const q of bank) {
    assert.equal(q.prompts.length, 11);
    for (const p of q.prompts) {
      assert.ok(p && !p.includes("@"), p);
      const numbers = p.match(/[0-9]+/g).map(Number);
      for (const x of params(q)) assert.ok(numbers.includes(x), p);
    }
    assert.ok(q.rows.length >= 4 && q.rows.length <= 60);
    let last = -1;
    for (const row of q.rows) {
      const n = Number(row[0]);
      assert.ok(Number.isInteger(n) && n > last && n <= 999, q.id);
      assert.deepEqual(row, Array(11).fill(String(n)));
      last = n;
    }
  }
});

test("card sums match every distinct hand", () => {
  for (const q of bank.filter(q => q.family === "puzzle-cards")) {
    const [size, max] = params(q);
    const sums = new Set();
    function draw(next, left, sum) {
      if (!left) return sums.add(sum);
      for (let x = next; x <= max; x++) draw(x+1,left-1,sum+x);
    }
    draw(1,size,0);
    assert.deepEqual(values(q), [...sums].sort((a,b) => a-b), q.id);
  }
});

test("bag and basket counts match exhaustive partitions", () => {
  for (const q of bank.filter(q => ["puzzle-exchange","puzzle-baskets"].includes(q.family))) {
    const [total,a=2,b=3] = params(q);
    const counts = [];
    for (let x=0; x<=total/a; x++) {
      for (let y=0; y<=total/b; y++) if (x*a+y*b===total) counts.push(x+y);
    }
    assert.deepEqual(values(q), counts.sort((a,b) => a-b), q.id);
  }
});

test("clock answers include midnight and wrap around at 24", () => {
  for (const q of bank.filter(q => q.family === "puzzle-clock")) {
    const [k, hours] = params(q);
    const starts = [];
    for (let t=0; t<24; t+=k) starts.push((t+24-hours)%24);
    assert.deepEqual(values(q), starts.sort((a,b) => a-b), q.id);
  }
});
