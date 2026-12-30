import { feedback, sweep } from "./feedback.js";
import {
  schedule,
  evaluate,
  publicQuestion,
  bankInfo,
  practiceTopics,
} from "./questions.js";
import { challengeApi, findChallenge } from "./challenges.js";
import { dailyFlight, dailySince, practiceFlight, poolFor } from "./guided.js";
import { experience } from "./experience.js";
import { wordMeaning } from "./flight-bank.js";
import { withTranslations, answerLabel } from "./localization.js";
import { resolveLocale } from "../public/locales.js";
import type { Question } from "./questions.js";
import { relayApi } from "./relay-api.js";
import { chapterInfo, chapterQuestions, chapterFromSeed } from "./chapters.js";
import { playerProgress } from "./progression.js";
import { authenticated, limited } from "./auth.js";
import { passportApi } from "./passport-api.js";
import type { Matchmaker } from "./matchmaker.js";
export { Matchmaker } from "./matchmaker.js";
interface Env {
  FEEDBACK_TO?: string;
  MAIL: SendEmail;
  FEEDBACK_LIMIT: RateLimit;
  DB: D1Database;
  ASSETS: Fetcher;
  INDEXNOW_KEY?: string;
  PREVIEW_GUIDED?: string;
  MATCHMAKER: DurableObjectNamespace<Matchmaker>;
}
interface Session {
  id: string;
  player: string;
  day: string;
  mode: string;
  seed: string;
  round: number;
  started: number;
  created: number;
  name: string;
  questions_json: string | null;
  completed_at: number | null;
}
const utc = () => new Date().toISOString().slice(0, 10);
const json = (
  data: unknown,
  status = 200,
  headers: Record<string, string> = {},
) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
const fail = (message: string, status = 400) =>
  json({ error: message }, status);
const names = [
  "Curious Otter",
  "Quiet Fox",
  "Clever Finch",
  "Rare Panda",
  "Cosmic Owl",
  "Lucky Moth",
  "Wild Kiwi",
  "Wise Gecko",
];
const sessionQuestions = (s: Session): Question[] =>
  s.questions_json
    ? JSON.parse(s.questions_json).map(withTranslations)
    : schedule(s.seed, true);
