import {difficulty,pattern} from "./difficulty.js";
import { schedule, evaluate, publicQuestion } from "./questions.js";
import { answerLabel } from "./localization.js";

import { englishQuestions, broadQuestions, wordMeaning } from "./flight-bank.js";

export function relayDeck(capacity, english, random = Math.random, completed = 0) {
  const min = capacity <= 4 ? 30 : capacity <= 6 ? 35 : 50;
  const eligible = (english ? englishQuestions : broadQuestions).filter(q =>
    difficulty(q)!=="X" && (q.answerCount ?? q.answers.length)>=min);
  const deck=[];
  // Two five-stage blocks. Prefer a simpler set over a short answer list.
  for(const level of [...pattern(completed,random),...pattern(completed,random)]){
    let group=eligible.filter(q=>difficulty(q)===level);
    if(!group.length)group=eligible.filter(q=>difficulty(q)==="E");
    if(!group.length)return [];
    // Use plain single-category prompts before mixed sets.
    if(level==="E"){
      const simple=group.filter(q=>!/-v1-\d{2,}-/.test(q.id));
      if(simple.length)group=simple;
    }
    const q=group[Math.floor(random()*group.length)];
    eligible.splice(eligible.indexOf(q),1);
    deck.push(q);
  }
  return deck;
}

export const relayLimits = {
  capacity: 10,
  stages: 5,
  hearts: 3,
  clock: 30000,
  floor: 8000,
  lifetime: 86400000,
};

export function createRelay(code, name, token, now, options = {}) {
  return {
    id: crypto.randomUUID(),
    code,
    status: "waiting",
    created: now,
    expires: now + relayLimits.lifetime,
    capacity: [2, 3, 6, 10].includes(options.capacity) ? options.capacity : 6,
    visibility: options.visibility === "public" ? "public" : "private",
    rated: options.rated === true,
    automatic: options.automatic === true,
    pool: options.pool || null,
    host: token,
    players: [
      {
        id: crypto.randomUUID(),
        token,
        name,
        hearts: relayLimits.hearts,
        score: 0,
        charge: 0,
        experience: options.experience || 0,
        account: options.account || null,
        rating: options.rating || 1000,
        buddy: options.buddy || "swallow",
        left: false,
      },
    ],
    rules: options.rules === 2 && !options.rated ? 2 : 1,
    english: options.rules === 2 && !options.rated && options.english === true,
    questions: options.rules === 2 && !options.rated
      ? relayDeck(options.capacity || 6, options.english, Math.random, options.experience)
      : Array.from(
      { length: options.automatic || options.capacity === 10 ? 6 : 1 },
      () => schedule("relay:" + crypto.randomUUID()),
    ).flat(),
    stage: 0,
    turn: 0,
    current: 0,
    deadline: null,
    used: [],
    events: [],
  };
}

function active(room) {
  return room.players.filter((player) => !player.left && player.hearts > 0);
}

function nextPilot(room) {
  for (let offset = 1; offset <= room.players.length; offset++) {
    const index = (room.current + offset) % room.players.length;
    const player = room.players[index];
    if (!player.left && player.hearts > 0) return index;
  }
  return room.current;
}

function record(room, event) {
  room.events.push({ ...event, id: room.turn, stage: room.stage });
  if (!room.english) room.events = room.events.slice(-24);
}

function finishIfNeeded(room) {
  if (room.stage >= room.questions.length || active(room).length < 2) {
    room.status = "finished";
    room.deadline = null;
    return true;
  }
  return false;
}

function nextStage(room, now) {
  room.stage++;
  room.scorelessTurns = 0;
  room.used = [];
  room.current = nextPilot(room);
  if (!finishIfNeeded(room)) {
    room.deadline = now + relayLimits.clock;
    scheduleBot(room, now);
  }
}

// The server replays overdue moves in timestamp order, even after disconnects.
const skills = [
  { accuracy: .65, think: 5700 },
  { accuracy: .82, think: 3900 },
  { accuracy: .95, think: 2200 },
];

