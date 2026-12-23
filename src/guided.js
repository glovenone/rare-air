import {questions, schedule, topicGroups} from "./questions.js";
import {broadQuestions,englishQuestions} from "./flight-bank.js";
import {difficulty, family, pattern} from "./difficulty.js";
import slots from "../content/daily-v2.json" with {type:"json"};

export const dailySince="2026-12-24";
const simpleSets=broadQuestions.filter(q=>q.id.startsWith("broad-"));
const index=new Map([...questions,...simpleSets,...englishQuestions].map(q=>[q.id,q]));

// Frozen per-slot rings with different lengths. Each ID occurs in one ring
// only, and each ring is longer than the five-day cooldown.
export function dailyFlight(day) {
  if(day<dailySince)return schedule(day);
  const n=(Date.parse(day)-Date.parse(dailySince))/86400000;
  const [start,a,end,middle,b]=slots.map(row=>{
    const q=index.get(row[n%row.length]);
    if(!q)throw Error("Missing scheduled prompt for "+day);
    return q;
  });
  return n%2?[start,b,a,middle,end]:[start,a,b,middle,end];
}

function randomFor(key) {
  let state=2166136261;
  for(const c of key)state=Math.imul(state^c.charCodeAt(0),16777619);
  return ()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/2**32);
}
const approved = [...questions,...simpleSets].filter(q=>difficulty(q)!=="X");
const pools=new Map(topicGroups.map(group=>[group.id,approved.filter(q=>
  group.categories.includes(q.category) && (!q.id.startsWith("broad-v1-") || !/[01][23]/.test(q.id)) &&
  !q.id.startsWith("broad-range-"))]));
// Keep topic-specific fan knowledge and specialized spelling rules out of open practice.
pools.set(null,approved.filter(q=>!q.id.startsWith("broad-range-") &&
  (!q.id.startsWith("broad-v1-") || family(q)!=="mixed") &&
  !(difficulty(q)==="E" && ["MUSIC","MOVIES","CULTURE"].includes(q.category))));
pools.set("english",englishQuestions.filter(q=>family(q)!=="mixed" || /-(01|23)-0$/.test(q.id)));
export const poolFor=topic=>pools.get(topic);
export const lookupQuestion=id=>index.get(id);

// Rotate reserve cards rather than labelling expert content as easy.
// Keep larger history-safe buckets in front of recent repeats.
export function activePool(pool,random,recent){
  const groups=["E","M","H"].map(level=>pool.filter(q=>difficulty(q)===level));
  const units=Math.min(...groups.map((g,i)=>Math.floor(g.length/[7,2,1][i])));
  if(!units)return pool;
  return groups.flatMap((g,i)=>{
    const size=units*[7,2,1][i];
    const ranked=g.map(q=>({q,weight:(recent.has(q.id)?2:0)+random()})).sort((a,b)=>a.weight-b.weight);
    const unique=[],rest=[],families=new Set();
    for(const {q} of ranked){
      (families.has(family(q))?rest:unique).push(q);
      families.add(family(q));
    }
    return unique.concat(rest).slice(0,size);
  });
}

/** @param {string} seed
 * @param {{topic?: string|null,completed?:number,recent?:string[],preferred?:string[]}} options */
export function practiceFlight(seed,{topic=null,completed=0,recent=[],preferred=[]}={}) {
  const random=randomFor(seed), full=poolFor(topic);
  if(!full)throw Error("Choose an available practice topic.");
  const plan=pattern(completed,random);
  const blocked=new Set(recent), seen=new Set(), categories=new Set();
  let pool=!topic||topic==='english'?activePool(full,random,blocked):full;
  const coreFirst=/^(?:english|broad)-(?:v1-[0123]-0|v2-(?:calendar|months|countries|week|transport))$/;
  const previousFamilies=new Set(recent.slice(0,5).map(id=>index.get(id)).filter(Boolean).map(family));
  const deck=[];
  // Try distinct families in ranked order. Backtrack
  // within this five-card hand before relaxing the desired mix.
  function fill(i){
    if(i===5)return true;
    const choices=pool.filter(q=>difficulty(q)===plan[i]&&!seen.has(family(q)));
    const ranked=choices.map(q=>{
      const open=q.id.startsWith("broad-") || q.id.startsWith("english-");
      const familiar=coreFirst.test(q.id);
      const priority=(i===0 && completed<5 && familiar?-6:0)+(blocked.has(q.id)?100:0)+(preferred.includes(q.id)?-12:0)
        +(previousFamilies.has(family(q))?2:0)+(categories.has(q.category)?1:0)
        +(i===0 && !topic && !open?8:0)+random();
      return {q,priority};
    }).sort((a,b)=>a.priority-b.priority);
    const tried=new Set();
    for(const {q} of ranked){
      const key=family(q);
      if(tried.has(key))continue;
      tried.add(key);
      seen.add(key); categories.add(q.category); deck.push(q);
      if(fill(i+1))return true;
      deck.pop(); seen.delete(key);
      if(!deck.some(item=>item.category===q.category))categories.delete(q.category);
    }
    return false;
  }
  // Small topics may not have five independent easy families.
  if(!fill(0)){
    pool=full;
    if(fill(0))return deck;
    for(const i of [3,2,1]){
      if(plan[i]!=="E")continue;
      plan[i]="M";
      if(fill(0))return deck;
    }
    throw Error("Insufficient approved questions for "+topic);
  }
  return deck;
}
