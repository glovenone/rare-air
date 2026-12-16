import { guestCopy } from "./guest-copy.js";
import { t, language } from "./i18n.js";
import {
  avatars,
  avatarImage,
  selectedAvatar,
  selectAvatar,
} from "./avatars.js";

export function initWardrobe({ request, openDialog, passport, progression }) {
  let state = null;
  let owner = null;
  let revision = 0;
  let root = null;
  let tab = "icons";
  let pending = null;
  let busy = false;
  let notice = "";
  const node = (tag, text, cls) => {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (cls) element.className = cls;
    return element;
  };
  function image(id, cls) {
    const img = node("img", undefined, cls);
    img.onerror = () => {
      img.onerror = () => {
        const fallback = node("span", "✦", "avatar-fallback");
        fallback.setAttribute("aria-hidden", "true");
        img.replaceWith(fallback);
      };
      img.src = avatarImage(id).replace(/\.webp$/, ".svg");
    };
    img.src = avatarImage(id);
    img.alt = "";
    img.width = 80;
    img.height = 80;
    return img;
  }
  let stale = true;
  let canImport = false;
  let cached = null;
  try {
    const saved = JSON.parse(localStorage.getItem("rare:wallet"));
    if (saved?.owner === localStorage.getItem("rare:passport-owner"))
      cached = saved.balance;
  } catch {}
  function remember() {
    stale = false;
    cached = state.balance;
    try {
      localStorage.setItem("rare:wallet", JSON.stringify({ owner: owner || "guest", balance: cached }));
    } catch {}
    updateHome();
  }
  function balanceLabel() {
    if (!Number.isFinite(cached)) return guestCopy().pending;
    const amount = t`${cached.toLocaleString(language())} Sky points`;
    return stale ? amount + " · " + guestCopy().pending : amount;
  }
  function updateHome() {
    for (const id of ["pilot-avatar", "reward-avatar"]) {
      const img = document.getElementById(id);
      if (img) img.src = avatarImage(selectedAvatar().id);
    }
    for (const id of ["reward-balance", "result-reward-balance"]) {
      const balance = document.getElementById(id);
      if (balance) balance.textContent = balanceLabel();
    }
  }
  async function refresh(initial = false) {
    await passport.ready;
    if (busy) return;
    const current = ++revision;
    try {
      await loadBalance(current, initial);
    } catch (error) {
      if (current !== revision) return;
      stale = true;
      pending = null;
      updateHome();
      draw();
      throw error;
    }
  }
  async function loadBalance(current, initial) {
    const latest = (initial && passport.snapshot?.()) || await passport.load();
    if (current !== revision) return;
    const latestOwner = latest.account?.id || null;
    const result = latestOwner
      ? await request("passport/wardrobe", { expectedOwner: latestOwner })
      : { balance: latest.guestPoints };
    if (!Number.isFinite(result.balance) || (result.owner && result.owner !== latestOwner))
      throw Error(guestCopy().pending);
    if (
      current !== revision ||
      latestOwner !== (passport.account()?.id || null)
    )
      return;
    owner = latestOwner;
    state = result;
    canImport = latest.canImport;
    if (owner) selectAvatar(state.selected);
    remember();
  }
  function draw() {
    if (!root?.isConnected) return;
    root.replaceChildren(node("h2", t("Your sky. Your style.")));
    const summary = node("div", undefined, "wardrobe-summary");
    summary.append(image(selectedAvatar().id, "wardrobe-preview"));
    const wallet = node("div");
    wallet.append(node("strong", t(selectedAvatar().name)));
    wallet.append(
      node(
        "p",
        balanceLabel(),
        "wallet-balance",
      ),
    );
    summary.append(wallet);
    root.append(summary);
    let onboarding;
    if (!owner || canImport) {
      onboarding = node("section", undefined, "wardrobe-onboarding");
      onboarding.append(
        node("p", guestCopy().guidance),
        node("p", guestCopy().warning),
      );
      const join = node("button", t("Open my passport"), "wardrobe-secondary");
      join.type = "button";
      join.onclick = () => passport.open();
      onboarding.append(join);
    }
    const tabs = node("div", undefined, "wardrobe-tabs");
    for (const [id, label] of [
      ["icons", "Pilot icons"],
      ["streak", "Companions & trails"],
    ]) {
      const button = node("button", t(label));
      button.type = "button";
      button.setAttribute("aria-pressed", String(tab === id));
      button.onclick = () => {
        tab = id;
        pending = null;
        notice = "";
        draw();
      };
      tabs.append(button);
    }
    root.append(tabs);
    const status = node("p", notice, "wardrobe-status");
    status.setAttribute("role", "status");
    root.append(status);
    if (tab === "streak") {
      progression.decorateLog(root);
      return;
    }
    if (pending) {
      const confirm = node("section", undefined, "redeem-confirm");
      confirm.setAttribute("aria-label", t("Confirm redemption"));
      confirm.append(image(pending.id));
      confirm.append(
        node(
          "h3",
          t`Redeem ${t(pending.name)} for ${pending.cost} Sky points?`,
        ),
      );
      const approve = node("button", t("Redeem & equip"), "primary");
      approve.type = "button";
      approve.disabled = busy;
      approve.onclick = () => act(pending, true);
      const cancel = node("button", t("Back to icons"), "wardrobe-secondary");
      cancel.type = "button";
      cancel.disabled = busy;
      cancel.onclick = () => {
        pending = null;
        draw();
      };
      confirm.append(approve, cancel);
      root.append(confirm);
      return;
    }
    const owned =
      state?.owned ||
      avatars.filter((item) => item.cost === 0).map((item) => item.id);
    for (const [label, items] of [
      ["Free pilot icons", avatars.filter((item) => item.cost === 0)],
      ["Redeem Sky points", avatars.filter((item) => item.cost > 0)],
    ]) {
      if (items[0]?.cost > 0) {
        const earning = node("section", undefined, "wardrobe-earning");
        earning.append(node("strong", t("Earn points from daily flights & chapters.")));
        root.append(earning);
        if (onboarding) root.append(onboarding);
      }
      root.append(node("h3", t(label), "avatar-section-title"));
      const grid = node("div", undefined, "avatar-grid");
      if (items[0]?.cost === 0) grid.classList.add("avatar-grid-free");
      for (const avatar of items) {
        const unlocked = owned.includes(avatar.id);
        const selected = selectedAvatar().id === avatar.id;
        const button = node("button", undefined, "avatar-card");
        button.type = "button";
        button.dataset.avatar = avatar.id;
        button.disabled = busy;
        button.style.setProperty("--avatar-color", avatar.color);
        button.setAttribute("aria-pressed", String(selected));
        button.append(image(avatar.id));
        button.append(node("strong", t(avatar.name)));
        button.append(
          node(
            "span",
            selected
              ? t("Equipped")
              : unlocked
                ? t("Use icon")
                : t`${avatar.cost} Sky points`,
            "avatar-price",
          ),
        );
        button.onclick = () => {
          notice = "";
          if (unlocked) act(avatar, false);
          else if (!owner) passport.open();
          else if (stale) open();
          else if (canImport && state.balance < avatar.cost) passport.open();
          else if (state.balance < avatar.cost) {
            notice = t`You need ${avatar.cost - state.balance} more Sky points.`;
            draw();
            root
              .querySelector(".wardrobe-status")
              ?.scrollIntoView({ block: "nearest" });
          } else {
            pending = avatar;
            draw();
            root.querySelector(".redeem-confirm .primary")?.focus();
          }
        };
        grid.append(button);
      }
      root.append(grid);
    }
    const rules = node("details", undefined, "points-rules");
    rules.append(node("summary", t("How to earn Sky points")));
    rules.append(node("p", t("Finish an online daily flight on its UTC day or complete a chapter. Each unique challenge earns 10 points plus 1 per 100 best meters, up to 60 points.")));
    rules.append(
      node(
        "p",
        t(
          "A higher replay score adds only the improvement. Archive replays and free or offline practice do not earn points. Earlier eligible passport history counts too.",
        ),
      ),
    );
    root.append(rules);
    const routes = node("button", t("Flight routes ↗"), "wardrobe-secondary");
    routes.type = "button";
    routes.onclick = () => progression.openRoutes();
    root.append(routes);
  }
  async function act(avatar, redeem) {
    if (busy) return;
    busy = true;
    const currentOwner = owner;
    const currentRevision = revision;
    draw();
    try {
      if (currentOwner) {
        const body = { avatar: avatar.id, expectedOwner: currentOwner };
        if (redeem) {
          try {
            await request("passport/redeem", body);
          } catch (error) {
            const verified = await request("passport/wardrobe", { expectedOwner: currentOwner });
            if (!verified.owned.includes(avatar.id)) throw error;
          }
          if (currentRevision !== revision) return;
        }
        const result = await request("passport/avatar", body);
        if (
          currentOwner !== passport.account()?.id ||
          currentRevision !== revision
        )
          return;
        state = result;
        remember();
      } else if (avatar.cost) return;
      selectAvatar(avatar.id);
      notice = t(
        redeem ? "Icon unlocked and equipped." : "Pilot icon updated.",
      );
      pending = null;
      updateHome();
    } catch (error) {
      if (currentRevision === revision) notice = t(error.message);
      // A redemption may have committed before an equip request lost its connection.
      if (currentRevision === revision) {
        stale = true;
        pending = null;
        updateHome();
      }
      if (currentOwner && currentOwner === passport.account()?.id) {
        const latest = await request("passport/wardrobe", { expectedOwner: currentOwner }).catch(() => null);
        if (
          latest &&
          currentRevision === revision &&
          currentOwner === passport.account()?.id
        ) {
          state = latest;
          selectAvatar(latest.selected);
          remember();
        }
      }
    } finally {
      if (currentRevision === revision) {
        busy = false;
        draw();
        root
          ?.querySelector(`.avatar-card[data-avatar="${avatar.id}"]`)
          ?.focus({ preventScroll: true });
      }
    }
  }
  async function open() {
    tab = "icons";
    pending = null;
    notice = "";
    root = openDialog("Your sky. Your style.", []);
    root.className = "wardrobe-content";
    root.append(node("p", t("Loading your rewards…")));
    try {
      await refresh();
    } catch (error) {
      notice = t(error.message);
    }
    draw();
  }
  document.getElementById("wardrobe-entry").onclick = open;
  document.getElementById("result-rewards").onclick = open;
  addEventListener("rare:wardrobe", open);
  addEventListener("rare:avatar", updateHome);
  addEventListener("rare:language", () => {
    notice = "";
    updateHome();
    draw();
  });
  addEventListener("rare:identity", () => {
    revision++;
    state = null;
    stale = true;
    cached = null;
    canImport = false;
    owner = passport.account()?.id || null;
    pending = null;
    busy = false;
    selectAvatar("swallow");
    refresh()
      .then(draw)
      .catch(() => {});
  });
  addEventListener("online", () => refresh().then(draw).catch(() => {}));
  addEventListener("rare:history", () =>
    refresh()
      .then(draw)
      .catch(() => {}),
  );
  addEventListener("rare:rewards", () =>
    refresh()
      .then(draw)
      .catch(() => {}),
  );
  updateHome();
  Promise.resolve(passport.ready)
    .then(() => refresh(true))
    .catch(() => {});
  return { open };
}