export function startBot(room, level, now) {
  if (room.rules !== 2 || room.rated || room.status !== "waiting" ||
      room.capacity !== 2 || active(room).length !== 1 ||
      ![1,2,3].includes(level)) return false;
  room.pool = null;
  room.visibility = "private";
  room.automatic = false;
  const token = crypto.randomUUID();
  const pilots = [["Pip","wren"],["Nova","comet"],["Sunny","kite"],["Milo","swallow"],["Luna","moth"],["Gale","heron"]];
  const [name, buddy] = pilots[Math.floor(Math.random() * pilots.length)];
  relayAction(room, "join", token, { name: "AI · " + name, buddy }, "en", now);
  room.players.find(p => p.token === token).bot = true;
  room.ai = level;
  relayAction(room, "start", room.host, {}, "en", now);
  return true;
}

function scheduleBot(room, now, random = Math.random) {
  const skill = skills[room.ai - 1];
  if (!skill) return;
  room.moveAt = room.players[room.current].bot
    ? now + Math.round(skill.think * (.75 + random() * .65))
    : null;
}

export function botAttempt(room, random = Math.random) {
  const answers = room.questions[room.stage].answers;
  const choices = answers.filter(a => !room.used.includes(a.label));
  const probability = skills[room.ai - 1].accuracy * Math.sqrt(choices.length / answers.length);
  if (random() >= probability) return room.used.length && random() < .5 ? room.used[0] : "";
  const choice = () => choices[Math.floor(random() * choices.length)];
  const a = choice(), b = choice();
  return (room.ai === 1 ? a.tier <= b.tier : room.ai === 3 ? a.tier >= b.tier : true)
    ? a.label : b.label;
}

export function settleRelay(room, now, random = Math.random) {
  while (room.status === "playing") {
    if (room.moveAt && room.moveAt < room.deadline && room.moveAt <= now) {
      const at = room.moveAt;
      room.moveAt = null;
      scoreAnswer(room, room.players[room.current], botAttempt(room, random), "en", at);
      continue;
    }
    if (now < room.deadline) break;
    const expiredAt = room.deadline;
    const pilot = room.players[room.current];
    pilot.hearts--;
    room.turn++;
    record(room, { kind: "timeout", pilot: pilot.id });
    nextStage(room, expiredAt);
  }
}

export function relayAction(room, action, token, body, language, now) {
  const previousTurn = room.turn;
  settleRelay(room, now);
  const pilot = room.players.find((player) => player.token === token);
  if (action === "join") {
    if (pilot && !pilot.left) return {};
    if (room.status !== "waiting")
      return { error: "This flight has already started." };
    if (
      body.account &&
      room.players.some((item) => item.account === body.account && !item.left)
    )
      return { error: "You already have a seat in this flight." };
    if (
      room.players.filter((player) => !player.left).length >=
      (room.capacity || 6)
    )
      return { error: "This room is full. Create another flight." };
    room.players = room.players.filter((player) => !player.left);
    room.players.push({
      id: crypto.randomUUID(),
      token,
      name: body.name,
      hearts: relayLimits.hearts,
      score: 0,
      charge: 0,
      experience: body.experience || 0,
      account: body.account || null,
      rating: body.rating || 1000,
      buddy: body.buddy || "swallow",
      left: false,
    });
    room.turn++;
    return {};
  }
  if (!pilot || pilot.left)
    return { error: "Rejoin this room to take a seat.", forbidden: true };
  if (action === "state") return {};
  if (action === "leave") {
    if (room.status === "finished") return {};
    pilot.left = true;
    pilot.hearts = 0;
    room.turn++;
    if (room.host === token)
      room.host = room.players.find((player) => !player.left)?.token || "";
    if (
      room.status === "playing" &&
      !finishIfNeeded(room) &&
      room.players[room.current] === pilot
    ) {
      room.current = nextPilot(room);
      room.deadline = Math.max(room.deadline, now + relayLimits.floor);
    }
    if (room.status === "waiting" && active(room).length === 0)
      room.status = "finished";
    return {};
  }
  if (action === "start") {
    if (room.rated && active(room).length < (room.capacity || 6))
      return { error: "Waiting for the rated table to fill." };
    if (room.status !== "waiting") return {};
    if (room.host !== token)
      return { error: "Only the host can start this flight." };
    if (active(room).length < 2)
      return { error: "Invite at least one other pilot." };
    if(room.rules===2 && !room.rated){
      const least=Math.min(...active(room).filter(p=>!p.bot).map(p=>p.experience || 0));
      room.questions=relayDeck(room.capacity,room.english,Math.random,least);
    }
    room.status = "playing";
    room.startedAt = now;
    room.current = room.players.findIndex(
      (player) => !player.left && player.hearts > 0,
    );
    room.deadline = now + relayLimits.clock;
    room.turn++;
    return {};
  }
  if (action !== "answer") return { error: "Choose an available room action." };
  if (
    room.status !== "playing" ||
    body.turn !== room.turn ||
    previousTurn !== room.turn
  )
    return {};
  if (room.players[room.current] !== pilot)
    return { error: "Wait for your turn." };
  if (!body.answer?.trim()) return {};
  return scoreAnswer(room, pilot, body.answer, language, now);
}

