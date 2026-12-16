import {entries,library} from "./pool-data.js";
import {locales} from "../public/locales.js";

// Keep each multilingual answer once. Only selected questions need a full snapshot.
export function questionFamily(q) {
  if (q.id.startsWith("studio-absent-")) return "absent";
  if (q.family?.startsWith("atlas-") && q.category === "SPORT") return "world-cup";
  if (q.family?.startsWith("chess-")) return "chess";
  if (q.family?.startsWith("music-")) return "music-notes";
  return q.family || q.id;
}

/** @type {(import("./questions.js").Question & {family:string, answerCount:number})[]} */
export const additions = entries.map(([id,family,category,prompts,refs])=>{
  let answers, localizations;
  return {
    id, family, category, prompt:prompts[0], answerCount:refs.length,
    get answers() {
      return answers ??= refs.map((ref,i)=>{
        const [label,...aliases]=library[ref][0];
        return {label,aliases,tier:1+Math.floor(4*i/refs.length)};
      });
    },
    get localizations() {
      return localizations ??= Object.fromEntries(locales.map(({code},lang)=>[code,{
        prompt:prompts[lang], answers:refs.map(ref=>library[ref][lang][0]),
        aliases:refs.map(ref=>library[ref][lang].slice(1)),
      }]));
    },
  };
});
