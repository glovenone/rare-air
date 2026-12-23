import assert from "node:assert/strict";
import {localD1} from "./local-d1.mjs";
import {lookupQuestion} from "../src/guided.js";
import {difficulty} from "../src/difficulty.js";
const base=process.env.TEST_URL;
assert.ok(["localhost","127.0.0.1"].includes(new URL(base).hostname));
const guest=crypto.randomUUID();
async function post(path,body,player=guest){
  const response=await fetch(base+"/api/"+path,{method:"POST",
    headers:{Cookie:"rare_player="+player,"Content-Type":"application/json"},body:JSON.stringify(body)});
  const data=await response.json();
  assert.equal(response.status,200,JSON.stringify(data.error));
  return data;
}
let recent=[];
async function flight(n,mode="practice"){
  let {id}=await post("start",{mode,completed:100});
  const cards=[];
  for(let round=0;round<5;round++){
    const {question}=await post("next",{id,round});
    assert.equal(question.answers,undefined);
    const q=lookupQuestion(question.id);
    cards.push(q);
    const body={id,round,answer:n<0?"":round===1?"no such answer":q.answers[0].label};
    const result=await post("answer",body);
    if(round===4){
      assert.ok(result.done);
      assert.equal((await post("answer",body)).applied,undefined);
    }
  }
  const pattern=cards.map(difficulty).join("");
  if(n<20)assert.equal(pattern,n<5?"EEEME":n<10?"EEMHE":"EMHME",mode+" "+n);
  else assert.match(pattern,/^E[EMH]{3}E$/);
  if(mode==="practice"&&n>=0){
    assert.equal(cards.filter(q=>recent.includes(q.id)).length,0);
    recent=[...cards.map(q=>q.id),...recent].slice(0,25);
  }
}
await post("start",{mode:"practice"});
await flight(-1);
for(let n=0;n<=20;n++)await flight(n);
await flight(0,"english");
const host={name:"A",token:crypto.randomUUID(),capacity:2,rules:2};
const guest2={...host,token:crypto.randomUUID(),name:"B"};
const {code}=await post("relay/create",host);
await post("relay/join",{...guest2,code},guest2.token);
const start=await post("relay/start",{...host,code});
await post("relay/answer",{...host,code,turn:start.turn,answer:"unmatched"});
await post("relay/leave",{...guest2,code},guest2.token);
await post("relay/state",{...host,code});
const rows=JSON.parse(localD1(["--local","--json","--command",
  "SELECT completed FROM relay_experience WHERE player IN ('"+guest+"','"+guest2.token+"')"],{encoding:"utf8"}));
assert.deepEqual(rows[0].results,[{completed:1}]);
console.log("PASS 21 flights, skipped and abandoned sessions, retries, separate English progression and relay counter");
