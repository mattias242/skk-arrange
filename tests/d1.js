/* Minimal D1-liknande databas ovanpå node:sqlite, för tester av worker/api.mjs. */
const { DatabaseSync } = require("node:sqlite");
function makeEnv() {
  const db = new DatabaseSync(":memory:");
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    async all() { return { results: db.prepare(sql).all(...args) }; },
    async first() { return db.prepare(sql).get(...args) || null; },
    async run() { db.prepare(sql).run(...args); return { success: true }; }
  });
  return { DB: { prepare: sql => stmt(sql), async batch(list) { const out = []; for (const st of list) out.push(await st.run()); return out; } } };
}
module.exports = { makeEnv };
