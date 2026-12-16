import { readFile, readdir, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { normalize } from "../src/answers.js";
import { questions as legacy } from "../src/legacy-questions.js";
import { bank } from "../src/bank.js";
import { locales } from "../public/locales.js";

const languages = locales.map(l => l.code);
const split = (text, separator) => text.split(separator).map(s => s.trim());
const categories = new Set(["EVERYDAY","FOOD","NATURE","MATH","TECH","LANGUAGE","SPORT","GAMES","SPACE","SCIENCE","GEOGRAPHY","ARTS","MUSIC","HISTORY","MOVIES","BOOKS"]);
const check = (ok, msg) => { if (!ok) throw Error(msg); };
function columns(value) {
  const words = split(value, "~");
  check(words.length === languages.length && words.every(Boolean), "需提供完整的 11 种语言");
  return words;
}
function numberName(n) {
  const digits = "零一二三四五六七八九";
  if (n < 10) return digits[n];
  return (n >= 20 ? digits[Math.floor(n/10)] : "") + "十" + (digits[n%10] || "");
}
function names(value,id) {
  // Shared symbols, numbers and letters need no separate translations.
  if (/^clock-\d+$/.test(id) && /^\d+$/.test(value))
    return languages.map(lang => lang === "zh" ? [value,numberName(+value),value+"点",numberName(+value)+"点"] : [value]);
  if (id === "day-hours" && /^\d+$/.test(value)) return languages.map(lang => {
    const padded=value.padStart(2,"0");
    return [...new Set([padded,value,...(lang==="zh" ? [value+"点",numberName(+value)+"点",numberName(+value)] : [])])];
  });
  if (id === "all-months" && /^\d+$/.test(value)) return languages.map(lang=>lang==="zh" ? [value,numberName(+value),value+"日",value+"号",numberName(+value)+"号"] : [value]);
  if (/^[A-Za-z]$|^(0|[1-9]\d?)$/.test(value)) return languages.map(lang =>
    lang === "zh" && /^\d+$/.test(value) ? [value,numberName(+value)] : [value]);
  return columns(value).map(s => split(s,"/"));
}
function compile(id, category, prompts, keys) {
  check(categories.has(category), "不支持的主题");
  const text = columns(prompts);
  check(text.every(s => s.length >= 4 && s.length <= 220), "题干长度异常");
  const rows = split(keys,";").map(value=>names(value,id));
  check(rows.length >= 3 && rows.length <= 60, "需 3 至 60 个不同答案");
  const answers = rows.map(([en],i) => ({
    label: en[0], aliases: en.slice(1), tier: 1 + Math.floor(4*i/rows.length)
  }));
  const localizations = Object.fromEntries(languages.map((lang,col) => {
    const known = new Map();
    for (const [i,row] of rows.entries()) {
      for (const label of [...row[col],...row[0]]) {
        const key = normalize(label);
        check(key && label.length <= 100, lang+" 存在无效答案");
        check(!known.has(key) || known.get(key) === i, lang+" 答案或别名冲突 "+label);
        known.set(key,i);
      }
    }
    return [lang,{prompt:text[col],answers:rows.map(r=>r[col][0]),aliases:rows.map(r=>r[col].slice(1))}];
  }));
  return {id:"studio-"+id,category,prompt:text[0],answers,localizations};
}

export function review(files, existing = []) {
  const ids = new Set(existing.map(q=>q.id));
  const prompts = new Set(existing.map(q=>normalize(q.prompt)));
  const chinese = new Set();
  const accepted = [], log = [];
  for (const [file,body] of files) {
    let found = false;
    for (const [i,raw] of body.split(/\r?\n/).entries()) {
      const line = raw.trim();
      if (!line.startsWith("|") || /^\|\s*(ID\s*\||:?-{2,})/.test(line)) continue;
      found = true;
      const cells = split(line.slice(1,-1),"|");
      const [id,status,category,text="",keys="",note=""] = cells;
      const entry = {file,line:i+1,id,prompt:split(text,"~")[1] || text,note,status};
      log.push(entry);
      try {
        check(line.endsWith("|") && cells.length===6,"需要六列，行首行尾均需竖线");
        check(/^[a-z][a-z0-9-]{2,60}$/.test(id),"编号格式有误");
        check(note,"缺少审核说明");
        check(["合格","待审","不合格"].includes(status),"未知状态");
        if (status !== "合格") continue;
        const q = compile(id,category,text,keys);
        check(!ids.has(q.id),"编号重复");
        check(!prompts.has(normalize(q.prompt)) && !chinese.has(normalize(entry.prompt)),"题干重复");
        ids.add(q.id);
        prompts.add(normalize(q.prompt));
        chinese.add(normalize(entry.prompt));
        entry.count=q.answers.length;
        entry.examples=q.localizations.zh.answers.map((label,i)=>[label,...q.localizations.zh.aliases[i]].join("/")).join("、");
        accepted.push(q);
      } catch (e) {
        entry.status="校验失败";
        entry.note=e.message;
      }
    }
    check(found,file+" 缺少题目表格");
  }
  return {accepted,log};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = "content/workshop/";
  const files = [];
  for(const file of (await readdir(dir)).filter(f=>f.endsWith(".md")).sort())
    files.push([file,await readFile(dir+file,"utf8")]);
  check(files.length,"找不到题库文档");
  const {accepted,log}=review(files,[...legacy,...bank]);
  const failed=log.filter(row=>row.status==="校验失败");
  const report = ["# 新题审核清单","","由 npm run questions:build 生成。请修改来源表格，重新构建后再验收。","",
    "合格 "+accepted.length+" 题，未入选 "+(log.length-accepted.length)+" 题。","",
    "| 状态 | 来源 | 中文题目 | 答案数 | 中文答案与别名 | 审核说明 |","|---|---|---|---|---|---|",
    ...log.map(r=>"| "+r.status+" | ["+r.id+"](workshop/"+r.file+"#L"+r.line+") | "+r.prompt+" | "+(r.count || "—")+" | "+(r.examples || "—")+" | "+r.note+" |")];
  await writeFile("content/question-review.md",report.join("\n")+"\n");
  check(!failed.length,"存在无效记录，详见 content/question-review.md。已保留上一版题库。");
  await writeFile("src/workshop.js","// Generated by npm run questions:build. Server only.\nexport const workshop = [\n"+accepted.map(q=>"  "+JSON.stringify(q)+",").join("\n")+"\n];\n");
  console.log(report[4]);
}
