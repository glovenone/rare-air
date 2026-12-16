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
  en: ["Take turns giving new correct answers to pass the storm cloud before time runs out or lose a heart.", "Your turn", "Now answering"],
  zh: ["轮流答题，答对且不重复就把乌云传给下一位，超时会被雷劈并失去一颗心。", "轮到你了", "正在答题"],
  es: ["Por turnos, da una respuesta correcta sin repetir para pasar la nube antes de que se agote el tiempo o perderás un corazón.", "Tu turno", "Responde"],
  fr: ["À tour de rôle, donnez une bonne réponse inédite pour passer le nuage avant la fin du temps imparti ou vous perdrez un cœur.", "À vous", "À son tour"],
  pt: ["Na sua vez, acerte sem repetir para passar a nuvem antes que o tempo acabe ou você perderá um coração.", "Sua vez", "Respondendo"],
  de: ["Gib in deinem Zug eine neue richtige Antwort, um die Gewitterwolke weiterzugeben, sonst verlierst du bei Zeitablauf ein Herz.", "Du bist dran", "Am Zug"],
  ja: ["順番にまだ出ていない正解を答えて雷雲を次の人に渡し、時間切れになるとハートを1つ失います。", "あなたの番です", "回答中"],
  ko: ["차례대로 새로운 정답을 말해 먹구름을 넘기세요. 시간이 다 되면 하트 하나를 잃어요.", "내 차례", "답변 중"],
  ru: ["В свой ход дайте новый верный ответ, чтобы передать тучу, иначе по истечении времени потеряете сердце.", "Ваш ход", "Отвечает"],
  ar: ["في دورك، أعطِ إجابة صحيحة غير مكررة لتمرير سحابة البرق قبل انتهاء الوقت وإلا خسرت قلبًا.", "دورك", "يجيب الآن"],
  id: ["Saat giliranmu, beri jawaban benar yang belum disebut untuk mengoper awan sebelum waktu habis atau kamu kehilangan satu nyawa.", "Giliranmu", "Sedang menjawab"],
};

export function relayCopy(language) {
  const [english, practice, easy, medium, hard, notice, rules, incompatible] =
    (copy[language] || copy.en).split("|");
  const [guide, yourTurn, answering] = playGuide[language] || playGuide.en;
  return { guide, yourTurn, answering, nickname: nickname[language] || nickname.en, players: playerCount[language] || playerCount.en, english, practice, levels: [easy, medium, hard], notice, rules, incompatible };
}
