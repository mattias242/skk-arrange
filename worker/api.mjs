/* API för Utställningskollen på Cloudflare Workers + D1.
 * Ett "klubbrum" (space) har en hemlig nyckel; den som har nyckeln (inbjudningslänken) kan läsa och skriva.
 *   POST   /api/space                    -> { key }
 *   GET    /api/sync?since=<ms>          -> { now, rows: [{ path, id, data, deleted, v }] }   (header x-space)
 *   PUT    /api/doc   { path, id, data } -> { v }
 *   DELETE /api/doc   { path, id }       -> { v }
 */
export const SCHEMA = `
CREATE TABLE IF NOT EXISTS spaces (key TEXT PRIMARY KEY, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS docs (space TEXT NOT NULL, path TEXT NOT NULL, id TEXT NOT NULL, data TEXT, deleted INTEGER NOT NULL DEFAULT 0, v INTEGER NOT NULL, PRIMARY KEY (space, path, id));
CREATE INDEX IF NOT EXISTS docs_v ON docs (space, v);`;

const PATH = /^[a-z]{1,20}(\/[A-Za-z0-9_-]{1,40}\/[a-z]{1,20}){0,2}$/;
const ID = /^[A-Za-z0-9_-]{1,60}$/;
const MAX = 20000;
const OVERLAP = 3000; // ms; klienten frågar lite bakåt så inget missas, dubbletter är ofarliga

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const err = (status, msg) => json({ error: msg }, status);

const ready = new WeakMap();
function ensure(env) {
  if (!ready.has(env.DB)) ready.set(env.DB, env.DB.batch(SCHEMA.split(";").map(q => q.trim()).filter(Boolean).map(q => env.DB.prepare(q))).catch(e => { ready.delete(env.DB); throw e; }));
  return ready.get(env.DB);
}
function newKey() {
  const b = new Uint8Array(15); crypto.getRandomValues(b);
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_");
}
let last = 0;
const stamp = () => (last = Math.max(Date.now(), last + 1));

export async function handleApi(req, env) {
  const url = new URL(req.url);
  if (url.pathname === "/api/health") return json({ ok: true });
  await ensure(env);
  if (url.pathname === "/api/space" && req.method === "POST") {
    const key = newKey();
    await env.DB.prepare("INSERT INTO spaces (key, created) VALUES (?, ?)").bind(key, Date.now()).run();
    return json({ key });
  }
  const key = req.headers.get("x-space") || "";
  if (!key || !(await env.DB.prepare("SELECT key FROM spaces WHERE key = ?").bind(key).first())) return err(401, "Okänt klubbrum");

  if (url.pathname === "/api/sync" && req.method === "GET") {
    const since = Math.max(0, Number(url.searchParams.get("since")) || 0);
    const now = Date.now();
    const { results } = await env.DB.prepare("SELECT path, id, data, deleted, v FROM docs WHERE space = ? AND v > ? ORDER BY v LIMIT 5000").bind(key, since ? since - OVERLAP : 0).all();
    const rows = results.filter(r => !since || r.v > since).map(r => ({ path: r.path, id: r.id, data: r.deleted ? null : JSON.parse(r.data), deleted: !!r.deleted, v: r.v }));
    return json({ now, rows });
  }
  if (url.pathname === "/api/doc" && (req.method === "PUT" || req.method === "DELETE")) {
    let body; try { body = await req.json(); } catch (e) { return err(400, "Ogiltig JSON"); }
    const { path, id } = body || {};
    if (!PATH.test(path || "") || !ID.test(id || "")) return err(400, "Ogiltig sökväg");
    const v = stamp();
    if (req.method === "DELETE") {
      await env.DB.prepare("INSERT INTO docs (space, path, id, data, deleted, v) VALUES (?, ?, ?, NULL, 1, ?) ON CONFLICT (space, path, id) DO UPDATE SET data = NULL, deleted = 1, v = excluded.v").bind(key, path, id, v).run();
      return json({ v });
    }
    const data = JSON.stringify(body.data == null ? {} : body.data);
    if (typeof body.data !== "object" || data.length > MAX) return err(400, "Ogiltigt innehåll");
    await env.DB.prepare("INSERT INTO docs (space, path, id, data, deleted, v) VALUES (?, ?, ?, ?, 0, ?) ON CONFLICT (space, path, id) DO UPDATE SET data = excluded.data, deleted = 0, v = excluded.v").bind(key, path, id, data, v).run();
    return json({ v });
  }
  return err(404, "Finns inte");
}
