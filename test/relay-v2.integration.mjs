import assert from "node:assert/strict";
import { localD1 } from "./local-d1.mjs";
import { englishQuestions } from "../src/flight-bank.js";

const base = process.env.TEST_URL || "http://127.0.0.1:8787";
const pilot = () => ({token: crypto.randomUUID(), name:"Pilot", rules:2, capacity:2});
async function call(action, body, status = 200) {
  const response = await fetch(base + "/api/relay/" + action, {
    method: "POST", headers: {"Content-Type":"application/json",Cookie:"rare_player="+body.token},
    body: JSON.stringify(body),
  });
  const data = await response.json();
  assert.equal(response.status, status, action + " " + JSON.stringify(data.error));
  return data;
}
const host = pilot(), guest = pilot(), waiting = {...pilot(),english:true};
const plain = await call("match", host);
assert.equal(plain.status, "waiting");
const words = await call("match",waiting);
assert.equal(words.status,"waiting");
assert.notEqual(words.code,plain.code);
assert.equal(words.stages,10);
assert.equal(words.fallbackAt - words.serverNow,60000);
const list = await call("list", waiting);
assert.ok(list.rooms.some(r => r.code === words.code));
assert.ok(!list.rooms.some(r => r.code === plain.code));
await call("join",{...guest,code:words.code,rules:undefined},409);
assert.equal((await call("practice",{...waiting,code:words.code})).status,"waiting");
const second = await call("match",{...guest,language:"ar"});
assert.equal(second.code, plain.code);
assert.equal(second.status,"playing");
const priority = await call("practice",{...host,code:plain.code,ai:2});
assert.equal(priority.ai,null);
assert.equal(priority.players.length,2);
assert.equal(priority.question.id, second.question.id);
assert.notEqual(priority.question.prompt, second.question.prompt);

assert.match(words.code,/^[A-Z2-9]{6}$/);
localD1(["--local","--command",
  "UPDATE relay_rooms SET state_json=json_set(state_json,'$.created',"+(Date.now()-65000)+"),revision=revision+1 WHERE code='"+words.code+"'"]);
const session = {...waiting, code:words.code};
const [one,two] = await Promise.all([call("practice",session),call("practice",session)]);
assert.ok([1,2].includes(one.ai));
assert.equal(one.ai,two.ai);
assert.equal(one.players[1].id,two.players[1].id);
assert.equal(one.visibility,"private");
assert.equal(one.rated,false);
assert.equal(one.automatic,false);
assert.equal(one.players[1].bot,true);
assert.equal(one.question.answers,undefined);
const q = englishQuestions.find(q => q.id === one.question.id);
const answer = q.answers[0].label;
const turn = await call("answer",{...session,turn:one.turn,answer,language:"zh"});
assert.deepEqual(turn.used,[answer]);
assert.equal(turn.events[0].meaning, undefined);
await call("join",{...pilot(),code:words.code},409);
const hard = await call("create",{...pilot(),ai:3,capacity:10,visibility:"public"});
assert.equal(hard.capacity,2);
assert.equal(hard.ai,3);
assert.equal(hard.visibility,"private");
await call("leave",{...host,code:plain.code});
console.log("PASS: separate queues, version checks, human precedence, automatic AI CAS, glossary gating and private practice.");
