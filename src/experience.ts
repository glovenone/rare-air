// The session owner can resolve imported guest actors only after authentication.
const actors = "SELECT ? UNION SELECT player FROM passport_players WHERE account=?";
export async function experience(db:D1Database, player:string, account:string|null, english:boolean) {
  // Read at most 20 qualifying flights and return only IDs from the latest five.
  const {results}=await db.prepare(`WITH last_flights AS MATERIALIZED (
    SELECT s.id,s.completed_at FROM sessions s WHERE player IN (${actors})
    AND round=5 AND completed_at IS NOT NULL
    AND (seed LIKE 'english:v1:%')=?
    AND EXISTS (SELECT 1 FROM answers a WHERE a.session=s.id AND a.timed_out=0 AND length(trim(a.answer))>0)
    ORDER BY s.completed_at DESC,s.id DESC LIMIT 20
  )
  SELECT (SELECT count(*) FROM last_flights) AS completed,a.question
  FROM (SELECT * FROM last_flights ORDER BY completed_at DESC,id DESC LIMIT 5) f
  JOIN answers a ON a.session=f.id ORDER BY f.completed_at DESC,f.id DESC,a.round`)
    .bind(player,account,Number(english)).all<{completed:number;question:string}>();
  return {completed:results[0]?.completed ?? 0,recent:results.map(r=>r.question)};
}
export async function relayExperience(db:D1Database, player:string, account:string|null, english:boolean) {
  const row=await db.prepare(`SELECT SUM(completed) AS n FROM relay_experience
    WHERE player IN (${actors}) AND english=?`).bind(player,account,Number(english)).first<{n:number}>();
  return row?.n ?? 0;
}
