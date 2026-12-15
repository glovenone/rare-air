const owned = `(player=? OR player IN (SELECT player FROM passport_players
  WHERE account=(SELECT id FROM passports WHERE player=?)))`;
const summary = `SELECT c.ref,s.day,s.mode,
  (SELECT SUM(points) FROM answers WHERE session=s.id) AS target
  FROM flight_challenges c JOIN sessions s ON s.id=c.source`;
export interface Challenge {
  ref: string;
  mode: "daily" | "practice";
  day: string;
  target: number;
}

export async function findChallenge(db: D1Database, ref: unknown) {
  if (typeof ref !== "string" || !/^[a-f0-9-]{36}$/.test(ref)) return null;
  return db.prepare(summary + " WHERE c.ref=? AND c.scoring=1").bind(ref).first<Challenge>();
}

export async function challengeApi(db: D1Database, player: string, action: string,
  body: Record<string, unknown>, out: (data: unknown) => Response) {
  const missing = () => Response.json({ error: "Game not found." }, {
    status: 404, headers: { "Cache-Control": "no-store" },
  });
  if (action === "open") {
    const challenge = await findChallenge(db, body.ref);
    return challenge ? out(challenge) : missing();
  }
  if (action === "list") {
    const { results } = await db.prepare(summary + ` WHERE ${owned} ORDER BY c.created DESC LIMIT 21 OFFSET ?`)
      .bind(player, player, Number.isSafeInteger(body.offset) ? body.offset : 0).all();
    return out({ items: results.slice(0, 20), more: results.length > 20 });
  }
  if (action === "revoke" && typeof body.ref === "string") {
    const deletion = await db.prepare(`DELETE FROM flight_challenges WHERE ref=?
      AND source IN (SELECT id FROM sessions WHERE ${owned})`).bind(body.ref, player, player).run();
    return deletion.meta.changes ? out({ revoked: true }) : missing();
  }
  if (action === "create" && typeof body.id === "string") {
    const eligible = `id=? AND ${owned} AND round=5 AND questions_json IS NOT NULL
      AND (mode='daily' OR (mode='practice' AND (seed=id OR seed LIKE 'challenge:v1:%')))`;
    const args = [body.id, player, player];
    const [,link] = await db.batch<Challenge>([
      db.prepare(`INSERT OR IGNORE INTO flight_challenges(ref,source,created)
        SELECT ?,id,? FROM sessions WHERE ${eligible}`).bind(crypto.randomUUID(), Date.now(), ...args),
      db.prepare(summary + ` WHERE ${eligible}`).bind(...args),
    ]);
    return link.results[0] ? out(link.results[0]) : missing();
  }
  return missing();
}
