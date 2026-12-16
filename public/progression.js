import {
  companions,
  selectedCompanion,
  selectCompanion,
} from "./companions.js";
import { t, language } from "./i18n.js";
import { flightTrails, selectedTrail, selectTrail } from "./trails.js";

const subjectPaths = {
  world: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20",
  science: "M5 12a7 7 0 1 1 14 0 7 7 0 1 1-14 0M5 10C-10 26 34 5 19 8M19 2v3m-1.5-1.5h3",
  nature: "M5 18C-1 5 13 8 20 3c1 13-4 20-15 15Zm-2 3 11-10",
  movies: "M3 9h18v11H3zM3 9 2 5l18-3 1 4ZM8 4l3 3m3-4 3 3M10 12l5 2.5-5 2.5z",
  books: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  music: "M9 17V5l11-2v12M9 9l11-2M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0m11-2a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0",
  games: "M7 6h10q3 0 4 5l1 6q0 5-6-1H8q-6 6-6 1l1-6q1-5 4-5Zm1 3v4m-2-2h4m5 1h.1m2-2h.1",
  arts: "M12 2a10 10 0 1 0 0 20c5 0-3-7 4-7 9 0 7-13-4-13ZM7 9h.5M11 6.5h.5M16 8h.5M6 14h.5",
  everyday: "M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9",
};

export function decorateSubject(button, id) {
  if (!Object.hasOwn(subjectPaths, id)) return;
  button.dataset.subject = id;
  const ns = "http://www.w3.org/2000/svg";
  const icon = document.createElementNS(ns, "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", subjectPaths[id]);
  icon.append(path);
  button.append(icon);
}

