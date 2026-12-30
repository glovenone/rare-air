import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { feedback, sweep } from "../src/feedback.ts";
import { copy } from "../public/community-copy.js";
import { locales } from "../public/locales.js";

test("11 languages include feedback privacy and game directory copy", () => {
  for (const {code} of locales) {
    const labels = copy[code].split("|");
    assert.equal(labels.filter(Boolean).length,10);
    const path = code === "en" ? "" : code + "/";
    assert.ok(readFileSync("public/" + path + "privacy/index.html","utf8").includes(labels[8]));
  }
});

test("feedback validates, deduplicates, retries, clears delivery data and expires", async () => {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync("migrations/0009_feedback.sql","utf8"));
  const DB = {prepare(sql) {
    const statement = db.prepare(sql);
    return {bind: (...args) => ({
      first: () => statement.get(...args),
      all: () => ({results: statement.all(...args)}),
      run: () => ({meta:statement.run(...args)}),
    })};
  }};
  const mails = [], jobs = [];
  let online = false, success = true;
  const env = {DB, FEEDBACK_TO:"local@example.invalid", FEEDBACK_LIMIT:{limit:()=>({success})},
    MAIL:{send(mail){if (!online) throw Error(); mails.push(mail);}}};
  const id = crypto.randomUUID();
  async function post(message,email="",key=id) {
    const body = JSON.stringify({id:key,message,email});
    const req = new Request("https://example.invalid/api/feedback",{method:"POST",body,
      headers:{"Content-Type":"application/json","Content-Length":String(Buffer.byteLength(body))}});
    const result = await feedback(req,env,{waitUntil(p){jobs.push(p);}});
    await Promise.all(jobs);
    return result.status;
  }
  assert.equal(await post("  "),400);
  assert.equal(await post("a".repeat(1001)),400);
  assert.equal(await post("test","a@b.com\nX: spam"),400);
  success=false;
  assert.equal(await post("text"),429);
  success=true;
  assert.equal(await post("🎈".repeat(1000)),202);
  assert.equal(await post("🎈".repeat(1000)),202);
  const row=()=>db.prepare("SELECT * FROM site_feedback").get();
  assert.equal(row().attempts,1);
  db.exec("UPDATE site_feedback SET retry=0");
  online=true;
  await Promise.all([sweep(env),sweep(env)]);
  assert.equal(mails.length,1);
  assert.match(mails[0].subject,/RARE Air/);
  assert.equal(row().message,null);
  assert.equal(row().email,null);
  db.exec("UPDATE site_feedback SET created=0");
  await sweep(env);
  assert.equal(row(),undefined);
  db.close();
});
