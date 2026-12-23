import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { readFile } from "node:fs/promises";
import { build } from "esbuild";
const source = await readFile(
  new URL("../public/app.js", import.meta.url),
  "utf8",
);
const substitutes = {
  "./i18n.js": `export const language=()=> 'en',initialLanguage=()=> 'en',selectLanguage=()=>{},applyLanguage=()=>{},createLanguageSelector=()=>{}; export function t(a,...v){return Array.isArray(a)?a.reduce((s,p,i)=>s+(i?v[i-1]:'')+p,''):String(a)}`,
  "./locales.js": `export const localizedPath=p=>p`,
  "./passport.js": `export const initPassport=()=>({account:()=>null})`,
  "./progression.js": `export const decorateSubject=()=>{},initProgression=()=>({openRoutes(){},decorateLog(){}})`,
  "./relay.js": `export const initRelay=()=>({})`,
  "./environments.js": `export const setEnvironment=()=>{}`,
  "./platform.js": `export const native=false,publicOrigin='http://localhost',request=(...a)=>__request(...a),haptic=async()=>{},shareFlight=async()=>{}`,
  "/sky.js": `export const setFlight=()=>{}`,
};
const bundled = await build({
  stdin: {
    contents: source,
    resolveDir: fileURLToPath(new URL("../public/", import.meta.url)),
    sourcefile: "app.js",
  },
  bundle: true,
  write: false,
  format: "iife",
  platform: "browser",
  plugins: [
    {
      name: "browser-boundaries",
      setup(b) {
        b.onResolve({ filter: /.*/ }, (a) =>
          a.path in substitutes
            ? { path: a.path, namespace: "fixture" }
            : undefined,
        );
        b.onLoad({ filter: /.*/, namespace: "fixture" }, (a) => ({
          contents: substitutes[a.path],
          loader: "js",
        }));
      },
    },
  ],
});
class Element extends EventTarget {
  constructor() {
    super();
    this.dataset = {};
    this.attributes = new Map();
    this.style = { setProperty() {} };
    this.classList = { add() {}, remove() {}, toggle() {} };
    this.textContent = "";
    this.value = "";
    this.children = [];
  }
  setAttribute(key, value) { this.attributes.set(key, String(value)); }
  replaceChildren(...nodes) {
    this.children = nodes;
  }
  append(...nodes) {
    this.children.push(...nodes);
  }
  insertBefore(node, next) {
    if (!next) this.append(node);
    else this.children.splice(this.children.indexOf(next), 0, node);
  }
  select() { this.selected = true; }
  focus() {}
  close() {}
  showModal() {}
  getBoundingClientRect() {
    return { left: 0, right: 400, top: 0, bottom: 800 };
  }
}
const tick = () => new Promise((resolve) => setImmediate(resolve));
function deferred() {
  let resolve;
  const promise = new Promise((r) => (resolve = r));
  return { promise, resolve };
}
async function page(handler, hash = '', search = '') {
  const nodes = new Map(),
    storage = new Map(),
    timeouts = [],
    calls = [];
  const el = (id) => {
    if (!nodes.has(id)) nodes.set(id, new Element());
    return nodes.get(id);
  };
  el("timer").parentElement = new Element();
  const body = new Element();
  body.dataset.view = "home";
  const document = {
    body,
    documentElement: new Element(),
    getElementById: el,
    createElement: () => new Element(),
    createTextNode: (text) => ({ textContent: text }),
    querySelector: () => null,
    querySelectorAll: () => [],
  };
  const window = new EventTarget();
  const metrics = [];
  window.rareMetric = (...args) => metrics.push(args);
  window.scrollTo = () => {};
  const context = {
    window,
    document,
    location: {
      href: "http://localhost/" + search + hash,
      pathname: "/",
      search,
      hash,
      origin: "http://localhost",
    },
    history: { replaceState(_, __, url) { context.location.hash = new URL(url, context.location.origin).hash; } },
    localStorage: {
      getItem: (k) => storage.get(k) ?? null,
      setItem: (k, v) => storage.set(k, v),
      removeItem: (k) => storage.delete(k),
    },
    addEventListener: window.addEventListener.bind(window),
    Event,
    CustomEvent,
    matchMedia: () => ({ matches: false }),
    URL,
    console,
    setInterval: () => 1,
    clearInterval() {},
    setTimeout: (fn) => timeouts.push(fn),
    clearTimeout() {},
    __request: async (path, body) => {
      path = path.split("?")[0];
      calls.push(path);
      if (path === "puzzle")
        return {
          day: "2026-11-17",
          number: 6,
          bankSize: 601,
          reset: Date.now() + 100000,
          topics: [],
        };
      return handler(path, body);
    },
  };
  vm.runInNewContext(bundled.outputFiles[0].text, context);
  await tick();
  return { el, body, window, storage, timeouts, calls, metrics, location:context.location };
}
const flight = (extra = {}) => ({
  id: "old-flight",
  day: "2026-11-17",
  mode: "daily",
  round: 0,
  answers: [],
  done: false,
  awaitingStart: false,
  serverNow: Date.now(),
  deadline: Date.now() + 30000,
  question: { prompt: "A visible live question", category: "SCIENCE" },
  ...extra,
});
test("the real game ignores a pending start response after a passport transition", async () => {
  const start = deferred();
  const p = await page(() => start.promise);
  const action = p.el("start").onclick();
  assert.equal(p.el("relay-entry").disabled, true);
  p.window.dispatchEvent(new Event("rare:identity"));
  start.resolve(flight());
  await action;
  assert.equal(p.body.dataset.view, "home");
  assert.equal(p.storage.has("rare:sessions"), false);
  assert.equal(p.el("error").textContent, "");
});
test("history refresh leaves an active flight and its question on screen", async () => {
  const p = await page(async () => flight());
  await p.el("start").onclick();
  assert.equal(p.body.dataset.view, "play");
  p.window.dispatchEvent(new Event("rare:history"));
  assert.equal(p.body.dataset.view, "play");
  assert.equal(p.el("question").textContent, "A visible live question");
});
test("an account change during preparation cancels the old countdown without starting its server clock", async () => {
  const p = await page(async () => flight({ awaitingStart: true }));
  const action = p.el("start").onclick();
  await tick();
  assert.equal(p.body.dataset.view, "launch");
  p.window.dispatchEvent(new Event("rare:identity"));
  p.timeouts.shift()();
  await action;
  assert.equal(p.body.dataset.view, "home");
  assert.equal(p.calls.includes("next"), false);
  assert.equal(p.el("error").textContent, "");
});
test("a pending answer cannot render old account results after logout", async () => {
  const answer = deferred();
  const p = await page(async (path) =>
    path === "answer" ? answer.promise : flight(),
  );
  await p.el("start").onclick();
  const action = p.el("skip").onclick();
  p.window.dispatchEvent(new Event("rare:identity"));
  answer.resolve(
    flight({
      round: 1,
      awaitingStart: true,
      answers: [{ points: 1000, tier: 4, correct: true }],
    }),
  );
  await action;
  assert.equal(p.body.dataset.view, "home");
  assert.equal(p.el("error").textContent, "");
});


