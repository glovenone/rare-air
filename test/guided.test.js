import {test} from "node:test";
import assert from "node:assert/strict";
import {activePool,dailyFlight, practiceFlight, poolFor, dailySince} from "../src/guided.js";
import {difficulty, pattern, family} from "../src/difficulty.js";
import {schedule,practiceTopics,questions} from "../src/questions.js";
import {createRelay,relayAction,startBot,relayDeck} from "../src/relay.js";

test("five slots and both protected ends at all thresholds",()=>{
  for (const n of [0,4,5,9,10,19,20,100]) {
    for(let i=0;i<50;i++) {
      const p=pattern(n);
      if(n<20)assert.equal(p.join(""), n<5?"EEEME":n<10?"EEMHE":"EMHME");
      assert.equal(p[0]+p[4],"EE");
      assert.ok(p.filter(x=>x==="H").length<=1);
      assert.ok(!p.join("").match(/HH|HMH/));
    }
  }
});
test("UTC daily decks are immutable, family-safe and globally beginner friendly",()=>{
  assert.deepEqual(dailyFlight("2026-12-23"),schedule("2026-12-23"));
  let recent=[];
  for(let day=0;day<180;day++){
    const key=new Date(Date.parse(dailySince)+day*86400000).toISOString().slice(0,10);
    const deck=dailyFlight(key);
    assert.deepEqual(deck,dailyFlight(key));
    assert.equal(deck.map(difficulty).join(""),"EEEME");
    assert.equal(new Set(deck.map(family)).size,5);
    assert.ok(deck.every(q=>!recent.includes(q.id)));
    recent=[...deck.map(q=>q.id),...recent].slice(0,25);
  }
  assert.equal(difficulty(questions.find(q=>q.prompt.includes("RFC 9110"))),"X");
});
test("all topics and vocabulary match quotas, with recent flights avoided",()=>{
  for(const topic of [null,"english",...practiceTopics.map(t=>t.id)]){
    for(const completed of [0,5,10,20]){
      const deck=practiceFlight("seed",{topic,completed});
      assert.equal(deck.length,5);
      if(completed<20)assert.equal(deck.map(difficulty).join(""),pattern(completed).join(""),topic);
      assert.equal(new Set(deck.map(family)).size,5,topic);
      assert.ok(deck.every(q=>poolFor(topic).includes(q)));
    }
  }
  let recent=[];
  for(let i=0;i<10;i++){
    const deck=practiceFlight("p"+i,{completed:i,recent});
    assert.ok(deck.every(q=>!recent.includes(q.id)));
    recent=[...deck.map(q=>q.id),...recent].slice(0,25);
  }
});
test("relay uses large sets, no professional questions, easy first",()=>{
  for(const size of [2,3,6,10])for(const en of [true,false]){
    const deck=relayDeck(size,en);
    assert.equal(deck.length,10);
    assert.equal(difficulty(deck[0]),"E");
    assert.ok(deck.every(q=>q.answers.length>=30 && !["H","X"].includes(difficulty(q))));
  }
});

test("70/20/10 rotation leaves specialist cards on reserve",()=>{
  for(const topic of [null,"english"]){
    const pool=activePool(poolFor(topic),Math.random,new Set());
    const counts=["E","M","H"].map(l=>pool.filter(q=>difficulty(q)===l).length);
    assert.deepEqual(counts,[7,2,1].map(n=>pool.length*n/10));
  }
});
test("real rooms follow the least experienced active player, AI does not reset experience",()=>{
  const room=createRelay("ABC234","Host","a",0,{capacity:2,rules:2,experience:10});
  relayAction(room,"join","b",{name:"New",experience:0},"en",1);
  relayAction(room,"start","a",{},"en",2);
  assert.equal(room.questions.map(difficulty).join(""),"EEEMEEEEME");
  const ai=createRelay("ABC234","Host","a",0,{capacity:2,rules:2,experience:10});
  startBot(ai,1,1);
  assert.equal(ai.questions.map(difficulty).join(""),"EMHMEEMHME");
});
test("all daily rings stay disjoint across future calendar cycles",()=>{
  const slots=Array.from({length:5},()=>new Set());
  for(let i=0;i<420;i++){
    const deck=dailyFlight(new Date(Date.parse(dailySince)+i*86400000).toISOString().slice(0,10));
    if(i%2)[deck[1],deck[2]]=[deck[2],deck[1]];
    deck.forEach((q,k)=>slots[k].add(family(q)));
  }
  assert.equal(new Set(slots.flatMap(s=>[...s])).size,slots.reduce((n,s)=>n+s.size,0));
});
