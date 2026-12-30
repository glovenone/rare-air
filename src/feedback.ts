type Service = { DB: D1Database; FEEDBACK_LIMIT: RateLimit; FEEDBACK_TO?: string; MAIL: SendEmail };
const day = 86400000;
const reply = (status: number) => Response.json({ accepted: status === 202 }, {
  status, headers: { "Cache-Control": "no-store" }
});

async function deliver(env: Service, id: string) {
  if (!env.FEEDBACK_TO) return;
  const now = Date.now();
  const row = await env.DB.prepare(
    "UPDATE site_feedback SET attempts=attempts+1,retry=? WHERE id=? AND message IS NOT NULL AND attempts<10 AND retry<=? RETURNING message,email"
  ).bind(now + 300000, id, now).first<{message:string;email:string}>();
  if (!row) return;
  try {
    await env.MAIL.send({
      from: "feedback@krillionunlimited.top", to: env.FEEDBACK_TO!,
      subject: "RARE Air · Player feedback",
      text: "RARE Air (rare-air) · " + id + "\nContact: " + (row.email || "—") + "\n\n" + row.message
    });
    await env.DB.prepare("UPDATE site_feedback SET message=NULL,email=NULL WHERE id=?").bind(id).run();
  } catch { console.warn("RARE Air feedback pending retry"); }
}

export async function sweep(env: Service) {
  const now = Date.now();
  await env.DB.prepare("DELETE FROM site_feedback WHERE created<?").bind(now - 30*day).run();
  const {results} = await env.DB.prepare(
    "SELECT id FROM site_feedback WHERE message IS NOT NULL AND retry<=? AND attempts<10 ORDER BY created LIMIT 10"
  ).bind(now).all<{id:string}>();
  for (const {id} of results) await deliver(env,id);
}

export async function feedback(req: Request, env: Service, ctx: ExecutionContext) {
  if (req.method !== "POST") return reply(405);
  if (!req.headers.get("Content-Type")?.match(/^application\/json(?:;|$)/i)) return reply(415);
  if (!env.FEEDBACK_TO || !env.MAIL || !env.FEEDBACK_LIMIT) return reply(503);
  if (!(await env.FEEDBACK_LIMIT.limit({key:req.headers.get("CF-Connecting-IP") || "local"})).success)
    return reply(429);
  const size = Number(req.headers.get("Content-Length"));
  if (!size || size > 8192) return reply(413);
  const data = await req.json<Record<string,unknown>>().catch(()=>null);
  const {id,message,email=""} = data || {};
  if (typeof id !== "string" || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id)
    || typeof message !== "string" || !message.trim() || [...message].length > 1000
    || typeof email !== "string" || email.length > 254 || (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)))
    return reply(400);
  const now = Date.now();
  const result = await env.DB.prepare(
    "INSERT OR IGNORE INTO site_feedback(id,created,message,email) SELECT ?,?,?,? WHERE (SELECT count(*) FROM site_feedback WHERE created>=?)<100"
  ).bind(id,now,message.trim(),email || null,now-day).run();
  if (result.meta.changes) ctx.waitUntil(deliver(env,id));
  else if (!await env.DB.prepare("SELECT 1 FROM site_feedback WHERE id=?").bind(id).first()) return reply(429);
  return reply(202);
}
