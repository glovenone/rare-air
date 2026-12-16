import assert from "node:assert/strict";
import { schedule } from "../src/questions.js";
import { englishQuestions } from "../src/flight-bank.js";
import { chapterQuestions } from "../src/chapters.js";

const base = process.env.TEST_URL || "http://127.0.0.1:8787";
assert.ok(["127.0.0.1", "localhost"].includes(new URL(base).hostname));
const owner = crypto.randomUUID();
async function post(path, body, status = 200, player = owner) {
  const response = await fetch(base + "/api/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: "rare_player=" + player },
    body: JSON.stringify(body),
  });
  assert.equal(response.status, status, path);
  return response.json();
}

const expired = await post("start", {mode:"practice"});
const timeout = {id:expired.id, round:0, answer:"wrong123456", allowRetry:true};
const clock = await post("next", {id:expired.id, round:0});
assert.equal((await post("answer", timeout)).retry, true);

for (const options of [
  {mode:"daily"}, {mode:"practice"}, {mode:"english"}, {mode:"practice",chapter:"world-01"},
]) {
  const {id, day} = await post("start", options);
  const live = await post("next", {id, round:0});
  const guess = {id, round:0, answer:"wrong123456", allowRetry:true};
  await post("answer", guess, 404, crypto.randomUUID());
  for (const language of ["zh", "ar"]) {
    const miss = await post("answer", {...guess, language});
    assert.equal(miss.retry, true);
    assert.equal(miss.applied, false);
    assert.equal(miss.round, 0);
    assert.deepEqual(miss.answers, []);
    assert.equal(miss.review, null);
    assert.equal(miss.question.answers, undefined);
    assert.equal(miss.deadline, live.deadline);
    assert.equal((await post("resume", {id})).deadline, live.deadline);
  }
  const question = options.chapter ? chapterQuestions(options.chapter)[0]
    : options.mode === "english" ? englishQuestions.find(q => q.id === live.question.id)
    : schedule(options.mode === "daily" ? day : id)[0];
  const answer = question.answers[0].label;
  const results = await Promise.all([1,2].map(() => post("answer", {...guess, answer})));
  assert.equal(results.filter(r => r.applied).length, 1);
  const settled = await post("answer", guess);
  assert.equal(settled.round, 1);
  assert.equal(settled.answers[0].correct, 1);
  await post("next", {id, round:1});
  const skip = await post("answer", {...guess, round:1, answer:" "});
  assert.equal(skip.round, 2);
  assert.equal(skip.answers[1].points, 0);
  await post("next", {id, round:2});
  const legacy = await post("answer", {id, round:2, answer:guess.answer});
  assert.equal(legacy.round, 3);
  assert.equal(legacy.answers[2].points, 0);
}

await new Promise(resolve => setTimeout(resolve, Math.max(0, clock.deadline - Date.now() + 150)));
const final = await post("answer", timeout);
assert.equal(final.answers[0].timed_out, 1);
assert.equal(final.answers[0].points, 0);
assert.equal(final.round, 1);
console.log("Solo retry, deadline, skip, legacy and concurrent scoring verified.");