test("flight HUD and history distinguish tiers without relying on color", async () => {
  const answers = [
    { tier: 0, points: 0, correct: false },
    { tier: 1, points: 100, correct: true },
    { tier: 2, points: 250, correct: true },
    { tier: 3, points: 500, correct: true },
    { tier: 4, points: 1000, correct: true },
  ];
  const expected = ["–", "●", "▲", "◆", "✦"];
  const tiers = ["No lift", "Common", "Uncommon", "Rare", "Exceptional"];
  const deadline = Date.now() + 30000;
  for (let count = 1; count <= answers.length; count++) {
    const p = await page(async () => flight({ round: count, answers: answers.slice(0, count), awaitingStart: true, deadline }));
    await p.el("start").onclick();
    const markers = p.el("progress").children;
    assert.deepEqual(markers.slice(0, count).map(node => node.textContent), ["–", "✓", "✓", "✓", "✓"].slice(0, count));
    markers.slice(0, count).forEach((node, index) => {
      assert.equal(node.attributes.get("role"), "img");
      assert.equal(node.attributes.get("aria-label"), index === 0 ? "STAGE 1 OF 5 · Skipped" : `STAGE ${index + 1} OF 5 · ${tiers[index]}, ${answers[index].points} meters`);
      assert.equal(node.attributes.has("aria-current"), false);
    });
    assert.equal(p.el("rarity-medal").textContent, expected[count - 1]);
    assert.deepEqual(p.el("reveal-route").children.slice(0, count).map(node => node.children[0].textContent), expected.slice(0, count));
    assert.equal(p.el("reveal-points").textContent, "+" + answers[count - 1].points.toLocaleString("en"));
    assert.equal(p.body.dataset.view, "reveal");
  }
  const p = await page(async () => flight({ round: 1, answers: answers.slice(0, 1), deadline }));
  await p.el("start").onclick();
  assert.equal(p.el("progress").children[1].attributes.get("aria-current"), "step");
  assert.equal(p.el("progress").children[2].attributes.get("aria-label"), "STAGE 3 OF 5 · Upcoming flight stage");
  p.storage.set("rare:history", JSON.stringify({ sample: { day: "2026-11-17", score: 1850, tiers: [0, 1, 2, 3, 4] } }));
  p.el("stats").onclick();
  const history = p.el("modal-content").children[0].children.find(node => node.className === "history-flight");
  assert.deepEqual(history.children[1].children.map(node => node.textContent), expected);
  assert.deepEqual(history.children[1].children.map(node => node.attributes.get("aria-label")), tiers);
});

