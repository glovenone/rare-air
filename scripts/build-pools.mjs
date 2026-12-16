import {readFile,writeFile} from "node:fs/promises";
import {normalize, questionKey} from "../src/answers.js";
import {locales} from "../public/locales.js";
import {bank} from "../src/bank.js";
import {questions as legacy} from "../src/legacy-questions.js";
import {workshop} from "../src/workshop.js";
import {withTranslations} from "../src/localization.js";
import {board} from "../src/pools/board.js";
import {calendar} from "../src/pools/calendar.js";
import {music} from "../src/pools/music.js";
import {puzzles} from "../src/pools/puzzles.js";
import {atlas} from "../src/pools/atlas.js";
import {words} from "../src/pools/words.js";

const base=[...legacy,...bank,...workshop].map(withTranslations);
const codes=locales.map(x=>x.code);
const sources={words,puzzles,board,calendar,music,atlas};
const rejected=[], seenIds=new Set(base.map(q=>q.id));
const seenPrompts=codes.map(code=>new Set(base.map(q=>q.localizations[code]?.prompt || q.prompt)));
const answerKey = names => names.slice().sort().join("|");
const seenSets=new Set(base.map(q=>answerKey(q.answers.map(a=>normalize(a.label)))));
const library=[], index=new Map(), accepted=[], counts={};
const held=JSON.parse(await readFile("content/pool-review.json","utf8"));
function check(value,reason) { if(!value) throw Error(reason); }
function chinese(n) {
  const d="零一二三四五六七八九";
  if(n<10)return d[n];
  if(n<100)return (n<20?"":d[Math.floor(n/10)])+"十"+(n%10?d[n%10]:"");
  const tail=n%100;
  return d[Math.floor(n/100)]+"百"+(tail===0?"":(tail<10?"零":tail<20?"一":"")+chinese(tail));
}
const units = {
  teams:["队"], league:["分"], baskets:["球","个"], change:["枚","枚硬币"],
  bus:["分","分钟"], journey:["公里","千米"], exchange:["包"], target:["分"], clock:["点","时"],
};
function compile(q) {
  const {id,family,category,prompts,rows}=q;
  check(/^[a-z0-9][a-z0-9-]+$/.test(id)&&!seenIds.has(id),"编号无效或重复");
  check(family && ["GEOGRAPHY","HISTORY","SPORT","SPORTS","LANGUAGE","EVERYDAY","GAMES","FOOD","MATH","NATURE","MUSIC","SPACE","SCIENCE","TECH","ARTS","BOOKS","MOVIES"].includes(category),"未知分类");
  check(prompts.length===codes.length && prompts.every(s=>s.trim() && s.length<=250 && !/undefined|@[0-9]/.test(s)),"题干缺失、过长或有未替换标记");
  for(const [i,p] of prompts.entries())check(!seenPrompts[i].has(p),codes[i]+" 题干重复");
  check(rows.length>=3 && rows.length<=100,"答案数量不符合要求");
  const keys=codes.map(()=>new Map());
  const answerRows=rows.map((row,j)=>{
    check(row.length===codes.length,"缺少翻译");
    const labels=row.map(text=>[...new Set(text.split("/").map(s=>s.trim()))]);
    const value=labels[0][0];
    if(/^\d{1,3}$/.test(value)) {
      const z=chinese(+value);
      const more=new Set([...labels[1],z]);
      if (family.startsWith("puzzle-")) {
        for (const unit of units[family.slice(7)] || []) {
          more.add(value + unit);
          more.add(z + unit);
        }
        if (["puzzle-bus", "puzzle-clock"].includes(family) && +value < 10) {
          more.add("0" + value);
          for (const lang of labels) lang.push("0" + value);
        }
      }
      if(family.startsWith("calendar-")){
        const unit=["calendar-five","calendar-weekend"].includes(family)?"月":"号";
        for (const alias of [value,z]) {more.add(alias+unit); if(unit==="号")more.add(alias+"日");}
      }
      labels[1]=[...more];
    }
    for(let i=0;i<codes.length;i++){
      for(const s of [...labels[i], ...labels[0]]) {
        const key=questionKey(q,s);
        check(key && s.length<=100, codes[i]+" 答案无效 "+s);
        check(!keys[i].has(key)||keys[i].get(key)===j,codes[i]+" 别名冲突 "+s);
        keys[i].set(key,j);
      }
    }
    return labels;
  });
  const key=answerKey(answerRows.map(r=>questionKey(q,r[0][0])));
  check(!seenSets.has(key),"答案集合重复");
  if(Object.hasOwn(held,id))throw Error("人工暂停 "+held[id]);
  seenSets.add(key);seenIds.add(id);
  prompts.forEach((p,i)=>seenPrompts[i].add(p));
  const refs=answerRows.map(labels=>{
    const value=JSON.stringify(labels);
    if(!index.has(value)){index.set(value,library.length);library.push(labels);}
    return index.get(value);
  });
  accepted.push([id,family,category,prompts,refs]);
}
for(const [source,generate] of Object.entries(sources)){
  const start=accepted.length;
  for(const q of generate(base)){
    try{compile(q);}catch(e){rejected.push([q.id,e.message]);}
  }
  counts[source]=accepted.length-start;
}
console.log(counts, {total:base.length+accepted.length,filtered:rejected.length});
const summary=["# 扩展题目审核清单","","按题型生成，修改请看 [维护手册](question-maintenance.md)。同一题的翻译和别名不计入题数。","",
  "入选 "+accepted.length+" 题，另有 "+base.length+" 道基础与手编题。","","## 未入选","","| 题号 | 原因 |","|---|---|",
  ...rejected.map(([id,reason])=>"| "+id+" | "+reason+" |"),"","## 入选","","| 题号 | 题目 | 可选答案数 | 中文答案与别名 |","|---|---|---|---|",
  ...accepted.map(([id,,,prompts,refs])=>"| "+id+" | "+prompts[1]+" | "+refs.length+" | "+refs.map(i=>library[i][1].join("/")).join("、")+" |")];
await writeFile("content/pool-index.md",summary.join("\n")+"\n");
const invalid=rejected.filter(([,s])=>s!=="答案集合重复"&&!s.endsWith(" 题干重复")&&!s.startsWith("人工暂停"));
if(invalid.length)throw Error(JSON.stringify(invalid.slice(0,8)));
const array=items=>"[\n"+items.map(v=>JSON.stringify(v)).join(",\n")+"\n]";
await writeFile("src/pool-data.js","// Generated by scripts/build-pools.mjs. Server and native offline only.\nexport const library = "+array(library)+";\nexport const entries = "+array(accepted)+";\n");