async function state(s: Session, env: Env, language = "en") {
  const qs = sessionQuestions(s);
  const { results } = await env.DB.prepare(
    "SELECT round, question, label, tier, points, correct, timed_out FROM answers WHERE session=? ORDER BY round",
  )
    .bind(s.id)
    .all();
  const done = s.round >= 5;
  return {
    id: s.id,
    day: s.day,
    mode: s.seed.startsWith("english:v1:") ? "english" : s.mode,
    ...(s.seed.startsWith("replay:v1:") ? { replay: true } : {}),
    name: s.name,
    round: s.round,
    done,
    chapter: chapterFromSeed(s.seed),
    completedAt: s.completed_at,
    topic:
      s.mode === "practice"
        ? (s.seed.match(/^topic:([a-z]+):/)?.[1] ?? null)
        : null,
    awaitingStart: !done && s.started === 0,
    deadline: s.started === 0 ? null : s.started + 30000,
    serverNow: Date.now(),
    question:
      done || s.started === 0 ? null : publicQuestion(qs[s.round], language),
    answers: results.map((answer) => ({
      ...answer,
      example: !answer.correct && s.seed.startsWith("english:v1:") ? (() => {
        const question = qs[Number(answer.round)];
        const { label } = question.answers[0];
        return { label, meaning: wordMeaning(question, label, language) };
      })() : undefined,
      meaning: answer.correct ? wordMeaning(qs[Number(answer.round)], String(answer.label), language) : undefined,
      label: answer.correct
        ? answerLabel(qs[Number(answer.round)], String(answer.label), language)
        : answer.label,
    })),
    review: done
      ? qs.map((question) => ({
          ...publicQuestion(question, language),
          answers: question.answers.map((answer) => ({
            label: answerLabel(question, answer.label, language),
            tier: answer.tier,
            meaning: wordMeaning(question, answer.label, language),
          })),
        }))
      : null,
  };
}
async function api(req: Request, env: Env, ctx: ExecutionContext) {
  const url = new URL(req.url);
  const path = url.pathname;
  let language = resolveLocale(url.searchParams.get("lang")).code;
  const origin = req.headers.get("Origin");
  if (
    req.method === "POST" &&
    ((origin && origin !== url.origin) ||
      req.headers.get("Sec-Fetch-Site") === "cross-site")
  )
    return fail("Request origin not allowed.", 403);
  if (path === "/api/feedback") return feedback(req, env, ctx);
  let player = req.headers
    .get("Cookie")
    ?.match(/(?:^|; )rare_player=([a-f0-9-]{36})(?:;|$)/)?.[1];
  let cookie = "";
  const account = await authenticated(req, env.DB);
  // An imported guest cookie can outlive its passport. Only a signed-in
  // owner may continue to use the imported sessions or their share links.
  if (player && !account && (path === "/api/start" || path === "/api/progress" || path.startsWith("/api/challenge/"))) {
    const claimed = await env.DB.prepare(
      "SELECT 1 FROM passport_players WHERE player=? UNION ALL SELECT 1 FROM passports WHERE player=? LIMIT 1"
    ).bind(player, player).first();
    if (claimed) {
      // Only the new flight creates a persistent guest. Background progress
      // and link requests must not race it by replacing the cookie.
      player = path === "/api/start" ? undefined : crypto.randomUUID();
    }
  }
  if (!player) {
    player = crypto.randomUUID();
    cookie = `rare_player=${player}; HttpOnly; SameSite=Lax; Path=/; Max-Age=31536000${url.protocol === "https:" ? "; Secure" : ""}`;
  }
  const guest = player;
  if (account) player = account.player;
  const out = (data: unknown) =>
    json(data, 200, cookie ? { "Set-Cookie": cookie } : {});
  if (path === "/api/passport" && req.method === "GET")
    return passportApi(req, env.DB, "status", {}, guest, account);
  // Local acceptance can exercise the next UTC schedule on an isolated database.
  const daily = (day:string) => dailyFlight(env.PREVIEW_GUIDED === "1" &&
    ["localhost","127.0.0.1"].includes(url.hostname) && day===utc() ? dailySince : day);
  if (path === "/api/progress" && req.method === "GET")
    return out(await playerProgress(env.DB, player, utc()));
  if (path === "/api/puzzle" && req.method === "GET") {
    const day = utc();
    return out({
      ...bankInfo,
      day,
      number:
        Math.floor(Date.parse(day) / 86400000) -
        Math.floor(Date.parse("2026-11-12") / 86400000) +
        1,
      categories: daily(day).map((q) => q.category),
      topics: practiceTopics.map(t=>({...t,questionCount:poolFor(t.id)!.length})),
      reset: Date.parse(day) + 86400000,
    });
  }
  if (path === "/api/leaderboard" && req.method === "GET") {
    let day = url.searchParams.get("day") || utc();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return fail("Invalid date.");
    const { results } = await env.DB.prepare(
      `SELECT s.name, SUM(a.points) score FROM sessions s JOIN answers a ON a.session=s.id WHERE s.mode='daily' AND s.day=? AND s.round=5 GROUP BY s.id ORDER BY score DESC,s.created ASC LIMIT 20`,
    )
      .bind(day)
      .all();
    return out({ day, entries: results });
  }
  if (req.method !== "POST") return fail("Not found.", 404);
  const maxBody = path.startsWith("/api/passport/") ? 16384 : 2048;
  if (Number(req.headers.get("Content-Length") || 0) > maxBody)
    return fail("Request too large.", 413);
  const raw = await req.text();
  if (raw.length > maxBody) return fail("Request too large.", 413);
  let b: Record<string, unknown>;
  try {
    b = JSON.parse(raw);
  } catch {
    return fail("Invalid JSON.");
  }
  if (!b || typeof b !== "object" || Array.isArray(b))
    return fail("Invalid request.");
  language = resolveLocale(b.language ?? language).code;
  if (path.startsWith("/api/passport/"))
    return passportApi(
      req,
      env.DB,
      path.slice("/api/passport/".length),
      b,
      guest,
      account,
    );
  if (
    req.headers.get("CF-Connecting-IP") &&
    [
      "/api/relay/match",
      "/api/relay/create",
      "/api/relay/join",
      "/api/relay/list",
    ].includes(path) &&
    !(await limited(
      env.DB,
      "public-relay:" + req.headers.get("CF-Connecting-IP"),
      90,
      60000,
    ))
  )
    return fail("Please slow down and try again.", 429);
  if (path === "/api/relay/match") {
    return env.MATCHMAKER.getByName("flight-deck").fetch(
      "https://match.internal/",
      {
        method: "POST",
        body: JSON.stringify({ creator: player, body: b, language, account }),
      },
    );
  }
  if (path.startsWith("/api/relay/"))
    return relayApi(
      env.DB,
      player,
      path.slice("/api/relay/".length),
      b,
      language,
      out,
      account,
    );
  if (path.startsWith("/api/challenge/"))
    return challengeApi(env.DB, player, path.slice("/api/challenge/".length), b, out);
  if (path === "/api/start") {
    const restart = b.restart === true;
    const challenge = await findChallenge(env.DB, b.challenge);
    let source: Session | null = null;
    if (b.challenge !== undefined) {
      if (!challenge) return fail("Game not found.", 404);
      source = await env.DB.prepare(`SELECT s.* FROM sessions s JOIN flight_challenges c
        ON s.id=c.source WHERE c.ref=?`).bind(challenge.ref).first<Session>();
      if (!source) return fail("Game not found.", 404);
      b = { mode: challenge.mode, day: challenge.mode === "daily" ? challenge.day : utc() };
    }
    const english = b.mode === "english";
    if (english && (b.topic !== undefined || b.chapter !== undefined)) return fail("Choose an available practice topic.");
    const mode = english || b.mode === "practice" ? "practice" : "daily";
    const day = typeof b.day === "string" ? b.day : utc();
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
      !Number.isFinite(Date.parse(day)) ||
      new Date(day).toISOString().slice(0, 10) !== day ||
      day > utc() ||
      day < "2026-11-12"
    )
      return fail("Choose an available puzzle date.");
    if (
      b.topic !== undefined &&
      (mode !== "practice" ||
        typeof b.topic !== "string" ||
        !practiceTopics.some((topic) => topic.id === b.topic))
    )
      return fail("Choose an available practice topic.");
    const topic = typeof b.topic === "string" ? b.topic : null;
    const chapter =
      typeof b.chapter === "string" ? chapterInfo(b.chapter) : null;
    if (b.chapter !== undefined && (mode !== "practice" || !chapter || topic))
      return fail("Choose an available chapter.");
    if (chapter) {
      const progress = await playerProgress(env.DB, player, utc());
      const selected = progress.routes
        .find((route) => route.id === chapter.route)
        ?.chapters.find((item) => item.id === chapter.id);
      if (!selected?.unlocked)
        return fail("Complete the previous chapter first.", 409);
    }
    const challengeSeed = challenge && mode === "practice" ? "challenge:v1:" + challenge.ref : null;
    const previousAttempt = (seed: string) => env.DB.prepare(
      "SELECT * FROM sessions WHERE player=? AND seed=? AND seed LIKE 'challenge:v1:%'",
    ).bind(player, seed).first<Session>();
    let s = challengeSeed ? await previousAttempt(challengeSeed) :
      mode === "daily"
        ? await env.DB.prepare(
            "SELECT * FROM sessions WHERE (player=? OR player IN (SELECT player FROM passport_players WHERE account=(SELECT id FROM passports WHERE player=?))) AND day=? AND mode='daily'",
          )
            .bind(player, player, day)
            .first<Session>()
        : null;
    // started = -1 seals a forfeited rated attempt. Keep the unique daily
    // row and its answers intact, including when two tabs race to replay.
    if (s && source) {
      const attempt = sessionQuestions(s);
      if (sessionQuestions(source).some((q, i) => q.id !== attempt[i].id))
        return fail("Game not found.", 409);
    }
    if (!s || s.started < 0 || (restart && (s.round > 0 || s.started > 0))) {
      const rate = await env.DB.prepare(
        "SELECT COUNT(*) n FROM sessions WHERE player=? AND created>?",
      )
        .bind(player, Date.now() - 3600000)
        .first<{ n: number }>();
      if ((rate?.n || 0) >= 30)
        return fail(
          "You have started 30 games this hour. Come back shortly.",
          429,
        );
      const id = crypto.randomUUID();
      const now = Date.now();
      if (s) {
        await env.DB.batch([
          env.DB.prepare("UPDATE sessions SET started=-1 WHERE id=? AND round<5").bind(s.id),
          env.DB.prepare(
            "INSERT INTO sessions(id,player,day,mode,seed,started,created,name,questions_json) VALUES(?,?,?,'practice',?,0,?,?,?)",
          ).bind(id, player, day, "replay:v1:" + id, now, s.name,
            s.questions_json ?? JSON.stringify(sessionQuestions(s))),
        ]);
        const replay = await env.DB.prepare("SELECT * FROM sessions WHERE id=?").bind(id).first<Session>();
        return out({ ...await state(replay!, env, language), target: challenge?.target });
      }
      const seed = challengeSeed || (english ? "english:v1:" + id : chapter
        ? `chapter:${chapter.id}:${id}`
        : mode === "daily"
          ? day
          : topic
            ? `topic:${topic}:${id}`
            : id);
      const snapshot = async () => {
        if (source) return sessionQuestions(source);
        if (mode === "daily") return daily(day);
        const history = await experience(env.DB,player,account?.id ?? null,english);
        return practiceFlight(chapter ? "chapter:"+chapter.id : seed,{
          ...history, recent:chapter ? [] : history.recent, topic:english ? "english" : chapter?.route ?? topic,
          preferred:chapter ? chapterQuestions(chapter.id).map(q=>q!.id) : [],
        });
      };
      await env.DB.prepare(
        "INSERT OR IGNORE INTO sessions(id,player,day,mode,seed,started,created,name,questions_json) VALUES(?,?,?,?,?,?,?,?,?)",
      )
        .bind(
          id,
          player,
          day,
          mode,
          seed,
          0,
          now,
          account?.name ||
            names[
              crypto.getRandomValues(new Uint32Array(1))[0] % names.length
            ] +
              " " +
              id.slice(0, 4),
          source?.questions_json ?? JSON.stringify(await snapshot()),
        )
        .run();
      s = challengeSeed ? await previousAttempt(challengeSeed) : await env.DB.prepare(
        mode === "daily"
          ? "SELECT * FROM sessions WHERE (player=? OR player IN (SELECT player FROM passport_players WHERE account=(SELECT id FROM passports WHERE player=?))) AND day=? AND mode='daily'"
          : "SELECT * FROM sessions WHERE id=? AND player=?",
      )
        .bind(...(mode === "daily" ? [player, player, day] : [id, player]))
        .first<Session>();
    }
    if (challenge && source && s) {
      return out({ ...await state(s, env, language), target: challenge.target });
    }
    return out(await state(s!, env, language));
  }
  if (
    path === "/api/answer" ||
    path === "/api/resume" ||
    path === "/api/next"
  ) {
    if (typeof b.id !== "string" || b.id.length > 50)
      return fail("Invalid game.");
    const s = await env.DB.prepare(
      account
        ? "SELECT * FROM sessions WHERE id=? AND (player=? OR player IN (SELECT player FROM passport_players WHERE account=?))"
        : "SELECT * FROM sessions WHERE id=? AND player=? AND NOT EXISTS(SELECT 1 FROM passport_players WHERE player=?) AND NOT EXISTS(SELECT 1 FROM passports WHERE player=?)",
    )
      .bind(...(account ? [b.id, player, account.id] : [b.id, player, player, player]))
      .first<Session>();
    if (!s || s.started < 0) return fail("Game not found. Start a new game.", 404);
    if (path === "/api/resume" || s.round >= 5)
      return out(await state(s, env, language));
    if (path === "/api/next") {
      if (b.round !== s.round) return out(await state(s, env, language));
      const update = await env.DB.prepare(
        "UPDATE sessions SET started=? WHERE id=? AND round=? AND started=0",
      )
        .bind(Date.now(), s.id, s.round)
        .run();
      const started = await env.DB.prepare("SELECT * FROM sessions WHERE id=?")
        .bind(s.id)
        .first<Session>();
      if (started!.started < 0) return fail("Game not found. Start a new game.", 404);
      return out({ ...await state(started!, env, language), applied: update.meta.changes === 1 });
    }
    if (!Number.isInteger(b.round) || b.round !== s.round)
      return out(await state(s, env, language));
    if (s.started === 0)
      return fail("Start the next round before answering.", 409);
    if (typeof b.answer !== "string" || b.answer.length > 100)
      return fail("Use an answer under 100 characters.");
    const now = Date.now();
    const timedOut = now >= s.started + 30000;
    const q = sessionQuestions(s)[s.round];
    const result = evaluate(q, timedOut ? "" : b.answer.trim(), language);
    if (s.seed.startsWith("challenge:v1:"))
      result.points = [0, 100, 250, 500, 1000][result.tier];
    const [insert] = await env.DB.batch([
      env.DB.prepare(
        `INSERT OR IGNORE INTO answers(session,round,question,answer,label,tier,points,correct,timed_out) SELECT id,?,?,?,?,?,?,?,? FROM sessions WHERE id=? AND round=? AND started>0`,
      ).bind(
        s.round,
        q.id,
        timedOut ? "" : b.answer.trim(),
        result.label,
        result.tier,
        result.points,
        Number(result.correct),
        Number(timedOut),
        s.id,
        s.round,
      ),
      env.DB.prepare(
        "UPDATE sessions SET round=round+1, started=0, completed_at=CASE WHEN round=4 THEN ? ELSE completed_at END WHERE id=? AND round=? AND started>0 AND EXISTS(SELECT 1 FROM answers WHERE session=? AND round=?)",
      ).bind(now, s.id, s.round, s.id, s.round),
    ]);
    const next = await env.DB.prepare("SELECT * FROM sessions WHERE id=?")
      .bind(s.id)
      .first<Session>();
    if (next!.started < 0) return fail("Game not found. Start a new game.", 404);
    return out({ ...await state(next!, env, language), applied: insert.meta.changes === 1 });
  }
  return fail("Not found.", 404);
}
export default {
  async scheduled(_event: ScheduledController, env: Env) { await sweep(env); },
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    try {
      const path = new URL(req.url).pathname;
      let response: Response;
      if (path === "/indexnow-key.txt") {
        response = new Response(
          req.method === "HEAD" ? null : env.INDEXNOW_KEY || null,
          {
            status: env.INDEXNOW_KEY ? 200 : 404,
            headers: {
              "Content-Type": "text/plain; charset=utf-8",
              "Cache-Control": "public, max-age=300",
              "X-Robots-Tag": "noindex",
            },
          },
        );
      } else {
        response = path.startsWith("/api/")
          ? await api(req, env, ctx)
          : await env.ASSETS.fetch(req);
      }
      const headers = new Headers(response.headers);
      headers.set("X-Content-Type-Options", "nosniff");
      headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
      headers.set("X-Frame-Options", "DENY");
      headers.set(
        "Content-Security-Policy",
        "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
      );
      return new Response(response.body, { status: response.status, headers });
    } catch (error) {
      console.error(
        "Request failed",
        error instanceof Error ? error.message : "Unknown error",
      );
      return fail("Something went wrong. Please retry.", 500);
    }
  },
};