test("the progress row distinguishes timeouts, misses and the active question", async () => {
  const p = await page(async () => flight({ round: 2, deadline: Date.now()+30000, answers: [
    {tier:0,points:0,timed_out:true}, {tier:0,points:0,label:"miss"}
  ] }));
  await p.el("start").onclick();
  const [timeout,miss,active] = p.el("progress").children;
  assert.equal(timeout.textContent,"◷");
  assert.equal(miss.textContent,"×");
  assert.equal(active.attributes.get("aria-current"),"step");
});

test("localized practice link starts only once, never ahead of an invite", async () => {
  const p = await page(path => flight({
    mode: "practice", awaitingStart: path === "start", applied: path === "next",
  }), "#practice");
  for (let i = 0; i < 3; i++) {
    p.timeouts.shift()();
    await tick();
  }
  assert.equal(p.body.dataset.view, "play");
  assert.equal(p.location.hash, "");
  assert.deepEqual(p.metrics, [["mode_select","practice"],["game_start","practice"]]);
  p.el("back-home").onclick();
  p.window.dispatchEvent(new CustomEvent("rare:network", { detail: { connected: true } }));
  await tick();
  assert.equal(p.calls.filter(x=>x==="start").length,1);
  const invited = await page(() => flight(), "#practice", "?room=ABCD");
  assert.equal(invited.calls.includes("start"),false);
  const friend = await page(() => flight(), "#practice", "?friend=ABCD");
  assert.equal(friend.calls.includes("start"), false);
});
test("edge warning appears only during last five seconds and clears on exit", async () => {
  for (const seconds of [6, 5, 0]) {
    const now=Date.now();
    const p=await page(()=>flight({serverNow:now,deadline:now+seconds*1000}));
    await p.el("start").onclick();
    assert.equal(p.body.dataset.warning,seconds===5 ? "on" : undefined);
    p.el("back-home").onclick();
    assert.equal(p.body.dataset.warning,undefined);
  }
});

test("a stale submission cannot repeat completion metrics", async () => {
  const p = await page(path => path === "answer"
    ? flight({ done: true, round: 5, answers: Array(5).fill({points:0,tier:0}) })
    : flight());
  await p.el("start").onclick();
  await p.el("skip").onclick();
  assert.equal(p.metrics.some(([name]) => name === "game_complete"), false);
});
test("a first active answer after a skip counts without the answer text", async () => {
  const p = await page(path => path === "answer"
    ? flight({ applied: true, awaitingStart: true, round: 2,
        answers: [{round:0,points:0,label:"",tier:0},{round:1,points:0,label:"secret",tier:0}] })
    : flight({round:1,answers:[{points:0,label:"",tier:0}]}));
  await p.el("start").onclick();
  p.el("answer").value = "secret";
  p.el("answer-form").onsubmit({preventDefault() {}});
  await tick();
  assert.deepEqual(p.metrics.at(-1), ["first_answer", "daily"]);
});

test("web misses reveal zero points and advance after a single answer", async () => {
  const guesses = [];
  const pending = deferred();
  const p = await page(async (path, body) => {
    if (path !== "answer") return flight();
    guesses.push(body);
    if (guesses.length === 1) await pending.promise;
    return flight({round:1, awaitingStart:true, applied:true,
      answers:[{round:0, points:0, tier:0, label:"wrong", correct:0}]});
  });
  await p.el("start").onclick();
  const input = p.el("answer"), form = p.el("answer-form");
  input.value = "wrong";
  form.onsubmit({preventDefault() {}});
  assert.equal(p.el("back-home").disabled, true);
  form.onsubmit({preventDefault() {}});
  pending.resolve();
  await tick();
  assert.equal(guesses.length, 1);
  assert.equal(guesses[0].allowRetry, undefined);
  assert.equal(p.body.dataset.view, "reveal");
  assert.equal(p.el("reveal-points").textContent, "+0");
  assert.match(p.el("reveal-note").textContent, /balloon/i);
  assert.equal(p.metrics.filter(([name]) => name === "first_answer").length, 1);
  assert.deepEqual(p.metrics.at(-1), ["first_miss", "daily"]);
});

test("daily recovery survives interruption, explicit exit starts fresh", async () => {
  const p = await page((path, body) => {
    if (path === "start") assert.equal(body.restart, true);
    return flight();
  });
  p.storage.set("rare:sessions", JSON.stringify({"2026-11-17": "old-flight"}));
  await p.el("start").onclick();
  assert.equal(p.calls.at(-1), "resume");
  p.el("back-home").onclick();
  await p.el("start").onclick();
  assert.equal(p.calls.at(-1), "start");
});

test("the opening question reports one correct result without the typed answer", async () => {
  const p = await page(path => path === "answer"
    ? flight({ applied: true, awaitingStart: true, round: 1,
        answers: [{round:0,points:200,label:"secret",tier:1,correct:1}] })
    : flight());
  await p.el("start").onclick();
  p.el("answer").value = "secret";
  p.el("answer-form").onsubmit({preventDefault() {}});
  await tick();
  assert.deepEqual(p.metrics.filter(([event]) => event === "first_correct"), [["first_correct","daily"]]);
  assert.equal(JSON.stringify(p.metrics).includes("secret"), false);
});
