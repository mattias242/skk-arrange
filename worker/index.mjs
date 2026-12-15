/* Ingång för Cloudflare Worker: /api/* går till api.mjs, allt annat är appens statiska filer.
 * Statiska filer: inbäddade (ASSETS) eller, om env.ASSETS_BASE är satt, hämtade från repot
 * vid en fast commit (t.ex. https://raw.githubusercontent.com/mattias242/skk-arrange/<sha>/). */
import { handleApi } from "./api.mjs";
import { ASSETS } from "./assets.mjs";

const FILES = ["index.html", "css/app.css", "js/data.js", "js/core.js", "js/store.js", "js/app.js"];
async function loadAsset(path, env) {
  if (ASSETS && ASSETS[path] != null) return ASSETS[path];
  if (!env.ASSETS_BASE || !FILES.includes(path)) return null;
  const r = await fetch(env.ASSETS_BASE + path, { cf: { cacheTtl: 86400, cacheEverything: true } });
  return r.ok ? r.text() : null;
}

const TYPES = { html: "text/html; charset=utf-8", css: "text/css; charset=utf-8", js: "text/javascript; charset=utf-8", svg: "image/svg+xml", json: "application/json" };
const SECURITY = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "content-security-policy": "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
};

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith("/api/")) {
      try { return await handleApi(req, env); }
      catch (e) { return new Response(JSON.stringify({ error: "Serverfel" }), { status: 500, headers: { "content-type": "application/json" } }); }
    }
    const path = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
    const body = await loadAsset(path, env);
    if (path === "favicon.ico") return new Response(null, { status: 204 });
    if (body == null) return new Response("Finns inte", { status: 404 });
    const ext = path.split(".").pop();
    return new Response(body, { headers: Object.assign({ "content-type": TYPES[ext] || "application/octet-stream", "cache-control": path === "index.html" ? "no-cache" : "public, max-age=300" }, SECURITY) });
  }
};
