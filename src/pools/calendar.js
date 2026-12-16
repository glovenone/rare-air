// Gregorian dates, computed in UTC. https://aa.usno.navy.mil/faq/calendars
const dayNames = [
  "Sunday|星期日/周日/周天/星期天/礼拜天/礼拜日|domingo|dimanche|domingo|Sonntag|日曜日/日曜|일요일|воскресенье|الأحد|Minggu",
  "Monday|星期一/周一/礼拜一|lunes|lundi|segunda-feira|Montag|月曜日/月曜|월요일|понедельник|الاثنين|Senin",
  "Tuesday|星期二/周二/礼拜二|martes|mardi|terça-feira|Dienstag|火曜日/火曜|화요일|вторник|الثلاثاء|Selasa",
  "Wednesday|星期三/周三/礼拜三|miércoles|mercredi|quarta-feira|Mittwoch|水曜日/水曜|수요일|среда|الأربعاء|Rabu",
  "Thursday|星期四/周四/礼拜四|jueves|jeudi|quinta-feira|Donnerstag|木曜日/木曜|목요일|четверг|الخميس|Kamis",
  "Friday|星期五/周五/礼拜五|viernes|vendredi|sexta-feira|Freitag|金曜日/金曜|금요일|пятница|الجمعة|Jumat",
  "Saturday|星期六/周六/礼拜六|sábado|samedi|sábado|Samstag|土曜日/土曜|토요일|суббота|السبت|Sabtu"
].map(s=>s.split("|"));
const templates = {
  five:"In @, which month has five occurrences of this weekday? % (answer 1–12).|@ 年有哪几个月有 5 个%？写一个月份数字。|En @, ¿qué mes tiene cinco días de este tipo? % (1–12).|En @, quel mois compte cinq fois ce jour de la semaine ? % (1–12).|Em @, qual mês tem cinco ocorrências deste dia? % (1–12).|Welcher Monat in @ hat fünfmal diesen Wochentag? % (1–12).|@年に%が5回ある月を数字で1つ答えてください。|@년에 %이 다섯 번인 달을 숫자로 하나 쓰세요.|В каком месяце @ года этот день встречается пять раз? % (1–12).|في أي شهر من @ يتكرر يوم % خمس مرات؟ اكتب رقم الشهر.|Pada tahun @, bulan mana yang punya lima hari %? Tulis angka bulan.",
  weekend:"In @, which month starts on a Saturday or Sunday? Give one number from 1 to 12.|@ 年，哪一个月的 1 号是周六或周日？写一个月份数字。|¿Qué mes de @ empieza en sábado o domingo? Escribe un número del 1 al 12.|Quel mois de @ commence un samedi ou un dimanche ? Donnez un nombre de 1 à 12.|Qual mês de @ começa no sábado ou domingo? Escreva de 1 a 12.|Welcher Monat in @ beginnt am Samstag oder Sonntag? Zahl von 1 bis 12.|@年で1日が土曜日か日曜日の月を数字で1つ答えてください。|@년에 1일이 토요일이나 일요일인 달을 숫자로 하나 쓰세요.|Назовите номер месяца @ года, который начинается в субботу или воскресенье.|اكتب رقم شهر من @ يبدأ يوم السبت أو الأحد.|Bulan mana di tahun @ yang dimulai Sabtu atau Minggu? Tulis angkanya.",
  off:"You have every third day off, starting on day % of a 30-day month. Give one later day off.|一个月有 30 天，% 号休息，之后每工作两天休一天。当月下一次或之后哪天休息？写一个日期数字。|En un mes de 30 días descansas cada tres días desde el día %. Da una fecha libre posterior.|Mois de 30 jours. Repos le % puis tous les trois jours. Donnez une date de repos suivante.|Num mês de 30 dias, você folga no dia % e a cada três dias. Indique uma folga posterior.|Du hast in einem Monat mit 30 Tagen am %. und danach alle drei Tage frei. Nenne einen späteren freien Tag.|30日間の月で%日が休み。以降は2日働いて1日休みます。この月の次以降の休日を1つ答えてください。|30일까지 있는 달에 %일에 쉬고 이후 이틀 일하고 하루 쉽니다. 다음 휴일 중 하루를 쓰세요.|В месяце 30 дней. Начиная с числа % вы отдыхаете каждые три дня. Назовите одно последующее число отдыха.|شهر من 30 يومًا، عطلتك يوم % ثم كل ثلاثة أيام. اكتب رقم يوم عطلة لاحق.|Dalam bulan 30 hari kamu libur tanggal % lalu setiap tiga hari. Tulis satu tanggal libur setelahnya.",
  repeat:"A club meets every @ days in a 31-day month, first on day %. Give a later meeting date in that month.|某月有 31 天，社团在 % 号首次活动，之后每 @ 天一次。这个月还会在哪一天活动？写出一个日期。|En un mes de 31 días, reunión el % y luego cada @ días. Da un día de reunión posterior del mes.|Réunion le % puis tous les @ jours dans un mois de 31 jours. Donnez une date suivante du même mois.|Mês de 31 dias, reunião no dia % e depois a cada @ dias. Indique uma data posterior no mês.|Ein Treffen ist am %. und dann alle @ Tage. Nenne einen späteren Termin im selben Monat mit 31 Tagen.|31日ある月の%日から@日ごとに集まります。同じ月の次以降の開催日を1つ答えてください。|31일까지 있는 달에 %일부터 @일마다 만납니다. 같은 달의 다음 모임 날짜를 하나 쓰세요.|В месяце 31 день. Встречи с числа % через каждые @ дней. Назовите одну из следующих дат месяца.|شهر من 31 يومًا، الاجتماع الأول يوم % ثم كل @ أيام. اكتب رقم يوم اجتماع لاحق في الشهر نفسه.|Bulan ini 31 hari. Pertemuan pertama tanggal %, lalu tiap @ hari. Tulis tanggal pertemuan berikutnya dalam bulan ini."
};
function event(key,id,year,value,answers) {
  return {id:"cal-"+key+"-"+id, family:"calendar-"+key, category:"EVERYDAY",
    prompts:templates[key].split("|").map((s,i)=>s.replace("@",year).replace("%",Array.isArray(value)?value[i].split("/")[0]:value)),
    rows:answers.map(n=>Array(11).fill(String(n)))};
}
export function* calendar() {
  for(let year=2024;year<=2035;year++){
    const months = Array.from({length:12},(_,i)=>i+1);
    const first = m=>new Date(Date.UTC(year,m-1,1)).getUTCDay();
    const weekend = months.filter(m=>[0,6].includes(first(m)));
    if(weekend.length>=3)yield event("weekend",year,year,"",weekend);
    for(let d=0;d<7;d++){
      const five = months.filter(m=>29+(7+d-first(m))%7<=new Date(Date.UTC(year,m,0)).getUTCDate());
      if(five.length>=3)yield event("five",year+"-"+d,year,dayNames[d],five);
    }
  }
  for(let gap=2;gap<=9;gap++){
    for(let start=1;start<=14;start++){
      const days=[];
      for(let d=start+gap;d<=(gap===3?30:31);d+=gap) days.push(d);
      if(days.length>=3) yield event(gap===3?"off":"repeat",gap+"-"+start,gap,start,days);
    }
  }
}
