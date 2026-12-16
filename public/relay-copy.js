const copy = {
  en: "English answers only|AI practice|Easy|Medium|Hard|Quick duels switch to AI after 60 s. Leave to cancel.|Up to 10 stages, 3 hearts, no refills. Most hearts wins, then altitude. Rated flights allow 30 stages and extra hearts.|Incompatible room. Open the latest website or try quick play.",
  zh: "仅限英文作答|人机练习|初级|中级|高级|双人快配等待 60 秒后转人机，离房可取消。|最多 10 题，3 颗心，不回血。先比剩余心数，再比高度。排位最多 30 题，可回血。|房间版本不兼容，请打开新版网站或重新匹配。",
  es: "Solo respuestas en inglés|Práctica con IA|Fácil|Medio|Difícil|En duelos rápidos entra la IA tras 60 s. Sal para cancelar.|Hasta 10 rondas y 3 corazones sin recarga. Gana quien conserve más, luego cuenta la altura. Con clasificación hay hasta 30 rondas y corazones extra.|Sala incompatible. Abre la web actualizada o prueba una partida rápida.",
  fr: "Réponses en anglais uniquement|Entraînement avec IA|Facile|Moyen|Difficile|En duel rapide, une IA arrive après 60 s. Quittez pour annuler.|10 manches maximum et 3 cœurs sans recharge. Le plus de cœurs gagne, puis l’altitude départage. En classé, jusqu’à 30 manches et des cœurs bonus.|Salon incompatible. Ouvrez le site à jour ou essayez une partie rapide.",
  pt: "Respostas só em inglês|Treino com IA|Fácil|Médio|Difícil|Em duelos rápidos a IA entra após 60 s. Saia para cancelar.|Até 10 etapas e 3 corações sem recarga. Vence quem tiver mais, com desempate pela altitude. No ranqueado, até 30 etapas e corações extras.|Sala incompatível. Abra o site atualizado ou tente uma partida rápida.",
  de: "Nur englische Antworten|KI-Training|Leicht|Mittel|Schwer|Im Schnellduell spielt nach 60 s eine KI mit. Zum Abbrechen verlassen.|Bis zu 10 Runden und 3 Herzen ohne Aufladen. Die meisten Herzen gewinnen, danach zählt die Höhe. Rangliste mit bis zu 30 Runden und Zusatzherzen.|Raum inkompatibel. Aktuelle Website öffnen oder Schnellspiel wählen.",
  ja: "英語でのみ回答|AI練習|初級|中級|上級|2人のクイック対戦は60秒後にAI戦へ。退出でキャンセルできます。|最大10問、ハート3個で回復なし。残りハート数、次に高度で勝敗を決定。ランク戦は最大30問で回復あり。|非対応のルームです。最新版のサイトかクイック対戦をお試しください。",
  ko: "영어로만 답하기|AI 연습|초급|중급|고급|2인 빠른 대전은 60초 후 AI로 전환됩니다. 나가면 취소됩니다.|최대 10문제, 하트 3개로 회복은 없습니다. 남은 하트 수, 고도 순으로 승부를 가립니다. 랭크전은 최대 30문제이며 회복할 수 있습니다.|호환되지 않는 방입니다. 최신 웹사이트나 빠른 대전을 이용하세요.",
  ru: "Ответы только на английском|Тренировка с ИИ|Легко|Средне|Сложно|В быстрой дуэли через 60 с подключится ИИ. Для отмены выйдите.|До 10 раундов и 3 сердца без пополнения. Побеждает тот, у кого больше сердец, затем учитывается высота. В рейтинге до 30 раундов и бонусные сердца.|Комната несовместима. Откройте обновлённый сайт или выберите быструю игру.",
  ar: "الإجابات بالإنجليزية فقط|تدريب ضد الذكاء الاصطناعي|سهل|متوسط|صعب|في المواجهة السريعة ينضم الذكاء الاصطناعي بعد 60 ثانية. غادر للإلغاء.|حتى 10 مراحل و3 قلوب بلا تجديد. يفوز صاحب القلوب الأكثر ثم الأعلى ارتفاعًا. في التصنيف حتى 30 مرحلة وقلوب إضافية.|الغرفة غير متوافقة. افتح أحدث نسخة من الموقع أو جرّب اللعب السريع.",
  id: "Jawaban hanya dalam bahasa Inggris|Latihan AI|Mudah|Sedang|Sulit|Dalam duel cepat, AI bergabung setelah 60 dtk. Keluar untuk membatalkan.|Hingga 10 tahap dan 3 hati tanpa isi ulang. Hati terbanyak menang, lalu ketinggian menentukan. Mode peringkat hingga 30 tahap dengan hati tambahan.|Ruang tidak kompatibel. Buka situs terbaru atau coba main cepat.",
};

const playerCount = {
  en: "Players", zh: "人数", es: "Jugadores", fr: "Joueurs", pt: "Jogadores",
  de: "Spieler", ja: "人数", ko: "인원", ru: "Игроки", ar: "اللاعبون", id: "Pemain",
};

const nickname = {
  en: "Nickname", zh: "昵称", es: "Apodo", fr: "Pseudo", pt: "Apelido",
  de: "Spitzname", ja: "ニックネーム", ko: "닉네임", ru: "Ник", ar: "اللقب", id: "Nama panggilan",
};

