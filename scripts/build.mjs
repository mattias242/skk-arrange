/* Bygger dist/worker.mjs: en enda fil med API:t och appens statiska filer inbäddade.
 * Kör: node scripts/build.mjs           (allt inbäddat, för lokal test)
 *      node scripts/build.mjs --remote  (utan filer; Workern hämtar dem från ASSETS_BASE) */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const FILES = ["index.html", "css/app.css", "js/data.js", "js/core.js", "js/store.js", "js/app.js"];
const assets = Object.fromEntries(FILES.map(f => [f, readFileSync(join(root, f), "utf8")]));
const strip = s => s.replace(/^import .*$/gm, "").replace(/^export (default )?/gm, (m, d) => (d ? "const WORKER = " : ""));
const api = strip(readFileSync(join(root, "worker/api.mjs"), "utf8"));
const index = strip(readFileSync(join(root, "worker/index.mjs"), "utf8"));
const out = `// Genererad av scripts/build.mjs – ändra inte för hand.\n${api}\nconst ASSETS = ${process.argv.includes("--remote") ? "null" : JSON.stringify(assets)};\n${index}\nexport default WORKER;\n`;
mkdirSync(join(root, "dist"), { recursive: true });
writeFileSync(join(root, "dist/worker.mjs"), out);
console.log("dist/worker.mjs", out.length, "tecken");
