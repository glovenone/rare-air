import { gamesButton } from "./game-links.js";
import { relayCopy } from "./relay-copy.js";
import { t, language } from "./i18n.js";
import { companions, selectedCompanion } from "./companions.js";
import { localizedPath } from "./locales.js";

export function initRelay({
  request,
  shareFlight,
  publicOrigin,
  onFlight,
  passport,
}) {
  const entry = document.getElementById("relay-entry");
  const page = document.createElement("main");
  page.hidden = true;
  page.tabIndex = -1;
  page.id = "relay-page";
  page.setAttribute("aria-labelledby", "relay-title");
  document.body.append(page);
  let room = null;
  let token = "";
  let busy = false;
  let generation = 0;
  let poll;
  let clock;
  let serverOffset = 0;
  let rendered = "";
  let paintedTurn = null;
  let paintedCode = null;
  let visualScore = null;
  let feedback = "";
  let connectionFailed = false;
  const invitation = new URL(location.href).searchParams.get("room")?.toUpperCase() || "";
  let setupCode = invitation;
  let firstAttempt = false;
  let firstTimeout = false;
  let waitingSince = 0;
  let english = false;
  const words = () => relayCopy(language());
  const mode = state => state?.ai ? "ai" : state?.english ? "english_relay" : "relay";
  let tableSize = 2;
  let isPublic = false;
  let listing = false;
  let savedName = "";
  let saved = null;
  try {
    savedName = sessionStorage.getItem("rare:relay:name") || "";
    saved = JSON.parse(sessionStorage.getItem("rare:relay:last") || "null");
  } catch {}

  const node = (tag, text, className) => {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (className) element.className = className;
    return element;
  };
  function button(label, handler, className = "secondary") {
    const element = node("button", t(label), className);
    element.type = "button";
    element.onclick = handler;
    return element;
  }
  function saveSeat() {
    saved = { code: room.code, token };
    try {
      sessionStorage.setItem("rare:relay:last", JSON.stringify(saved));
      sessionStorage.setItem("rare:relay:name", savedName);
    } catch {}
  }
  function clearSeat() {
    saved = null;
    setupCode = feedback = "";
    connectionFailed = false;
    waitingSince = 0;
    room = null;
    token = "";
    try {
      sessionStorage.removeItem("rare:relay:last");
    } catch {}
  }
  function message(text) {
    feedback = text;
    const output = page.querySelector(".relay-feedback");
    if (output) output.textContent = t(feedback);
  }
  function showFailure(error) {
    if (error instanceof TypeError) return message("The connection was interrupted. Please try again.");
    if (
      [
        "This room has expired or could not be found.",
        "Rejoin this room to take a seat.",
        "Open the room again to restore your seat.",
      ].includes(error.message)
    ) {
      clearSeat();
      rendered = "";
      render();
    }
    message(error.message.startsWith("relay_") ? words().incompatible : error.message);
  }
  function stopPolling() {
    clearTimeout(poll);
    clearInterval(clock);
  }
  function schedulePoll(delay = 2000) {
    clearTimeout(poll);
    if (!page.hidden && room && room.status !== "finished" && !document.hidden) {
      poll = setTimeout(refresh, delay);
    }
  }
  function accept(next, restored = false) {
    if (restored) waitingSince = 0;
    if (room?.code === next.code && next.turn < room.turn) return;
    if (connectionFailed) {
      feedback = "";
      connectionFailed = false;
    }
    if (room?.turn !== next.turn) feedback = "";
    if (next.seatToken) {
      token = next.seatToken;
      delete next.seatToken;
    }
    if (next.status === "playing" && room?.status !== "playing") {
      firstAttempt = firstTimeout = restored;
    }
    if (!restored && next.status === "playing" && room?.status !== "playing") {
      window.rareMetric?.("match_ready", mode(next), waitingSince ? Date.now() - waitingSince : undefined);
      window.rareMetric?.("game_start", mode(next));
      if (invitation && next.code === invitation) window.rareMetric?.("invite_start", mode(next));
    }
    if (next.status === "finished" && room?.status === "playing")
      window.rareMetric?.("game_complete", mode(next));
    if (!restored && !firstTimeout && next.events?.some(e => e.kind === "timeout" && e.stage === 0 && e.pilot === next.self)) {
      firstTimeout = true;
      window.rareMetric?.("first_timeout", mode(next));
    }
    // One poll can span several turns, including a timeout followed by a pass.
    const losses = new Map();
    if (room?.code === next.code && room.status === "playing") {
      for (const event of next.events) {
        if (event.id > room.turn && event.kind === "timeout")
          losses.set(event.pilot, (losses.get(event.pilot) || 0) + 1);
      }
    }
    room = next;
    serverOffset = next.serverNow - Date.now();
    saveSeat();
    if (next.feedback)
      feedback = ["repeat", "unmatched"].includes(next.feedback)
        ? words()[next.feedback] : next.feedback;
    render();
    for (const card of page.querySelectorAll(".relay-pilot")) {
      const count = losses.get(card.dataset.pilot);
      if (!count) continue;
      const loss = node("span", "−" + count + " ♥", "relay-loss");
      loss.dir = "ltr";
      card.append(loss);
      card.classList.add("struck");
      setTimeout(() => {
        card.classList.remove("struck");
        loss.remove();
      }, 1800);
    }
    schedulePoll();
  }
  async function refresh() {
    if (busy || page.hidden || !room) return schedulePoll();
    const epoch = generation;
    try {
      if (room.fallbackAt && room.fallbackAt <= Date.now() + serverOffset)
        return act("practice");
      const seat = token;
      const next = await request("relay/state", { code: room.code, token });
      if (generation === epoch && !busy && token === seat) accept(next);
    } catch (error) {
      if (generation !== epoch || !room) return;
      connectionFailed = true;
      showFailure(error);
      schedulePoll(5000);
    }
  }
  async function act(action, data = {}) {
    if (busy) return;
    const epoch = generation;
    const seat = token;
    busy = true;
    message("");
    updateControls();
    try {
      if (["create","join","match"].includes(action)) {
        waitingSince = Date.now();
        window.rareMetric?.("match_start", mode({ english, ai: data.ai }));
      }
      const result = await request("relay/" + action, {
        rules: 2, english,
        code: room?.code,
        token,
        turn: room?.turn,
        buddy: selectedCompanion().id,
        ...data,
      });
      if (epoch !== generation) {
        if (["match", "create", "join", "recover", "practice"].includes(action)) release(result, result.seatToken || seat);
        return;
      }
      if (action === "answer" && !firstAttempt && result.events?.some(event =>
        event.id > room.turn && event.pilot === room.self && ["answer","pass"].includes(event.kind))) {
        firstAttempt = true;
        window.rareMetric?.("first_answer", mode(room));
        if (result.feedback === "unmatched") window.rareMetric?.("first_miss", mode(room));
      }
      if (action === "create" && result.ai) window.rareMetric?.("ai_chosen", "ai");
      if (action === "practice" && result.ai) {
        window.rareMetric?.(data.ai ? "ai_chosen" : "ai_auto", "ai");
        window.rareMetric?.("match_cancel", mode(room), waitingSince ? Date.now() - waitingSince : undefined);
        waitingSince = Date.now();
        window.rareMetric?.("match_start", "ai");
      }
      if (action === "leave") {
        if (room.status === "waiting") window.rareMetric?.("match_cancel", mode(room), waitingSince ? Date.now() - waitingSince : undefined);
        clearSeat();
        rendered = "";
        render();
      } else accept(result, action === "recover");
    } catch (error) {
      if (epoch !== generation) return;
      if (["create","join","match","practice","start"].includes(action))
        window.rareMetric?.("match_error", mode({english, ai: data.ai || action === "practice"}));
      showFailure(error);
    } finally {
      if (epoch === generation) {
        busy = false;
        updateControls();
        schedulePoll();
      }
    }
  }
  function updateControls() {
    const selfTurn = room?.status === "playing" && room.self === room.current;
    for (const control of page.querySelectorAll(
      "button[data-action], input",
    )) {
      control.disabled =
        busy || (control.dataset.answer === "true" && !selfTurn);
    }
    const start = page.querySelector("[data-start]");
    if (start)
      start.disabled =
        busy || room.players.filter((player) => !player.left).length < 2;
  }
  function tick() {
    const countdown = page.querySelector("[data-fallback]");
    if (countdown && room?.fallbackAt)
      countdown.textContent = Math.max(0, Math.ceil((room.fallbackAt - Date.now() - serverOffset) / 1000));
    const value = page.querySelector("[data-relay-clock]");
    if (!value || !room?.deadline) return;
    const seconds = Math.max(
      0,
      Math.ceil((room.deadline - Date.now() - serverOffset) / 1000),
    );
    page.classList.toggle("ending", seconds > 0 && seconds <= 5);
    value.textContent = String(seconds);
    value.parentElement.classList.toggle("urgent", seconds <= 8);
  }
  function shell() {
    const header = node("header", undefined, "relay-header");
    const title = node("div");
    title.append(
      node("span", t("PLAY WITH FRIENDS"), "eyebrow"),
      node("h1", t("Sky Relay")),
    );
    if (room?.english) title.append(node("strong", words().english));
    if (room?.ai) title.append(node("p", words().practice + " · " + words().levels[room.ai-1]));
    title.querySelector("h1").id = "relay-title";
    const back = button("← Back to RARE", backHome, "relay-back");
    header.append(back, title);
    return header;
  }
  function practiceButtons(handler) {
    const group = node("details", undefined, "relay-practice");
    const levels = node("div", undefined, "relay-levels");
    group.append(node("summary", words().practice), levels);
    words().levels.forEach((label, i) => {
      const choice = button(label, () => handler(i + 1));
      choice.dataset.action = "practice";
      levels.append(choice);
    });
    return group;
  }
  function setup() {
    const form = node("form", undefined, "relay-setup");
    const nameLabel = node("label", words().nickname);
    const name = node("input");
    name.id = "relay-name";
    name.maxLength = 24;
    name.required = true;
    name.autocomplete = "nickname";
    name.value = savedName || passport.account()?.name || t("You") + Math.floor(Math.random()*1000);
    name.dir = "auto";
    nameLabel.append(name);
    const codeLabel = node("label", t("Room code"));
    const code = node("input");
    code.id = "relay-code";
    code.maxLength = 6;
    code.autocomplete = "off";
    code.autocapitalize = "characters";
    code.dir = "ltr";
    code.placeholder = "ABC234";
    code.value = setupCode;
    codeLabel.append(code);
    const invite = node("div", undefined, "relay-invite");
    const create = button(
      "Create a room",
      () => {
        if (busy || !name.reportValidity()) return;
        savedName = name.value.trim();
        token = crypto.randomUUID();
        act("create", {
          name: savedName,
          capacity: tableSize,
          visibility: isPublic ? "public" : "private",
        });
      },
      "secondary",
    );
    create.dataset.action = "create";
    const join = button("Join room", () => form.requestSubmit());
    join.dataset.action = "join";
    invite.append(codeLabel, join);
    form.onsubmit = (event) => {
      event.preventDefault();
      if (busy || !name.reportValidity()) return;
      if (!code.value.trim()) return code.focus();
      setupCode = code.value.trim().toUpperCase();
      savedName = name.value.trim();
      token = saved?.code === setupCode ? saved.token : crypto.randomUUID();
      act("join", { code: setupCode, name: savedName });
    };
    const settings = node("div", undefined, "relay-settings");
    const sizes = node("div", undefined, "relay-table-sizes");
    sizes.setAttribute("role", "group");
    sizes.setAttribute("aria-label", words().players);
    sizes.append(node("span", words().players));
    for (const size of [2, 3, 6, 10]) {
      const choice = button(String(size), () => {
        tableSize = size;
        for (const other of sizes.querySelectorAll("button"))
          other.setAttribute("aria-pressed", String(other === choice));
      }, "relay-size");
      choice.setAttribute("aria-pressed", String(size === tableSize));
      sizes.append(choice);
    }
    const visibility = button(isPublic ? "Public room" : "Private room", () => {
      isPublic = !isPublic;
      visibility.textContent = t(isPublic ? "Public room" : "Private room");
    });
    settings.append(nameLabel, sizes);
    const options = node("div", undefined, "relay-options");
    const match = (rated, ai) => {
      if (busy) return;
      if (!name.reportValidity()) return;
      if (rated && !passport.account()) {
        backHome();
        passport.open();
        return;
      }
      savedName = name.value.trim();
      token = crypto.randomUUID();
      act(ai ? "create" : "match", { name: savedName, capacity: ai ? 2 : tableSize, rated, ai });
    };
    const quick = button("Quick play", () => match(false), "primary relay-quick");
    quick.dataset.action = "match";
    if (!english) {
      const rated = button("Rated flight", () => match(true));
      rated.dataset.action = "match";
      options.append(rated);
    }
    options.append(practiceButtons(level => match(false, level)));
    const toggle = button(words().english, () => {
      if (busy) return;
      english = !english;
      history.replaceState({ ...history.state, rareRelay: english ? "english" : "relay" }, "");
      savedName = name.value.trim();
      setupCode = code.value;
      render(true);
    });
    toggle.setAttribute("aria-pressed", String(english));
    toggle.classList.add("relay-language");
    const note = node("p", words().notice, "relay-intro");
    note.hidden = tableSize !== 2;
    sizes.addEventListener("click", () => note.hidden = tableSize !== 2);
    const roomActions = node("div", undefined, "relay-room-actions");
    roomActions.append(create, visibility);
    const browse = button("Browse public rooms", loadRooms, "relay-browse");
    const publicList = node("section", undefined, "relay-public-list");
    publicList.hidden = true;
    form.append(settings);
    if (setupCode) form.append(invite);
    form.append(quick, note, options, roomActions);
    if (!setupCode) form.append(invite);
    form.append(browse, publicList);
    page.querySelector(".relay-header").append(toggle);
    page.append(form, rules());
    if (passport.account())
      page.append(button("Resume rated flight", () => act("recover")));
    if (saved) {
      const resume = button("Resume your room", async () => {
        const epoch = generation;
        token = saved.token;
        try {
          const next = await request("relay/state", { code: saved.code, token });
          if (generation === epoch && !room) accept(next, true);
        } catch (error) {
          if (generation === epoch && !room) showFailure(error);
        }
      });
      page.append(resume);
    }
  }
  async function loadRooms() {
    if (listing) return;
    listing = true;
    const output = page.querySelector(".relay-public-list");
    try {
      const result = await request("relay/list", {rules: 2, english});
      output.hidden = false;
      output.replaceChildren();
      if (!result.rooms.length)
        output.append(
          node(
            "p",
            t("No open rooms yet. Create a public room or invite a friend."),
          ),
        );
      for (const item of result.rooms) {
        const join = button("Join room", () => {
          const field = page.querySelector("#relay-name");
          if (!field.reportValidity()) return;
          savedName = field.value.trim();
          token = crypto.randomUUID();
          act("join", { code: item.code, name: savedName });
        });
        join.dataset.action = "join";
        const row = node("article", undefined, "relay-room-row");
        row.append(
          node("strong", item.name),
          node("span", item.players + "/" + item.capacity),
          join,
        );
        output.append(row);
      }
    } catch (error) {
      showFailure(error);
    } finally {
      listing = false;
    }
  }
  function rules() {
    const details = node("details", undefined, "relay-rules");
    details.append(
      node("summary", t("How to play")),
      node("p", words().guide),
      node("p", words().timing),
      node("p", words().rules),
      ...room?.rules === 1 ? [
        node("p", t("Private flights have five stages; ten-seat, quick and rated flights have up to 30. One remaining pilot ends the flight early.")),
        node("p", t("Rare and exceptional answers charge an extra heart: 1,500 rare meters restores one, up to five hearts. More hearts wins; altitude breaks ties.")),
      ] : [],
      node(
        "p",
        t(
          "Quick and rated tables start when full. Rated flights need a passport. Leaving an active rated flight counts in the result.",
        ),
      ),
      node(
        "p",
        t("Rooms expire after 24 hours. Keep this tab to resume your seat."),
      ),
    );
    return details;
  }
  function fleet() {
    const field = node("div", undefined, "relay-fleet");
    if (room.status === "playing" && room.players.length > 4)
      field.classList.add("compact");
    field.style.setProperty(
      "--pilots",
      String(Math.min(3, room.players.length)),
    );
    field.setAttribute("aria-label", t("Pilots in this room"));
    for (const player of room.players) {
      const card = node("article", undefined, "relay-pilot");
      card.dataset.pilot = player.id;
      if (player.id === room.self) card.classList.add("self");
      if (player.id === room.current) {
        card.classList.add("active");
        card.setAttribute("aria-current", "true");
      }
      if (player.left || player.hearts === 0) card.classList.add("grounded");
      if (room.status === "finished" && player.rank === 1 && !player.left) card.classList.add("winner");
      const sky = node("div", undefined, "relay-pilot-sky");
      const balloon = node("img");
      balloon.src = document.querySelector("#balloon img").src;
      balloon.alt = "";
      if (room.status !== "playing") balloon.style.bottom = Math.min(48, player.score / 100) + "px";
      sky.append(balloon);
      const companion =
        companions.find((item) => item.id === player.buddy) || companions[0];
      const buddy = node("img", undefined, "relay-buddy-image");
      buddy.src = "/art/companions/" + companion.id + ".webp";
      buddy.alt = t(companion.name);
      sky.append(buddy);
      if (room.status === "playing" && player.id === room.current) {
        const cloud = node("span", undefined, "relay-cloud");
        cloud.setAttribute("aria-hidden", "true");
        sky.append(cloud);
      }
      const name = node("strong", player.name);
      name.dir = "auto";
      const hearts = node(
        "span",
        "♥".repeat(player.hearts) + "♡".repeat(Math.max(0, 3 - player.hearts)),
        "relay-hearts",
      );
      hearts.setAttribute("aria-label", t`${player.hearts} hearts`);
      card.append(
        sky,
        name,
        hearts,
        node(
          "span",
          player.score.toLocaleString(language()) + " m",
          "relay-pilot-score",
        ),
      );
      if (room.rules !== 2) card.append(node("small", t`Heart charge ${player.charge || 0}/1,500`));
      if (player.id === room.self) card.append(node("small", t("You")));
      else if (!player.bot)
        card.append(
          button(
            "Report pilot",
            () => {
              const code = room.code;
              backHome(true);
              passport.report(
                player.account || player.identity || player.id,
                code,
              );
            },
            "relay-report",
          ),
        );
      if (room.status === "finished")
        card.append(node("b", t`Rank ${player.rank}`, "relay-rank"));
      field.append(card);
    }
    return field;
  }
  function lobby() {
    page.append(
      node(
        "p",
        t("Share the code or invite link, then start when everyone is here."),
        "relay-intro",
      ),
    );
    const code = node("div", undefined, "relay-room-code");
    code.append(node("span", t("Room code")), node("strong", room.code));
    const link = publicOrigin + localizedPath("/", language()) + "?room=" + room.code;
    const invite = button("Invite friends", async () => {
      window.rareMetric?.("share_action", mode(room));
      try {
        const result = await shareFlight(
          t`Join my Sky Relay flight. Room ${room.code}. ${link}`,
        );
        if (result !== "cancelled")
          message(
            result === "copied" ? "Invite link copied." : "Invite shared.",
          );
      } catch {
        message("Copy this room code and send it to a friend.");
      }
    });
    code.append(invite);
    if (!room.automatic && !room.ai) {
      import("./room-qr.js").then(({ default: makeCode }) => {
        if (!code.isConnected) return;
        const qr = makeCode(0, "M");
        qr.addData(link);
        qr.make();
        const size = qr.getModuleCount();
        const image = document.createElement("canvas");
        image.width = image.height = (size + 8) * 4;
        image.setAttribute("aria-hidden", "true");
        const ctx = image.getContext("2d");
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, image.width, image.height);
        ctx.fillStyle = "#103749";
        for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
          if (qr.isDark(y, x)) ctx.fillRect(16 + x * 4, 16 + y * 4, 4, 4);
        }
        code.append(image);
      }).catch(() => {}); // Code and share action stay usable offline.
    }
    page.append(code, fleet());
    if (room.automatic)
      page.append(
        node(
          "p",
          t(
            "Finding real pilots. This table starts when full; you can leave and choose a smaller table.",
          ),
          "relay-queue-note",
        ),
      );
    if (room.fallbackAt) {
      const seconds = node("strong");
      seconds.dataset.fallback = "";
      page.append(node("p", words().notice), seconds,
        practiceButtons(ai => act("practice", {ai})));
    }
    if (room.rated)
      page.append(
        node(
          "p",
          t("Rated flight · similar ratings first, wider matches as you wait."),
          "eyebrow",
        ),
      );
    if (room.isHost && !room.automatic) {
      const start = button("Start the relay", () => act("start"), "primary");
      start.dataset.action = "start";
      start.dataset.start = "true";
      page.append(start);
    } else if (!room.automatic)
      page.append(
        node("p", t("Waiting for the host to start."), "relay-intro"),
      );
    page.append(rules());
  }
  function play() {
    const pilot = room.players.find((player) => player.id === room.current);
    const mine = room.current === room.self;
    const status = node("div", undefined, "relay-stage");
    const timer = node("div", undefined, "relay-timer");
    const seconds = node("strong");
    seconds.dataset.relayClock = "";
    timer.setAttribute("aria-label", t("Shared countdown"));
    timer.append(seconds, node("span", t("seconds")));
    status.append(
      node("span", t`Stage ${room.stage} of ${room.stages}`),
      timer,
    );
    const question = node("h2", room.question.prompt, "relay-question");
    question.dir = "auto";
    const prompt = node("section", undefined, "relay-prompt");
    prompt.append(status, question);
    const answers = node("section", undefined, "relay-answers");
    const turn = node("p", mine ? words().yourTurn : words().answering, "relay-turn");
    turn.setAttribute("role", "status");
    turn.append(node("bdi", pilot.name));
    if (mine) answers.classList.add("mine");
    page.append(node("p", words().guide, "relay-guide"), prompt, answers);
    const form = node("form", undefined, "relay-answer-form");
    const label = node("label", t("Your answer"), "sr-only");
    label.htmlFor = "relay-answer";
    const input = node("input");
    input.id = "relay-answer";
    input.dir = "auto";
    input.maxLength = 100;
    input.autocomplete = "off";
    input.autocapitalize = "none";
    input.spellcheck = false;
    input.placeholder = t("Think of something unexpected…");
    input.dataset.answer = "true";
    const submit = button(
      "Pass the breeze",
      () => form.requestSubmit(),
      "primary",
    );
    submit.dataset.answer = "true";
    submit.dataset.action = "answer";
    form.append(label, input, submit);
    let composing = false;
    input.addEventListener("compositionstart", () => {
      composing = true;
    });
    input.addEventListener("compositionend", () => {
      composing = false;
    });
    form.onsubmit = (event) => {
      event.preventDefault();
      if (!composing && input.value.trim() && mine)
        act("answer", { answer: input.value.trim() });
    };
    answers.append(turn, form);
    const used = node("div", undefined, "relay-used");
    used.append(node("span", t("Already flown")));
    for (const answer of [...room.used].reverse())
      used.append(node("span", answer, "relay-answer-chip"));
    if (!room.used.length) used.append(node("span", "—"));
    answers.append(used);
    page.append(fleet());
    const latest = room.events.at(-1);
    if (latest && latest.kind !== "pass") {
      const name =
        room.players.find((player) => player.id === latest.pilot)?.name || "";
      page.append(
        node(
          "p",
          latest.kind === "timeout"
            ? t`${name} lost a heart.`
            : t`${name} caught ${latest.points} m.`,
          "relay-event",
        ),
      );
    }
  }
  function results() {
    page.append(node("p", t("FLIGHT COMPLETE"), "eyebrow"), fleet());
    if (room.ratings?.length) {
      const self = room.players.find((player) => player.id === room.self);
      const result = room.ratings.find(
        (item) => item.account === self?.account,
      );
      if (result)
        page.append(
          node(
            "p",
            t`Rating change ${String(result.delta > 0 ? "+" : "") + result.delta}`,
            "relay-rating-result",
          ),
        );
      passport.load().catch(() => {});
    }
    if (room.english) {
      const review = node("ul", undefined, "relay-glossary");
      for (const event of room.events) {
        if (!event.meaning) continue;
        const row = node("li");
        row.append(node("bdi", event.label), " — ", node("bdi", event.meaning));
        review.append(row);
      }
      page.append(review);
    }
    const again = button(
      "Create another room",
      () => {
        clearSeat();
        rendered = "";
        render();
      },
      "primary",
    );
    page.append(again, gamesButton());
  }
  // Measure within the fleet so scrolling or a taller question won't change the flight.
  function cloudPosition(cloud) {
    const fleet = cloud.closest(".relay-fleet").getBoundingClientRect();
    const rect = cloud.getBoundingClientRect();
    return { x: rect.left - fleet.left, y: rect.top - fleet.top };
  }

  function render(force = false) {
    if (page.hidden) return;
    const signature = JSON.stringify([
      room?.code,
      room?.turn,
      room?.status,
      room?.ratings,
      room?.language,
      language(),
    ]);
    if (!force && rendered === signature) return message(feedback);
    const oldInput = page.querySelector("#relay-answer");
    const draft = oldInput?.value || "";
    const focused = document.activeElement === oldInput;
    const sameTurn =
      room && paintedTurn === room.turn && paintedCode === room.code;
    const previousCloud = page.querySelector(".relay-cloud");
    const origin = previousCloud && paintedCode === room?.code && !sameTurn
      ? cloudPosition(previousCloud) : null;
    rendered = signature;
    paintedTurn = room?.turn;
    paintedCode = room?.code;
    clearInterval(clock);
    page.classList.remove("ending");
    page.dataset.stage = room?.status || "setup";
    page.replaceChildren(shell());
    if (!room) setup();
    else {
      if (room.status === "waiting") lobby();
      else if (room.status === "playing") play();
      else results();
      const leave = button("Leave room", () => act("leave"), "relay-leave");
      leave.dataset.action = "leave";
      page.append(leave);
      const self = room.players.find((player) => player.id === room.self);
      const score = self?.score || 0;
      onFlight({
        mode: "play",
        altitude: score,
        gain: Math.max(0, score - (visualScore ?? score)),
      });
      visualScore = score;
    }
    const output = node("p", t(feedback), "relay-feedback");
    output.setAttribute("role", "status");
    const answerForm = page.querySelector(".relay-answer-form");
    (answerForm || page.querySelector(".relay-header")).after(output);
    updateControls();
    if (sameTurn) {
      const input = page.querySelector("#relay-answer");
      if (input) {
        input.value = draft;
        if (focused) input.focus();
      }
    }
    tick();
    clock = setInterval(tick, 250);
    if (!sameTurn) window.scrollTo(0, 0);
    const cloud = page.querySelector(".relay-cloud");
    if (origin && cloud) {
      const target = cloudPosition(cloud);
      const dx = origin.x - target.x;
      const dy = origin.y - target.y;
      if (Math.hypot(dx, dy) > 1) {
        cloud.style.setProperty("--from-x", dx + "px");
        cloud.style.setProperty("--from-y", dy + "px");
        cloud.classList.add("flying");
      }
    }
  }
  let previousFocus;
  let previousScroll;
  function open(target) {
    if (entry.disabled || document.body.dataset.view !== 'home') return;
    if (!room) {
      english = target === "english";
      window.rareMetric?.("mode_select", english ? "english_relay" : "relay");
    }
    if (page.hidden) {
      previousFocus = document.activeElement;
      previousScroll = window.scrollY;
      const entryState = { rareRelay: english ? "english" : "relay" };
      if (history.state?.rareEnglish) history.replaceState(entryState, "");
      else if (!history.state?.rareRelay) history.pushState(entryState, "");
      document.body.classList.add("relay-open");
      page.hidden = false;
      page.focus({ preventScroll: true });
      paintedCode = null;
    }
    render(true);
    if (room) refresh();
  }
  function release(previous, seat) {
    if (!previous || previous.status === "finished" || !seat) return;
    // Leaving is best effort. An offline exit must not restore an old screen.
    request("relay/leave", { code: previous.code, token: seat, turn: previous.turn, rules: previous.rules, english: previous.english }).catch(() => {});
  }
  function hidePage(reporting = false) {
    if (page.hidden) return;
    generation++;
    busy = false;
    if (!reporting) {
      if (room?.status === "waiting") window.rareMetric?.("match_cancel", mode(room), waitingSince ? Date.now() - waitingSince : undefined);
      release(room, token);
      if (room) clearSeat();
      setupCode = feedback = token = rendered = "";
      waitingSince = 0;
      connectionFailed = false;
    }
    page.hidden = true;
    document.body.classList.remove("relay-open");
    page.classList.remove("ending");
    stopPolling();
    visualScore = null;
    onFlight(null);
    previousFocus?.focus({ preventScroll: true });
    window.scrollTo(0, previousScroll);
  }
  function backHome(reporting) {
    hidePage(reporting === true);
    if (history.state?.rareRelay) history.back();
  }
  window.openRelay = open;
  entry.onclick = open;
  addEventListener("popstate", event => {
    if (event.state?.rareRelay) open(event.state.rareRelay);
    else hidePage();
  });
  page.addEventListener("keydown", event => {
    if (event.key === "Escape" && !event.isComposing) backHome();
  });
  addEventListener("rare:language", () => {
    if (!page.hidden) {
      render(true);
      if (room) refresh();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearTimeout(poll);
    else if (!page.hidden && room) refresh();
  });
  addEventListener("rare:resume", () => {
    if (!page.hidden && room) refresh();
  });
  addEventListener("online", () => {
    if (!page.hidden && room) refresh();
  });
  if (setupCode) { window.rareMetric?.("invite_open", "relay"); open(); }
  else if (history.state?.rareRelay) open(history.state.rareRelay);
}