const playGuide = {
  en: ["Every answer passes the cloud. Only new matches score. A timeout costs a heart.", "Your turn", "Now answering", "Share 30 seconds, with at least 8 seconds per pass. A timeout, all answers found or a full rotation without scoring starts the next stage.", "No match this time. Our list may be incomplete. +0 m", "Already used this stage. +0 m"],
  zh: ["提交后传棒，答对且不重复才加分。超时扣一颗心。", "轮到你了", "正在答题", "每题共享 30 秒，交棒后至少剩 8 秒。超时、答完所有答案或连续一轮无人得分，就换下一题。", "这次没匹配上，题库可能还有遗漏。+0 米", "本题已经有人答过了。+0 米"],
  es: ["Cada respuesta pasa la nube. Solo puntúan los aciertos nuevos. Si se acaba el tiempo, pierdes un corazón.", "Tu turno", "Responde", "Hay 30 s entre todos y al menos 8 s tras cada pase. Se cambia de ronda al agotar el tiempo, encontrar todas las respuestas o completar una vuelta sin puntos.", "No hubo coincidencia. Puede que falten respuestas en la lista. +0 m", "Ya se usó en esta ronda. +0 m"],
  fr: ["Chaque réponse passe le nuage. Seules les bonnes réponses inédites rapportent des points. Temps écoulé, un cœur perdu.", "À vous", "À son tour", "Vous partagez 30 s, avec au moins 8 s après chaque passe. On change de manche à la fin du temps, après toutes les réponses ou après un tour de table sans point.", "Aucune correspondance. Notre liste est peut-être incomplète. +0 m", "Déjà proposé dans cette manche. +0 m"],
  pt: ["Toda resposta passa a nuvem. Só acertos inéditos pontuam. Se o tempo acabar, você perde um coração.", "Sua vez", "Respondendo", "São 30 s para todos, com ao menos 8 s após cada passe. A etapa muda quando o tempo acaba, todas as respostas são encontradas ou todos jogam uma vez sem pontuar.", "Não encontramos essa resposta. Nossa lista pode estar incompleta. +0 m", "Resposta já usada nesta etapa. +0 m"],
  de: ["Jede Antwort gibt die Wolke weiter. Nur neue Treffer zählen. Bei Zeitablauf verlierst du ein Herz.", "Du bist dran", "Am Zug", "Ihr teilt euch 30 s. Nach jeder Übergabe bleiben mindestens 8 s. Die nächste Runde beginnt, wenn die Zeit abläuft, alle Antworten gefunden sind oder reihum niemand punktet.", "Kein Treffer. Vielleicht fehlt die Antwort in unserer Liste. +0 m", "In dieser Runde schon genannt. +0 m"],
  ja: ["回答すると雷雲が移ります。未使用の正解だけが得点になり、時間切れでハートを1つ失います。", "あなたの番です", "回答中", "制限時間は全員で30秒。交代後は最低8秒あります。時間切れ、全問正解、または一巡して誰も得点しなかった場合に次の問題へ進みます。", "今回は一致しませんでした。回答リストに漏れがあるかもしれません。+0 m", "この問題ですでに出た回答です。+0 m"],
  ko: ["답하면 먹구름이 넘어가요. 새로운 정답만 점수를 얻고 시간이 다 되면 하트 하나를 잃어요.", "내 차례", "답변 중", "모두가 30초를 나눠 쓰며 차례가 바뀌면 최소 8초가 남아요. 시간이 다 되거나 정답을 모두 찾거나 한 바퀴 동안 아무도 득점하지 못하면 다음 문제로 넘어가요.", "일치하는 답이 없어요. 목록에 빠진 답이 있을 수 있어요. +0 m", "이번 문제에서 이미 나온 답이에요. +0 m"],
  ru: ["Любой ответ передаёт тучу. Очки дают только за новые верные ответы. Если время вышло, вы теряете сердце.", "Ваш ход", "Отвечает", "На всех 30 с, после передачи остаётся не менее 8 с. Этап сменится, когда выйдет время, найдутся все ответы или целый круг пройдёт без очков.", "Совпадений нет. Возможно, наш список неполный. +0 м", "Этот ответ уже был на данном этапе. +0 м"],
  ar: ["كل إجابة تمرّر السحابة. تحصد النقاط فقط بإجابة صحيحة جديدة. تخسر قلبًا عند نفاد الوقت.", "دورك", "يجيب الآن", "للجميع 30 ثانية، وتبقى 8 ثوانٍ على الأقل بعد كل تمريرة. تبدأ المرحلة التالية عند نفاد الوقت أو إيجاد كل الإجابات أو مرور دورة كاملة بلا نقاط.", "لم نجد تطابقًا. قد تكون قائمتنا ناقصة. ٠ متر", "استُخدمت هذه الإجابة في هذه المرحلة. ٠ متر"],
  id: ["Setiap jawaban mengoper awan. Hanya jawaban benar yang baru mendapat poin. Waktu habis, satu hati hilang.", "Giliranmu", "Sedang menjawab", "Waktu bersama 30 detik, tersisa minimal 8 detik tiap operan. Tahap berganti saat waktu habis, semua jawaban ditemukan, atau satu putaran berlalu tanpa poin.", "Belum ada yang cocok. Daftar kami mungkin belum lengkap. +0 m", "Sudah dipakai di tahap ini. +0 m"],
};

export function relayCopy(language) {
  const [english, practice, easy, medium, hard, notice, rules, incompatible] =
    (copy[language] || copy.en).split("|");
  const [guide, yourTurn, answering, timing, unmatched, repeat] = playGuide[language] || playGuide.en;
  return { timing, unmatched, repeat, guide, yourTurn, answering, nickname: nickname[language] || nickname.en, players: playerCount[language] || playerCount.en, english, practice, levels: [easy, medium, hard], notice, rules, incompatible };
}
