import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { review } from "../scripts/build-workshop.mjs";
import { workshop } from "../src/workshop.js";
import { questions, schedule, evaluate, publicQuestion } from "../src/questions.js";
import { broadQuestions } from "../src/flight-bank.js";
import { bank } from "../src/bank.js";
import { questions as legacy } from "../src/legacy-questions.js";

test("the published workshop matches the source tables and excludes holds",async () => {
  const files = [];
  for (const name of (await readdir("content/workshop")).filter(n=>n.endsWith(".md")).sort()) {
    files.push([name,await readFile("content/workshop/"+name,"utf8")]);
  }
  const {accepted,log} = review(files,[...legacy,...bank]);
  assert.deepEqual(workshop,accepted);
  assert.equal(log.filter(row=>row.status==="校验失败").length,0);
  const published = new Set(questions.map(q=>q.id));
  for(const row of log) assert.equal(published.has("studio-"+row.id),row.status==="合格");
  for (const q of workshop) {
    assert.equal(broadQuestions.some(b=>b.id===q.id),q.answers.length>=15);
    assert.deepEqual(Object.keys(publicQuestion(q,"zh")),["id","category","prompt"]);
  }
  assert.ok(Array.from({length:100},(_,i)=>schedule("practice-"+i)).flat().some(q=>q.id.startsWith("studio-")));
  for (let d=1;d<=28;d++) assert.ok(schedule("2026-12-"+String(d).padStart(2,"0")).every(q=>!q.id.startsWith("studio-")));
});

test("reject malformed, duplicate and conflicting entries before emitting a bundle",()=>{
  const p = Array(11).fill("Which digit?").join(" ~ ");
  const valid = "| sample | 合格 | MATH | "+p+" | 1 ; 2 ; 3 | Checked |";
  const run = body => review([["demo.md",body]]);
  for (const text of [valid.replace("1 ; 2","1 ; 1"),valid.replace(p,"Only one language"),valid.replace("1 ; ",""),valid.replace("合格","maybe"),valid.replace("Checked","")]) {
    const {accepted,log} = run(text);
    assert.equal(accepted.length,0);
    assert.equal(log[0].status,"校验失败");
  }
  assert.equal(run(valid+"\n"+valid).accepted.length,1);
  assert.equal(run(valid.replace("合格","待审")).accepted.length,0);
});

test("mechanical puzzles have exhaustive solutions and accept local numbers",()=>{
  for (const q of workshop.filter(q=>q.category==="LANGUAGE" && /^studio-(absent|once|repeat|shared)-/.test(q.id))) {
    const [,kind,...words] = q.id.split("-");
    for(const letter of "abcdefghijklmnopqrstuvwxyz") {
      const count=words[0].split(letter).length-1;
      const match=kind==="absent"?count===0:kind==="once"?count===1:kind==="repeat"?count>=2:words.every(w=>w.includes(letter));
      assert.equal(evaluate(q,letter).correct,match,q.id+" "+letter);
    }
  }
  const hours = workshop.find(q=>q.id==="studio-day-hours");
  assert.equal(evaluate(hours,"00").label,evaluate(hours,"零","zh").label);
  assert.equal(evaluate(hours,"24").correct,false);
  for (const n of [1,2,3]) {
    const q=workshop.find(q=>q.id===["","studio-dice-total","studio-dice-pair","studio-dice-product"][n]);
    const results=new Set();
    for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)results.add(n===1?a+b:n===2?2*a:a*b);
    assert.deepEqual(new Set(q.answers.map(a=>Number(a.label))),results);
  }
});