function scoreAnswer(room, pilot, answer, language, now) {
  const question = room.questions[room.stage];
  pilot.attempted = true;
  const result = evaluate(question, answer, language);
  // Canonical labels deduplicate spelling variants and different languages.
  room.turn++;
  if (!result.correct || room.used.includes(result.label)) {
    // Only the submitting player gets the reason. Never retain the guess.
    record(room, { kind: "pass", pilot: pilot.id, points: 0 });
    room.scorelessTurns = (room.scorelessTurns || 0) + 1;
    // Bound the eight-second extensions even if everyone keeps passing.
    if (room.scorelessTurns >= active(room).length) nextStage(room, now);
    else passTurn(room, now);
    return { feedback: result.correct ? "repeat" : "unmatched" };
  }
  room.scorelessTurns = 0;
  room.used.push(result.label);
  pilot.score += result.points;
  if (room.rules !== 2) pilot.charge = (pilot.charge || 0) + (result.tier >= 3 ? result.points : 0);
  if (room.rules !== 2 && pilot.charge >= 1500) {
    pilot.charge -= 1500;
    pilot.hearts = Math.min(5, pilot.hearts + 1);
  }
  record(room, {
    kind: "answer",
    pilot: pilot.id,
    label: result.label,
    points: result.points,
  });
  if (room.used.length === question.answers.length) nextStage(room, now);
  else passTurn(room, now);
  return {};
}

function passTurn(room, now) {
  room.current = nextPilot(room);
  room.deadline = Math.max(room.deadline, now + relayLimits.floor);
  scheduleBot(room, now);
}

export function publicRelay(room, token, language, now) {
  const self = room.players.find(
    (player) => player.token === token && !player.left,
  );
  const standings = [...room.players].sort(
    (a, b) => b.hearts - a.hearts || b.score - a.score,
  );
  const rank = (player) =>
    standings.findIndex(
      (other) => other.hearts === player.hearts && other.score === player.score,
    ) + 1;
  return {
    code: room.code,
    rules: room.rules || 1,
    english: !!room.english,
    ai: room.ai || null,
    fallbackAt: room.rules === 2 && room.automatic && room.capacity === 2 && room.status === "waiting"
      ? room.created + 60000 : null,
    language,
    status: room.status,
    turn: room.turn,
    stage: Math.min(room.stage + 1, room.questions.length),
    stages: room.questions.length,
    capacity: room.capacity || 6,
    rated: !!room.rated,
    visibility: room.visibility || "private",
    automatic: !!room.automatic,
    serverNow: now,
    expires: room.expires,
    self: self?.id || null,
    isHost: room.host === token,
    current: room.status === "playing" ? room.players[room.current].id : null,
    deadline: room.deadline,
    players: room.players.map((player) => ({
      id: player.id,
      bot: !!player.bot,
      name: player.name,
      hearts: player.hearts,
      score: player.score,
      charge: player.charge || 0,
      buddy: player.buddy || "swallow",
      account: player.account || null,
      identity: player.identity || player.account || player.id,
      rating: player.rating || 1000,
      left: player.left,
      rank: rank(player),
    })),
    question:
      room.status === "playing"
        ? publicQuestion(room.questions[room.stage], language)
        : null,
    used:
      room.status === "playing"
        ? room.used.map((label) =>
            answerLabel(room.questions[room.stage], label, language),
          )
        : [],
    events: room.events.map((event) => ({
      ...event,
      ...(event.label && room.english && room.status === "finished"
        ? { meaning: wordMeaning(room.questions[event.stage], event.label, language) } : {}),
      label: event.label
        ? answerLabel(room.questions[event.stage], event.label, language)
        : null,
    })),
  };
}
