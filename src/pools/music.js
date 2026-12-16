// Equal-tempered pitch classes. Accept either enharmonic key spelling.
// https://openmusictheory.github.io/triads.html and /scales.html
const notes = ["C/B♯","C♯/D♭","D","D♯/E♭","E/F♭","F/E♯","F♯/G♭","G","G♯/A♭","A","A♯/B♭","B/C♭"];
const shapes = {
  major: [[0,4,7],"major triad|大三和弦|tríada mayor|accord parfait majeur|tríade maior|Dur-Dreiklang|メジャートライアド|장3화음|мажорное трезвучие|ثلاثي كبير|trinada mayor"],
  minor: [[0,3,7],"minor triad|小三和弦|tríada menor|accord parfait mineur|tríade menor|Moll-Dreiklang|マイナートライアド|단3화음|минорное трезвучие|ثلاثي صغير|trinada minor"],
  dominant: [[0,4,7,10],"dominant seventh chord|属七和弦|acorde de séptima de dominante|accord de septième de dominante|acorde de sétima dominante|Dominantseptakkord|ドミナントセブンス|도미넌트 세븐 코드|доминантсептаккорд|تآلف السابعة المسيطرة|akor dominan tujuh"],
  major7: [[0,4,7,11],"major seventh chord|大七和弦|acorde de séptima mayor|accord de septième majeure|acorde de sétima maior|großer Durseptakkord|メジャーセブンス|장7화음|большой мажорный септаккорд|تآلف السابعة الكبيرة|akor mayor tujuh"],
  minor7: [[0,3,7,10],"minor seventh chord|小七和弦|acorde menor de séptima|accord mineur de septième|acorde menor com sétima menor|kleiner Mollseptakkord|マイナーセブンス|단7화음|малый минорный септаккорд|تآلف السابعة الصغيرة|akor minor tujuh"],
  diminished: [[0,3,6],"diminished triad|减三和弦|tríada disminuida|accord de quinte diminuée|tríade diminuta|verminderter Dreiklang|ディミニッシュトライアド|감3화음|уменьшённое трезвучие|ثلاثي ناقص|trinada diminished"],
  pentatonic: [[0,2,4,7,9],"major pentatonic scale|大调五声音阶|escala pentatónica mayor|gamme pentatonique majeure|escala pentatônica maior|Dur-Pentatonik|メジャーペンタトニックスケール|장조 오음음계|мажорная пентатоника|سلم خماسي كبير|tangga nada pentatonik mayor"],
  scale: [[0,2,4,5,7,9,11],"major scale|大调音阶|escala mayor|gamme majeure|escala maior|Dur-Tonleiter|メジャースケール|장음계|мажорная гамма|سلم كبير|tangga nada mayor"],
  harmonic: [[0,2,3,5,7,8,11],"harmonic minor scale|和声小调音阶|escala menor armónica|gamme mineure harmonique|escala menor harmônica|harmonische Molltonleiter|和声的短音階|화성 단음계|гармоническая минорная гамма|سلم صغير هارموني|tangga nada minor harmonis"]
};
const prompt = "Name a piano note in this set, using A–G with # or b as needed. @, starting on %.|钢琴上，以 % 为起点的@里有哪些音？写一个音名，升降号用 # 或 b。|Escribe una nota de esta serie en notación inglesa (A–G, # o b). @ desde %.|Citez une note au piano en notation anglaise (A–G, # ou b). Ensemble demandé : @ depuis %.|Indique uma nota em notação inglesa (A–G, # ou b). @ a partir de %.|Nenne einen Klavierton in englischer Schreibweise (A–G, # oder b). @ ab %.|% から始まる@の音を英字 A～G と必要な # または b で1つ書いてください。|%에서 시작하는 @의 음 하나를 A–G와 필요한 경우 # 또는 b로 쓰세요.|Назовите одну ноту по-английски (A–G, # или b). Набор — @ от %.|اذكر نغمة واحدة بالحروف الإنجليزية A–G مع # أو b عند الحاجة. @ يبدأ من %.|Tulis satu nada dengan huruf A–G dan bila perlu # atau b. @ dari %.".split("|");
export function* music() {
  for (const [family,[intervals,name]] of Object.entries(shapes)) {
    const words = name.split("|");
    for (let i=0;i<12;i++) {
      const root = notes[i].split("/")[0].replace("♯","#");
      yield {
        id:"keys-"+family+"-"+i, family:"music-"+family, category:"MUSIC",
        prompts:prompt.map((phrase,j)=>phrase.replace("@",words[j]).replace("%",root)),
        rows:intervals.map(offset=>Array(11).fill(notes[(i+offset)%12].replaceAll("♯","#").replaceAll("♭","b")))
      };
    }
  }
}
