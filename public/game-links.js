import { language } from "./i18n.js";
import { native, request } from "./platform.js";

const catalog = [
  ["rare-air", "RARE Air", "https://krillionunlimited.top/"],
  ["yearpair", "YearPair", "https://play.yearpair.workers.dev/"],
];
import { copy } from "./community-copy.js";
function label(i) { return (copy[language()] || copy.en).split("|")[i]; }
function item(tag, i) {
  const el = document.createElement(tag);
  el.dataset.community = i;
  el.textContent = label(i);
  return el;
}
function action(i, run) {
  const el = item("button", i);
  el.type = "button";
  el.className = "community-action";
  el.onclick = run;
  return el;
}
function panel(i) {
  const dialog = document.createElement("dialog");
  dialog.className = "community-panel";
  const title = item("h2", i);
  title.id = "community-" + i;
  dialog.setAttribute("aria-labelledby", title.id);
  dialog.append(title, action(5, () => dialog.close()));
  document.body.append(dialog);
  return dialog;
}
const games = panel(0);
for (const [id, name, url] of catalog) {
  if (id === "rare-air") continue;
  const link = document.createElement("a");
  link.href = url;
  link.rel = "noopener noreferrer";
  // Capacitor intercepts external top-level navigations and opens the OS handler.
  link.target = native ? "_self" : "_blank";
  link.textContent = name + " ↗";
  if (id === "yearpair") link.append(item("small", 9));
  games.append(link);
}
export function gamesButton() {
  return action(0, () => games.showModal());
}
const feedback = panel(1);
const form = document.createElement("form");
const message = document.createElement("textarea");
message.required = true;
message.rows = 5;
message.dir = "auto";
const meter = document.createElement("small");
const email = document.createElement("input");
email.type = "email";
email.dir = "ltr";
email.maxLength = 254;
email.pattern = ".+@.+[.].+";
const bodyLabel = item("span",2);
const emailLabel = item("span",3);
function field(text, control) {
  const wrap = document.createElement("label");
  wrap.append(text,control);
  return wrap;
}
const send = item("button",4);
send.type = "submit";
const status = document.createElement("p");
status.role = "status";
form.append(field(bodyLabel,message),meter,field(emailLabel,email),item("small",8),send,status);
feedback.append(form);
let id, busy = false;
function update() {
  const length = [...message.value].length;
  meter.textContent = length + " / 1000";
  send.disabled = busy || !message.value.trim() || length > 1000;
}
form.oninput = () => { id = undefined; status.textContent = ""; update(); };
form.onsubmit = async event => {
  event.preventDefault();
  if (send.disabled || busy) return;
  busy = message.readOnly = email.readOnly = true;
  update();
  status.textContent = "…";
  try {
    id ??= crypto.randomUUID();
    const result = await request("feedback",{id,message:message.value.trim(),email:email.value.trim()});
    if (!result.accepted) throw Error();
    form.reset();
    id = undefined;
    status.textContent = label(6);
  } catch { status.textContent = label(7); }
  finally { busy = message.readOnly = email.readOnly = false; update(); }
};
update();
document.querySelector(".home-links")?.prepend(gamesButton(),action(1,()=>feedback.showModal()));
document.querySelector("#result-home")?.before?.(gamesButton());
window.addEventListener("rare:language",()=>{
  for (const el of document.querySelectorAll("[data-community]")) el.textContent = label(el.dataset.community);
});
