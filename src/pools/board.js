// FIDE Laws of Chess, article 3. Empty-board geometry only, no castling.
const pieces = {
  knight: "knight|马|caballo|cavalier|cavalo|Springer|ナイト|나이트|конь|الحصان|kuda",
  rook: "rook|车|torre|tour|torre|Turm|ルーク|룩|ладья|القلعة|benteng",
  bishop: "bishop|象|alfil|fou|bispo|Läufer|ビショップ|비숍|слон|الفيل|gajah",
  king: "king|王|rey|roi|rei|König|キング|킹|король|الملك|raja",
  queen: "queen|后|reina|dame|dama|Dame|クイーン|퀸|ферзь|الوزير|menteri",
};
const move = "Empty chessboard. Where can a @ move from # in one move? Give a square like e4.|国际象棋空棋盘上，@从 # 走一步能到哪一格？用字母加数字作答。|Tablero de ajedrez vacío. ¿A qué casilla puede ir esta pieza en una jugada? @ en #. Usa el formato e4.|Échiquier vide. Case accessible en un coup pour la pièce suivante : @ en # ? Format e4.|Tabuleiro de xadrez vazio. Peça em # (@). Indique uma casa a um lance, no formato e4.|Leeres Schachbrett. @ auf #. Welches Feld ist in einem Zug erreichbar? Format e4.|チェス盤にあるのは # の@だけ。1手で行けるマスを e4 のように答えてください。|빈 체스판 # 칸에 @ 하나만 있습니다. 한 수로 갈 수 있는 칸을 e4 형식으로 쓰세요.|Пустая шахматная доска. На # стоит @. Назовите поле в одном ходе, в формате e4.|على رقعة شطرنج فارغة، إلى أي خانة يمكن أن ينتقل @ من # في نقلة واحدة؟ اكتبها مثل e4.|Di papan catur kosong, petak mana yang bisa dicapai @ dari # dalam satu langkah? Gunakan format e4.".split("|");
const files = "abcdefgh";
const square = n => files[n % 8] + (1 + Math.floor(n / 8));
function reaches(piece, x, y) {
  if (!x && !y) return false;
  switch (piece) {
    case "king": return Math.max(x,y) === 1;
    case "knight": return x*y === 2;
    case "bishop": return x === y;
    case "rook": return x*y === 0;
    case "queen": return x*y === 0 || x === y;
  }
}
export function* board() {
  for (const [piece,names] of Object.entries(pieces)) {
    const local = names.split("|");
    for (let i=0; i<64; i++) {
      const rows = [];
      for (let j=0; j<64; j++) {
        if (reaches(piece, Math.abs(i%8-j%8), Math.abs((i>>3)-(j>>3)))) {
          rows.push(Array(11).fill(square(j)));
        }
      }
      if (rows.length < 3) continue;
      yield {id:"board-"+piece+"-"+square(i),family:"chess-"+piece,category:"GAMES",
        prompts:move.map((line,k)=>line.replace("@",local[k]).replace("#",square(i))),rows};
    }
  }
}
