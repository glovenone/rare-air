import catalog from "../content/difficulty-v1.json" with {type:"json"};

// E/M/H describe the prompt, never the rarity tier of a correct answer.
// X includes specialist and pending review. New content fails closed.
export function difficulty(q) {
  const id = q.id.replace(/^english-/, "broad-");
  if (/^broad-v1-(?:0?1?2?3?)-(?:0|p0|[456])$/.test(id)) {
    if (/-(p0|[456])$/.test(id)) return "M";
    return "E";
  }
  if (/^broad-range-(al|mz|ah|iz|ap|hs|cf|ps|mr)$/.test(id)) return /-(cf|ps|mr)$/.test(id) ? "H" : "M";
  if (id.startsWith("broad-v2-")) {
    const key=id.slice(9);
    if (["transport","countries","months","calendar","world","solar","signs","animals","zodiac","states","seasons","week","colors","instruments"].includes(key)) return "E";
    if (["canada","north","greek","states-mn","states-a","states-vowel"].includes(key)) return "M";
    return ["states-pair","states-six","greek-a","zodiac-short","north-pair"].includes(key)?"H":"X";
  }
  return catalog.byId[id] ?? "X";
}
export function family(q) {
  const id=q.id.replace(/^english-/,"broad-");
  if(id.startsWith("broad-range-")) return "initial";
  if(id.startsWith("broad-v1-")){
    const [, , group, rule]=id.split("-");
    if(rule!=="0")return rule==="p0"?"initial":"length";
    return ({0:"fruit",1:"vegetable",2:"mammal",3:"bird"})[group] || "mixed";
  }
  if(id.startsWith("broad-v2-")){
    const key=id.split("-")[2];
    return ({calendar:"months",solar:"planet",animals:"zodiac",signs:"zodiac",north:"states"})[key] || key;
  }
  return catalog.families[q.id] || q.id;
}
export function pattern(n,random=Math.random) {
  if(n<5)return [..."EEEME"];
  if(n<10)return [..."EEMHE"];
  if(n<20)return [..."EMHME"];
  // Draw from 70/20/10 before applying endpoint and adjacency protections.
  const result=[..."EEEEE"];
  for(let i=1;i<=3;i++){
    const roll=random();
    if(roll<.7 || result[i-1]==="H")continue;
    result[i]=roll>=.9 && result[i-1]==="E" && !result.includes("H")?"H":"M";
  }
  return result;
}
