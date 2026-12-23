// No network access. Optional input is an aggregate Wrangler D1 JSON export.
import { readFileSync, writeFileSync } from "node:fs";
import { questions } from "../src/questions.js";
import { broadQuestions, englishQuestions } from "../src/flight-bank.js";
import { difficulty, family } from "../src/difficulty.js";
import { poolFor, activePool } from "../src/guided.js";
import rings from "../content/daily-v2.json" with {type:"json"};
import { locales } from "../public/locales.js";
const all = new Map([...questions,...broadQuestions,...englishQuestions].map(q=>[q.id,q]));
const daily=new Set(rings.flat());
const counts=pool=>["E","M","H","X"].map(level=>pool.filter(q=>difficulty(q)===level).length);
const report=["# 题目难度审核表","","由 node scripts/difficulty-audit.mjs 生成。维护规则见 question-maintenance.md。答案数不含别名。","","|题池|简单|中等|困难|暂不常规投放|","|---|---:|---:|---:|---:|"];
for(const [name,pool] of [["原题库",questions],["每日轮换",[...daily].map(id=>all.get(id))],["自由练习候选",poolFor(null)],["英语候选",poolFor("english")],["每次自由练习抽题池",activePool(poolFor(null),()=>0,new Set())],["每次英语抽题池",activePool(poolFor("english"),()=>0,new Set())]]){
  report.push("|"+name+"|"+counts(pool).join("|")+"|");
}
console.log(report.slice(6).join("\n"));
report.push("","## 常规及主题候选","","|编号|等级|每日|同类组|答案数|题目|","|---|---|---|---|---:|---|");
const skipped=[];
for(const q of all.values()){
  const level=difficulty(q);
  if(level==="X"){skipped.push(q.id);continue;}
  for(const lang of locales)if(lang.code!=="en"&&!q.localizations?.[lang.code]?.prompt)throw Error(q.id+lang.code);
  const size=new Set(q.answers.map(a=>a.label)).size;
  if(size<3)throw Error(q.id);
  report.push(["",q.id,level,daily.has(q.id)?"是":"",family(q),size,q.localizations.zh.prompt.replaceAll("|","／"),""].join("|"));
}
report.push("","## 隔离清单","","专业题或未通过常规题审核。旧题、专题和历史快照保留。按题号重新审核后再投放。","");
for(let i=0;i<skipped.length;i+=10)report.push("- "+skipped.slice(i,i+10).join("、"));
writeFileSync("content/difficulty-review.md",report.join("\n")+"\n");
if(process.argv[2]){
  const input=JSON.parse(readFileSync(process.argv[2],"utf8"));
  const groups={};
  for(const r of input[0].results){
    if(!all.has(r.question))continue;
    const level=difficulty(all.get(r.question));
    const row=groups[level]??={total:0,hits:0,timeouts:0,skips:0};
    for(const key of Object.keys(row))row[key]+=r[key];
    if(level==="E"&&r.total>=30&&r.hits/r.total<.8)console.log("复核简单题",r.question,r.hits,r.total);
  }
  console.table(groups);
}
