import {practiceFlight} from "../src/guided.js";
import assert from "node:assert/strict";
import { broadQuestions } from "../src/flight-bank.js";
import { schedule } from "../src/questions.js";
const base = process.env.TEST_URL || "http://127.0.0.1:8787";
assert.ok(["localhost", "127.0.0.1"].includes(new URL(base).hostname));
const guest = () => "rare_player=" + crypto.randomUUID();
const owner = guest(), friend = guest();
async function post(cookie, path, data, status = 200) {
  const response = await fetch(base + "/api/" + path, {
    method: "POST", headers: { cookie, "Content-Type": "application/json" }, body: JSON.stringify(data),
  });
  const result = await response.json();
  assert.equal(response.status, status, path + " " + result.error);
  return result;
}
async function finish(cookie, flight, questions) {
  const { id } = flight;
  while (!flight.done) {
    const { round } = flight;
    const active = await post(cookie, "next", { id, round });
    assert.equal(active.question.id, questions[round].id);
    flight = await post(cookie, "answer", { id, round, answer: questions[round].answers[0].label });
  }
  return flight;
}
for (const settings of [{ mode: "english" }, { mode: "practice", topic: "science" }]) {
  const { id } = await post(owner, "start", settings);
  for (let round = 0; round < 5; round++) {
    await post(owner, "next", { id, round });
    await post(owner, "answer", { id, round, answer: "" });
  }
  await post(owner, "challenge/create", { id }, 404);
}
for (const mode of ["practice", "daily"]) {
  const day = "2026-11-15";
  const { id } = await post(owner, "start", { mode, day, broad: mode === "practice" });
  await post(owner, "challenge/create", { id }, 404);
  const questions = mode === "daily" ? schedule(day) : practiceFlight(id);
  if (mode === "practice") {
    const active = await post(owner, "next", { id, round: 0 });
    questions[0] = broadQuestions.find(q => q.id === active.question.id);
    assert.ok(questions[0], "online practice includes a randomly chosen broad question");
  }
  const result = await finish(owner, { id, round: 0 }, questions);
  await post(friend, "challenge/create", { id }, 404);
  const link = await post(owner, "challenge/create", { id });
  const { ref } = link;
  assert.notEqual(ref, id);
  assert.deepEqual(Object.keys(link).sort(), ["day","mode","ref","target"]);
  assert.equal(link.target, result.answers.reduce((sum, a) => sum + a.points, 0));
  assert.deepEqual(await post(owner, "challenge/create", { id }), link);
  assert.deepEqual(await post(friend, "challenge/open", { ref, target: -1 }), link);
  assert.deepEqual((await post(owner, "challenge/list", {})).items, [link]);
  await post(friend, "challenge/revoke", { ref }, 404);
  const existing = mode === "daily" && await post(friend, "start", { day });
  const request = () => post(friend, "start", { challenge: ref, mode: "english", target: -1 });
  const [first, retry] = await Promise.all([request(), request()]);
  assert.equal(first.id, retry.id);
  assert.notEqual(first.id, id);
  if (existing) assert.equal(first.id, existing.id);
  assert.equal(first.target, link.target);
  assert.equal(first.mode, mode);
  assert.equal(first.review, null);
  const active = await post(friend, "next", { id: first.id, round: 0 });
  assert.equal((await request()).deadline, active.deadline);
  const completed = await finish(friend, first, questions);
  assert.deepEqual(completed.answers, result.answers);
  assert.equal((await request()).done, true);
  const replay = await post(friend, "start", { challenge: ref, restart: true });
  assert.equal(replay.mode, "practice");
  assert.equal(replay.replay, true);
  assert.equal(replay.target, link.target);
  assert.notEqual(replay.id, first.id);
  assert.equal(replay.round, 0);
  assert.equal(replay.review, null);
  assert.deepEqual(replay.answers, []);
  await finish(friend, replay, questions);
  await post(friend, "challenge/create", { id: replay.id }, 404);
  assert.deepEqual((await request()).answers, completed.answers);
  await post(owner, "challenge/revoke", { ref });
  await post(friend, "challenge/open", { ref }, 404);
  await post(friend, "start", { challenge: ref }, 404);
  assert.equal((await post(friend, "resume", { id: first.id })).done, true);
  const replacement = await post(owner, "challenge/create", { id });
  assert.notEqual(replacement.ref, ref);
  await post(friend, "challenge/open", { ref }, 404);
  await post(owner, "challenge/revoke", { ref: replacement.ref });
}
console.log("Guest daily and practice challenge flows passed.");

const pilot = guest();
const original = await post(pilot, "start", { mode: "daily" });
const first = await post(pilot, "next", { id: original.id, round: 0 });
const replay = await post(pilot, "start", { mode: "daily", restart: true });
assert.equal(replay.mode, "practice");
assert.equal(replay.deadline, null);
assert.equal((await post(pilot, "next", { id: replay.id, round: 0 })).question.id, first.question.id);
await post(pilot, "answer", { id: original.id, round: 0, answer: "" }, 404);
assert.equal((await post(pilot, "start", { mode: "daily" })).mode, "practice");