export function initProgression({ request, openDialog, startChapter }) {
  let progress = null;
  let cached = false;
  let refreshedGame = null;
  let activeRoute = null;
  let routesOpen = false;
  try {
    progress = JSON.parse(localStorage.getItem("rare:progression"));
  } catch {}

  const node = (tag, text, className) => {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (className) element.className = className;
    return element;
  };
  const stars = (value) => "★".repeat(value) + "☆".repeat(3 - value);
  async function load() {
    try {
      progress = await request("progress");
      cached = false;
      try {
        localStorage.setItem("rare:progression", JSON.stringify(progress));
      } catch {}
    } catch (error) {
      if (!progress) throw error;
      cached = true;
    }
    return progress;
  }
  function openRoutes(routeId = null) {
    activeRoute = routeId;
    routesOpen = true;
    drawRoutes();
  }
  async function drawRoutes() {
    const content = openDialog("Your flight routes.", [
      "Complete chapters, collect stars and explore a new part of the sky.",
    ]);
    const body = node("div", undefined, "route-body");
    body.textContent = "…";
    content.append(body);
    try {
      await load();
      body.replaceChildren();
      if (cached)
        body.append(node("p", t("Saved progress. Reconnect to refresh.")));
      const route = progress.routes.find((route) => route.id === activeRoute);
      if (!route) {
        const grid = node("div", undefined, "route-grid");
        for (const route of progress.routes) {
          const completed = route.chapters.filter(
            (chapter) => chapter.completed,
          ).length;
          const button = node("button", undefined, "route-card");
          button.type = "button";
          decorateSubject(button, route.id);
          button.append(
            node("strong", t(route.label)),
            node("span", t(route.description)),
            node(
              "small",
              t`${completed} of ${route.chapters.length} chapters complete`,
            ),
          );
          const track = node("span", undefined, "route-track");
          track.setAttribute("aria-hidden", "true");
          const fill = node("i");
          fill.style.width = (100 * completed / route.chapters.length) + "%";
          track.append(fill);
          button.append(track);
          button.onclick = () => openRoutes(route.id);
          grid.append(button);
        }
        body.append(grid);
      } else {
        const back = node("button", t("← All routes"), "back");
        back.type = "button";
        back.onclick = () => openRoutes();
        const title = node("h3", t(route.label), "route-title");
        title.style.setProperty("--route-art", "url(/art/routes/" + route.id + ".svg)");
        body.append(back, title);
        const path = node("div", undefined, "chapter-path");
        for (const chapter of route.chapters) {
          const button = node("button", undefined, "chapter-card");
          button.type = "button";
          button.disabled = !chapter.unlocked;
          button.classList.toggle("complete", chapter.completed);
          button.append(
            node(
              "span",
              chapter.completed ? "✓" : String(chapter.number),
              "chapter-stop",
            ),
          );
          const description = node("span", undefined, "chapter-copy");
          description.append(
            node("strong", t`Chapter ${chapter.number}`),
            node(
              "small",
              !chapter.unlocked
                ? t("Complete the previous chapter first.")
                : chapter.completed
                  ? t`Best ${chapter.best.toLocaleString(language())} m`
                  : t("Five questions. A new horizon."),
            ),
          );
          button.append(
            description,
            node("span", stars(chapter.stars), "chapter-stars"),
          );
          button.setAttribute(
            "aria-label",
            t`Chapter ${chapter.number} · ${chapter.stars} stars`,
          );
          button.onclick = () => {
            document.getElementById("modal").close();
            startChapter(chapter.id);
          };
          path.append(button);
        }
        body.append(
          path,
          node(
            "p",
            t(
              "Finish all five questions to open the next chapter. Earn stars at 1,000, 2,500 and 4,000 meters.",
            ),
            "route-note",
          ),
        );
      }
    } catch (error) {
      body.textContent = t(error.message);
    }
  }
  async function decorateLog(content) {
    const section = node("section", undefined, "streak-section");
    content.append(section);
    section.textContent = "…";
    try {
      await load();
      section.replaceChildren(node("h3", t("Keep your sky streak.")));
      if (cached)
        section.append(node("p", t("Saved progress. Reconnect to refresh.")));
      const stats = node("div", undefined, "streak-stats");
      stats.append(
        node("strong", String(progress.streak.current)),
        node("span", t("day streak")),
        node("small", t`Best streak ${progress.streak.best} days`),
      );
      section.append(
        stats,
        node(
          "p",
          t(
            "Complete today’s daily flight to keep your streak. Days reset at midnight UTC. Archive replays and offline practice do not extend it.",
          ),
          "route-note",
        ),
      );
      if (progress.legacyDaily)
        section.append(
          node(
            "p",
            t(
              "Earlier flights remain in your log. Streaks count new daily completions.",
            ),
            "route-note",
          ),
        );
      section.append(node("h3", t("Your flight trails.")));
      const grid = node("div", undefined, "trail-grid");
      for (const trail of flightTrails) {
        const unlocked = progress.unlockedTrails.includes(trail.id);
        const button = node("button", undefined, "trail-card");
        button.type = "button";
        button.disabled = !unlocked;
        button.style.setProperty("--trail-color", trail.color);
        button.style.setProperty("--trail-accent", trail.planes[0]);
        const swatch = node("span", "↗", "trail-swatch");
        swatch.setAttribute("aria-hidden", "true");
        const description = node("span");
        description.append(
          node("strong", t(trail.name)),
          node(
            "small",
            unlocked ? t("Unlocked") : t`${trail.days}-day best streak`,
          ),
        );
        button.append(swatch, description);
        button.setAttribute(
          "aria-pressed",
          String(selectedTrail().id === trail.id),
        );
        button.onclick = () => {
          selectTrail(trail.id);
          request("passport/preferences", { trail: trail.id }).catch(() => {});
          for (const other of grid.querySelectorAll("button"))
            other.setAttribute("aria-pressed", String(other === button));
        };
        grid.append(button);
      }
      section.append(grid, node("h3", t("Your sky companions.")));
      const buddies = node("div", undefined, "companion-grid");
      for (const companion of companions) {
        const button = node("button", undefined, "companion-card");
        button.type = "button";
        button.disabled = !(
          progress.unlockedCompanions || ["swallow"]
        ).includes(companion.id);
        button.setAttribute(
          "aria-pressed",
          String(selectedCompanion().id === companion.id),
        );
        const icon = node("img");
        icon.src = "/art/companions/" + companion.id + ".webp";
        icon.alt = "";
        button.append(
          icon,
          node("strong", t(companion.name)),
          node(
            "small",
            button.disabled
              ? t`${companion.days}-day best streak`
              : t("Unlocked"),
          ),
        );
        button.onclick = async () => {
          selectCompanion(companion.id);
          for (const other of buddies.children)
            other.setAttribute("aria-pressed", String(other === button));
          try {
            await request("passport/preferences", { buddy: companion.id });
          } catch {}
        };
        buddies.append(button);
      }
      section.append(buddies);
    } catch (error) {
      section.textContent = t(error.message);
    }
  }
  addEventListener("rare:identity", () => {
    progress = null;
    cached = false;
    refreshedGame = null;
  });
  document.getElementById("routes-entry").onclick = () => openRoutes();
  document.getElementById("modal").addEventListener("close", () => {
    routesOpen = false;
  });
  addEventListener("rare:language", () => {
    if (routesOpen && document.getElementById("modal").open) drawRoutes();
  });
  return {
    openRoutes,
    decorateLog,
    recordCompletion(game) {
      if (game.mode === "offline" || refreshedGame === game.id) return;
      refreshedGame = game.id;
      load().catch(() => {});
      window.dispatchEvent(new Event("rare:rewards"));
    },
  };
}
