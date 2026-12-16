import assert from "node:assert/strict";
import { broadQuestions, englishQuestions, wordMeaning } from "../src/flight-bank.js";
const base = process.env.TEST_URL || "http://127.0.0.1:8787";
assert.equal(new URL(base).hostname, "127.0.0.1");
let cookie = "";
async function post(path, data, language = "zh") {
  const response = await fetch(base + "/api/" + path, {
    method: "POST", headers: {"Content-Type":"application/json", Cookie:cookie},
    body: JSON.stringify({...data, language}),
  });
  cookie ||= response.headers.get("set-cookie")?.split(";")[0];
  assert.equal(response.status, 200);
  return response.json();
}
let state = await post("start", {mode:"english"});
assert.equal(state.mode, "english");
const id = state.id;
for (let round = 0; round < 5; round++) {
  assert.equal(state.question, null);
  assert.equal(state.review, null);
  state = await post("next", {id, round});
  assert.equal(state.question.answers, undefined);
  const question = englishQuestions.find(q => q.id === state.question.id);
  assert.equal(state.question.prompt, question.localizations.zh.prompt);
  const resumed = await post("resume", {id}, "ar");
  assert.equal(state.deadline, resumed.deadline);
  assert.equal(resumed.question.prompt, question.localizations.ar.prompt);
  const answer = question.answers[0].label;
  state = await post("answer", {id, round, answer: round ? answer : "梨"});
  assert.equal(state.answers[round].correct, Number(round > 0));
  if (!round) assert.ok(state.answers[0].example.meaning);
  if (round) assert.equal(state.answers[round].meaning, wordMeaning(question, answer, "zh"));
}
assert.equal(state.done, true);
assert.equal(new Set(state.review.map(q => q.id)).size, 5);
assert.ok(state.review.every(q => q.answers.every(a => a.meaning)));
const practice = await post("start", {mode:"practice", broad:true});
const first = await post("next", {id:practice.id, round:0});
const opener = broadQuestions.find(q => q.id === first.question.id);
assert.ok(opener && !opener.english);
assert.equal(first.question.prompt, opener.localizations.zh.prompt);
assert.equal(first.question.answers, undefined);
console.log("English Flight passed 5 rounds, translated prompts, English-only scoring and review.");
