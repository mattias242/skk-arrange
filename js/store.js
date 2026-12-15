/* Datalager. Använder Claude-artifactens delade databas (db) när den finns,
 * annars localStorage på den här enheten. Samma API i båda lägena:
 *   Store.init() -> Promise<"cloud"|"local">
 *   Store.watch(collectionPath, cb) -> unsubscribe   cb(rows, info)  rows = [{id, ...data}]
 *   Store.put(collectionPath, id, data) -> Promise
 *   Store.del(collectionPath, id) -> Promise
 *   Store.uid -> stabilt id för den här personen
 * Tre lägen: "cloud" (Claude-artifact), "server" (egen Cloudflare Worker, se worker/) och "local".
 * I serverläget hör man till ett klubbrum via inbjudningslänken ?k=<nyckel>.
 */
(function () {
  const LS = "uk:";
  const subs = {};
  let db = null;

  function localUid() {
    try {
      let id = localStorage.getItem(LS + "uid");
      if (!id) { id = "p" + Math.random().toString(36).slice(2, 10); localStorage.setItem(LS + "uid", id); }
      return id;
    } catch (e) { return "p-anon"; }
  }
  function readLocal(path) {
    try { return JSON.parse(localStorage.getItem(LS + "db:" + path) || "{}"); } catch (e) { return {}; }
  }
  function writeLocal(path, obj) {
    try { localStorage.setItem(LS + "db:" + path, JSON.stringify(obj)); } catch (e) {}
    emitLocal(path);
  }
  function emitLocal(path) {
    const obj = readLocal(path);
    const rows = Object.keys(obj).map(id => Object.assign({ id }, obj[id]));
    (subs[path] || []).forEach(cb => cb(rows, { fromCache: false }));
  }
  window.addEventListener("storage", e => {
    if (e.key && e.key.indexOf(LS + "db:") === 0) emitLocal(e.key.slice((LS + "db:").length));
  });

  /* Serverläge: en cache per samling, fylls av /api/sync. */
  const cache = {};
  function applyRows(c, rows) {
    const touched = new Set();
    (rows || []).forEach(r => {
      const col = (c[r.path] = c[r.path] || {});
      if (r.deleted) delete col[r.id]; else col[r.id] = r.data;
      touched.add(r.path);
    });
    return touched;
  }
  const listOf = col => Object.keys(col || {}).map(id => Object.assign({ id }, col[id]));
  let space = null, since = 0, timer = null, syncing = null;
  async function api(method, path, body) {
    const res = await fetch(path, { method, headers: { "content-type": "application/json", "x-space": space || "" }, body: body ? JSON.stringify(body) : undefined });
    if (!res.ok) throw Object.assign(new Error("HTTP " + res.status), { status: res.status });
    return res.json();
  }
  function emitServer(paths) { paths.forEach(p => (subs[p] || []).forEach(cb => cb(listOf(cache[p]), { fromCache: false }))); }
  function sync() {
    if (syncing) return syncing;
    syncing = api("GET", "/api/sync?since=" + since).then(r => {
      since = r.now; emitServer(applyRows(cache, r.rows));
    }).catch(() => {}).finally(() => { syncing = null; });
    return syncing;
  }
  function loop() {
    clearTimeout(timer);
    timer = setTimeout(() => { if (!document.hidden) sync().then(loop); else loop(); }, document.hidden ? 30000 : 6000);
  }

  function withTimeout(p, ms) {
    return Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);
  }

  const Store = {
    mode: "local",
    uid: localUid(),
    canWrite: true,
    async init() {
      if (!window.claude || typeof window.claude.use !== "function") return this.initServer();
      try { db = await withTimeout(window.claude.use("db"), 9000); } catch (e) { db = null; }
      if (!db) return (this.mode = "local");
      this.mode = "cloud";
      try {
        const user = await withTimeout(window.claude.use("user"), 5000);
        const id = user && user.id ? await user.id() : null;
        if (id) this.uid = "u" + id;
        if (user && user.can) {
          const w = await user.can("data.write");
          if (w === false) this.canWrite = false;
        }
      } catch (e) {}
      return this.mode;
    },
    async initServer() {
      if (!/^https?:$/.test(location.protocol)) return (this.mode = "local");
      try {
        const h = await withTimeout(fetch("/api/health").then(r => (r.ok ? r.json() : null)), 4000);
        if (!h || !h.ok) return (this.mode = "local");
        const q = new URLSearchParams(location.search);
        if (q.get("k")) {
          this.pref("space", q.get("k"));
          q.delete("k");
          history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : "") + location.hash);
        }
        space = this.pref("space");
        if (!space) { space = (await api("POST", "/api/space")).key; this.pref("space", space); }
        try { await sync(); } catch (e) {}
        this.mode = "server";
        document.addEventListener("visibilitychange", () => { if (!document.hidden) sync(); });
        loop();
      } catch (e) { this.mode = "local"; }
      return this.mode;
    },
    inviteLink() { return space ? location.origin + "/?k=" + encodeURIComponent(space) : ""; },
    joinSpace(key) { this.pref("space", key); location.reload(); },
    watch(path, cb) {
      if (this.mode === "server") {
        (subs[path] = subs[path] || []).push(cb);
        setTimeout(() => cb(listOf(cache[path]), { fromCache: false }), 0);
        return () => { subs[path] = (subs[path] || []).filter(f => f !== cb); };
      }
      if (this.mode === "cloud") {
        let timer = setTimeout(() => cb(null, { timeout: true }), 10000);
        return db.collection(path).onSnapshot(s => {
          if (!s.metadata.fromCache) clearTimeout(timer);
          cb(s.docs.map(d => Object.assign({ id: d.id }, d.data())), s.metadata);
        }, err => { clearTimeout(timer); cb(null, { error: err && err.code }); });
      }
      (subs[path] = subs[path] || []).push(cb);
      setTimeout(() => emitLocal(path), 0);
      return () => { subs[path] = (subs[path] || []).filter(f => f !== cb); };
    },
    put(path, id, data) {
      if (this.mode === "server") {
        emitServer(applyRows(cache, [{ path, id, data }]));
        return api("PUT", "/api/doc", { path, id, data }).then(() => sync());
      }
      if (this.mode === "cloud") return db.collection(path).doc(id).set(data);
      const obj = readLocal(path); obj[id] = data; writeLocal(path, obj);
      return Promise.resolve();
    },
    del(path, id) {
      if (this.mode === "server") {
        emitServer(applyRows(cache, [{ path, id, deleted: true }]));
        return api("DELETE", "/api/doc", { path, id }).then(() => sync());
      }
      if (this.mode === "cloud") return db.collection(path).doc(id).delete();
      const obj = readLocal(path); delete obj[id]; writeLocal(path, obj);
      return Promise.resolve();
    },
    newId() {
      return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    },
    pref(key, val) {
      try {
        if (val === undefined) return JSON.parse(localStorage.getItem(LS + "pref:" + key) || "null");
        localStorage.setItem(LS + "pref:" + key, JSON.stringify(val));
      } catch (e) { return null; }
    }
  };
  Store._applyRows = applyRows;
  window.Store = Store;
})();
