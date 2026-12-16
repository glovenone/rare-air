import assert from "node:assert/strict";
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

for (const options of [
  {mode:"daily"}, {mode:"practice"}, {mode:"english"}, {mode:"practice",chapter:"world-01"},
]) {
  const {id, day} = await post("start", options);
  await post("next", {id, round:0});
  const guess = {id, round:0, answer:"wrong123456", allowRetry:true};
  await post("answer", guess, 404, crypto.randomUUID());
  // Even cached clients requesting retry must settle exactly once.
  const results = await Promise.all(["zh", "ar"].map(language => post("answer", {...guess, language})));
  assert.equal(results.filter(r => r.applied).length, 1);
  for (const miss of [...results, await post("resume", {id})]) {
    assert.equal(miss.round, 1);
    assert.equal(miss.awaitingStart, true);
    assert.equal(miss.answers.length, 1);
    assert.equal(miss.answers[0].label, guess.answer);
    assert.equal(miss.answers[0].points, 0);
    assert.equal(miss.answers[0].correct, 0);
    assert.equal(miss.answers[0].timed_out, 0);
    assert.equal(miss.review, null);
    if (options.mode === "english") assert.ok(miss.answers[0].example.label);
  }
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
console.log("Solo miss, deadline, skip, legacy and concurrent scoring verified.");
