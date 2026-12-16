const labels = {
  en: ["Challenge a friend","Target","Play the same 5 questions","Share link","Revoke link","Link unavailable","My challenge links","More","Daily","Practice"],
  zh: ["挑战好友","目标高度","挑战相同的 5 道题","分享链接","撤销链接","链接不可用","我的挑战链接","更多","每日挑战","自由练习"],
  es: ["Reta a un amigo","Meta","Jugar las mismas 5 preguntas","Compartir enlace","Revocar enlace","Enlace no disponible","Mis enlaces de desafío","Más","Diario","Práctica"],
  fr: ["Défier un ami","Objectif","Jouer les 5 mêmes questions","Partager le lien","Révoquer le lien","Lien indisponible","Mes liens de défi","Plus","Défi du jour","Entraînement"],
  pt: ["Desafiar um amigo","Meta","Responder às mesmas 5 perguntas","Compartilhar link","Revogar link","Link indisponível","Meus links de desafio","Mais","Diário","Treino"],
  de: ["Freunde herausfordern","Ziel","Dieselben 5 Fragen spielen","Link teilen","Link widerrufen","Link nicht verfügbar","Meine Herausforderungslinks","Mehr","Tagesrunde","Übung"],
  ja: ["友達に挑戦","目標高度","同じ5問に挑戦","リンクを共有","リンクを無効にする","リンクを利用できません","自分の挑戦リンク","もっと見る","デイリー","練習"],
  ko: ["친구에게 도전","목표 고도","같은 5문제 풀기","링크 공유","링크 취소","사용할 수 없는 링크입니다","내 도전 링크","더 보기","오늘의 도전","연습"],
  ru: ["Вызвать друга","Цель","Ответить на те же 5 вопросов","Поделиться ссылкой","Отозвать ссылку","Ссылка недоступна","Мои ссылки на вызовы","Ещё","Задание дня","Тренировка"],
  ar: ["تحدَّ صديقًا","الارتفاع المستهدف","أجب عن الأسئلة الخمسة نفسها","مشاركة الرابط","إلغاء الرابط","الرابط غير متاح","روابط تحدياتي","المزيد","التحدي اليومي","التدريب"],
  id: ["Tantang teman","Target","Mainkan 5 soal yang sama","Bagikan tautan","Cabut tautan","Tautan tidak tersedia","Tautan tantangan saya","Lainnya","Harian","Latihan"],
};

export function friendChallenges({ api, language, localizedPath, openDialog, start, shareFlight, t }) {
  const copy = i => labels[language()][i];
  const node = (tag, text) => {
    const el = document.createElement(tag);
    el.textContent = text;
    return el;
  };
  function button(text, click, style = "secondary") {
    const el = node("button", text);
    el.type = "button";
    el.className = style + " challenge-action";
    el.onclick = click;
    return el;
  }
  const close = () => document.getElementById("modal").close();
  const meters = n => "\u2066" + n.toLocaleString(language()) + " m\u2069";
  const title = link => [copy(link.mode === "daily" ? 8 : 9), link.day, copy(1), meters(link.target)].join(" · ");
  function manage(content, link) {
    const card = node("section", "");
    const status = node("p", "");
    status.role = "status";
    const url = location.origin + localizedPath("/", language()) + "#challenge=" +
      (link.mode === "daily" ? "d." : "p.") + link.ref;
    const field = node("input", "");
    field.className = "challenge-link";
    field.readOnly = true;
    field.dir = "ltr";
    field.value = url;
    field.setAttribute("aria-label", copy(3));
    field.onclick = () => field.select();
    card.append(node("h3", title(link)), field, node("p", ""), button(copy(3), async () => {
      try {
        window.rareMetric?.("share_action", link.mode);
        const result = await shareFlight(url);
        status.textContent = result === "copied" ? t("Invite link copied.") : "";
      } catch { field.focus(); field.select(); }
    }, "primary"), button(copy(4), async () => {
      try {
        await api("challenge/revoke", { ref: link.ref });
        card.replaceChildren(node("p", copy(5)));
      } catch { status.textContent = copy(5); }
    }), status);
    content.append(card);
  }
  function fallback(mode) {
    const content = openDialog(copy(5), []);
    content.append(button(copy(mode === "daily" ? 8 : 9), () => { close(); start(mode); }, "primary"));
  }
  return {
    fallback,
    async open() {
      if (!location.hash.startsWith("#challenge=")) return;
      const [hint, ref] = location.hash.slice(11).split(".");
      const mode = hint === "p" ? "practice" : "daily";
      history.replaceState(null, "", location.pathname + location.search);
      const content = openDialog(copy(0), []);
      try {
        const link = await api("challenge/open", { ref });
        if (!content.isConnected || !document.getElementById("modal").open) return;
        window.rareMetric?.("invite_open", link.mode);
        content.append(node("p", title(link)), button(copy(2), () => {
          close();
          start(link.mode, link.day, null, null, link.ref);
        }, "primary"));
      } catch { if (content.isConnected && document.getElementById("modal").open) fallback(mode); }
    },
    log(content) {
      content.append(button(copy(6), async () => {
        const list = openDialog(copy(6), []);
        async function load(offset) {
          try {
            const result = await api("challenge/list", { offset });
            if (!result.items.length) list.append(node("p", "0"));
            result.items.forEach(link => manage(list, link));
            if (result.more) {
              const more = button(copy(7), () => { more.remove(); load(list.querySelectorAll("input").length); });
              list.append(more);
            }
          } catch { list.append(node("p", copy(5))); }
        }
        await load(0);
      }));
    },
    result(game, total, invitation) {
      document.getElementById("friend-challenge")?.remove();
      if (!["daily", "practice"].includes(game.mode) || game.topic || game.chapter) return;
      const block = node("div", "");
      block.id = "friend-challenge";
      if (invitation?.id === game.id) {
        const difference = total - invitation.target;
        block.append(node("p", copy(1) + " " + meters(invitation.target) + " · " +
          (difference > 0 ? "+" : difference === 0 ? "=" : "−") + meters(Math.abs(difference))));
      }
      if (!game.replay) block.append(button(copy(0), async () => {
        const content = openDialog(copy(0), []);
        try { manage(content, await api("challenge/create", { id: game.id })); }
        catch { content.append(node("p", copy(5))); }
      }));
      document.querySelector(".result-actions").after(block);
    },
  };
}
