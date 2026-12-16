import { test } from "node:test";
import assert from "node:assert/strict";
import { relayDeck, createRelay, relayAction, publicRelay, startBot, settleRelay, botAttempt } from "../src/relay.js";
import { relayCopy } from "../public/relay-copy.js";

const create = (options = {}) => createRelay("ABC234","Pilot","a",0,{
  rules: 2, capacity: 2, automatic: true, pool: "quick2:2", visibility: "public", ...options,
});
const submit = (room, answer, now = 1) => relayAction(room, "answer",
  room.players[room.current].token, { turn: room.turn, answer }, "en", now);

test("v2 capacity decks support every seat and all ten stages", () => {
  for (const english of [true,false]) {
    for (const [size, min] of [[2,15],[3,25],[6,35],[10,50]]) {
      const deck = relayDeck(size, english);
      assert.equal(new Set(deck.map(q => q.id)).size, 10);
      for (const q of deck) assert.ok(new Set(q.answers.map(a => a.label)).size >= min);
    }
  }
  const room = create({ capacity: 10 });
  for (let i = 1; i < 10; i++)
    relayAction(room, "join", String(i), {name: "Pilot"+i}, "en", 0);
  relayAction(room,"start","a",{},"en",0);
  room.players.forEach(p => p.hearts = 2);
  for (const q of room.questions) {
    for (const a of q.answers) assert.deepEqual(submit(room, a.label), {});
    assert.equal(room.used.length, 0);
  }
  assert.ok(room.players.every(p => p.hearts === 2 && p.score > 0 && p.charge === 0));
  assert.equal(room.status, "finished");
});

test("occupied, legacy and rated tables never convert, English glosses stay hidden until finish", () => {
  assert.equal(startBot(create({rated:true}),1,1),false);
  assert.equal(startBot(create({rules:1}),1,1),false);
  const waiting = create();
  relayAction(waiting, "join", "b", {name:"B"}, "en", 0);
  assert.equal(startBot(waiting, 1, 1), false);
  const room = create({english:true});
  assert.equal(startBot(room, 2, 60000), true);
  assert.equal(startBot(room, 1, 60001), false);
  assert.equal(room.visibility, "private");
  assert.equal(room.pool, null);
  const a = room.questions[0].answers[0];
  const practice = structuredClone(room);
  assert.equal(submit(practice, a.meanings[1], 61000).feedback, "unmatched");
  assert.equal(practice.current, 1);
  settleRelay(practice, practice.moveAt, () => .9999);
  assert.equal(practice.current, 0);
  assert.equal(practice.stage, 1);
  assert.equal(practice.moveAt, null);
  assert.deepEqual(submit(room, a.label, 89000), {});
  assert.equal(room.deadline,97000);
  const snapshot = () => publicRelay(room,"a","zh",90000);
  assert.deepEqual(snapshot().used,[a.label]);
  assert.equal(snapshot().events[0].meaning,undefined);
  settleRelay(room, 999999, () => 0);
  assert.equal(snapshot().status,"finished");
  assert.equal(snapshot().events[0].meaning,a.meanings[1]);
  assert.equal(snapshot().players[1].bot,true);
  assert.ok(snapshot().players[1].score > 0);
});

test("seeded first attempts and full games against a steady six-second opponent", t => {
  let seed = 42;
  const random = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2**32);
  const room = create({english:true});
  room.questions = relayDeck(2, true, random);
  for (let level = 1; level <= 3; level++) {
    room.ai = level;
    let correct = 0, wins = 0, turns = 0;
    for (let i = 0; i < 5000; i++) if (botAttempt(room, random)) correct++;
    assert.ok(Math.abs(correct/5000 - [0,.65,.82,.95][level]) < .03);
    const original = Math.random;
    try {
      Math.random = random;
      for (let i = 0; i < 100; i++) {
        const game = create({english:true});
        startBot(game, level, 0);
        let now = 0;
        while (game.status === "playing") {
          if (game.players[game.current].bot) {
            now = Math.min(game.moveAt, game.deadline);
            settleRelay(game, now, random);
          } else {
            now += 6000;
            const answer = game.questions[game.stage].answers.find(a => !game.used.includes(a.label));
            submit(game, random() < .75 ? answer.label : "unlisted-guess", now);
          }
        }
        if (publicRelay(game,"a","en",now).players[1].rank === 1) wins++;
        turns += game.turn - 2;
      }
    } finally { Math.random = original; }
    t.diagnostic(JSON.stringify({level, accuracy: correct/5000, wins, meanTurns: turns/100}));
  }
});

test("copy covers eleven interface languages", () => {
  for (const lang of "en zh es fr pt de ja ko ru ar id".split(" ")) {
    const copy = relayCopy(lang);
    assert.ok(copy.incompatible && copy.levels.every(Boolean));
    for (const key of ["rules", "guide", "timing", "unmatched", "repeat", "yourTurn", "answering"]) {
      assert.ok(copy[key]?.trim());
      if (lang !== "en") assert.notEqual(copy[key], relayCopy("en")[key]);
    }
  }
});

test("leaving at or after the last deadline cannot change the winner", () => {
  const room = create();
  relayAction(room,"join","b",{name:"Pilot B"},"en",0);
  relayAction(room,"start","a",{},"en",0);
  const loser = room.players[room.current];
  const winner = room.players.find(p => p !== loser);
  loser.score = 500;
  loser.hearts = winner.hearts = 1;
  relayAction(room,"leave",winner.token,{},"en",room.deadline);
  assert.equal(room.status,"finished");
  assert.equal(winner.hearts,1);
  const settled = structuredClone(room);
  relayAction(room,"leave",winner.token,{},"en",90000);
  assert.deepEqual(room,settled);
});
